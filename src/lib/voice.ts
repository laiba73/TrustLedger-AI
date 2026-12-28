import { Capacitor } from '@capacitor/core';
import { SpeechRecognition as SpeechPlugin } from '@capacitor-community/speech-recognition';

export interface VoiceCallbacks {
  onPartial: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (code: 'denied' | 'unsupported' | 'failed' | 'no-speech', detail?: string) => void;
}

export interface VoiceSession {
  stop: () => void;
}

type WebRecognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: { length: number; [i: number]: { isFinal: boolean; 0: { transcript: string } } } }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
};

let nativeAvailable: boolean | null = null;

// On Android the plugin emits all matches (partial and final) as "partialResults" and
// emits "stopped" at end of speech. Wait briefly for the final match before confirming.
const NATIVE_FINALIZE_DELAY_MS = 800;
const NATIVE_POLL_INTERVAL_MS = 600;

type ListenerHandle = { remove: () => Promise<void> };

async function hasNative(): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  if (nativeAvailable !== null) return nativeAvailable;
  try {
    const res = await SpeechPlugin.available();
    nativeAvailable = res.available;
  } catch {
    nativeAvailable = false;
  }
  return nativeAvailable;
}

export async function checkVoiceSupported(): Promise<boolean> {
  if (await hasNative()) return true;
  const w = window as unknown as Record<string, unknown>;
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export async function startVoice(langs: string[], cb: VoiceCallbacks): Promise<VoiceSession> {
  if (await hasNative()) return startNative(langs, cb);
  return startWeb(langs, cb);
}

async function startNative(langs: string[], cb: VoiceCallbacks): Promise<VoiceSession> {
  const perm = await SpeechPlugin.checkPermissions();
  if (perm.speechRecognition !== 'granted') {
    const req = await SpeechPlugin.requestPermissions();
    if (req.speechRecognition !== 'granted') {
      cb.onError('denied');
      return { stop: () => {} };
    }
  }
  if (!(await hasNative())) {
    cb.onError('unsupported');
    return { stop: () => {} };
  }

  let stopped = false;
  let finalized = false;
  let latestText = '';
  let finalTimer: ReturnType<typeof setTimeout> | null = null;
  let pollTimer: ReturnType<typeof setInterval> | null = null;
  let partialHandle: ListenerHandle | null = null;
  let stateHandle: ListenerHandle | null = null;

  const cleanup = () => {
    if (finalTimer) {
      clearTimeout(finalTimer);
      finalTimer = null;
    }
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    partialHandle?.remove().catch(() => {});
    stateHandle?.remove().catch(() => {});
    partialHandle = null;
    stateHandle = null;
  };

  const scheduleFinish = () => {
    if (finalTimer) clearTimeout(finalTimer);
    finalTimer = setTimeout(finish, NATIVE_FINALIZE_DELAY_MS);
  };

  const finish = () => {
    if (finalized) return;
    finalized = true;
    cleanup();
    if (latestText) cb.onFinal(latestText);
    else cb.onError('no-speech');
  };

  try {
    // Register listeners BEFORE start() so early partial results are not missed.
    partialHandle = await SpeechPlugin.addListener('partialResults', (data: { matches: string[] }) => {
      if (stopped || finalized) return;
      const text = (data.matches && data.matches[0]) || '';
      if (!text) return;
      latestText = text;
      cb.onPartial(text);
    });
    stateHandle = await SpeechPlugin.addListener('listeningState', (data: { status: 'started' | 'stopped' }) => {
      if (stopped || finalized) return;
      if (data.status === 'stopped') scheduleFinish();
    });

    const lang = langs[0] ?? 'en-US';
    await SpeechPlugin.start({
      language: lang,
      maxResults: 2,
      prompt: '',
      partialResults: true,
      popup: false,
    });

    // The plugin does not emit an error event while listening. When the recognizer
    // fails (e.g. no match / timeout) it silently stops, so poll the listening flag.
    pollTimer = setInterval(async () => {
      if (stopped || finalized) return;
      try {
        const res = await SpeechPlugin.isListening();
        if (!res.listening) scheduleFinish();
      } catch {
        /* transient bridge error; keep listening */
      }
    }, NATIVE_POLL_INTERVAL_MS);
  } catch (err) {
    finalized = true;
    cleanup();
    const msg = err instanceof Error ? err.message : String(err);
    if (/permission/i.test(msg)) cb.onError('denied');
    else if (/no match|no speech|speech timeout|didn't understand/i.test(msg)) cb.onError('no-speech');
    else cb.onError('failed', msg);
    return { stop: () => {} };
  }

  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      SpeechPlugin.stop().catch(() => {});
      // Confirm whatever was heard before the user pressed Stop.
      finish();
    },
  };
}

async function startWeb(langs: string[], cb: VoiceCallbacks): Promise<VoiceSession> {
  const w = window as unknown as Record<string, unknown>;
  const Ctor = (w.SpeechRecognition || w.webkitSpeechRecognition) as
    | (new () => WebRecognition)
    | undefined;
  if (!Ctor) {
    cb.onError('unsupported');
    return { stop: () => {} };
  }

  const rec = new Ctor();
  rec.lang = langs[0] ?? 'en-US';
  rec.continuous = true;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let finalAccum = '';
  let latestText = '';
  let endedNaturally = false;

  const finish = () => {
    if (endedNaturally) return;
    endedNaturally = true;
    const text = (finalAccum.trim() || latestText.trim());
    if (text) cb.onFinal(text);
    else cb.onError('no-speech');
  };

  rec.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) finalAccum += (finalAccum ? ' ' : '') + r[0].transcript;
      else interim += r[0].transcript;
    }
    const combined = (finalAccum + (interim ? ' ' + interim : '')).trim();
    if (combined) {
      latestText = combined;
      cb.onPartial(combined);
    }
  };

  rec.onerror = (e) => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') cb.onError('denied');
    else if (e.error === 'no-speech') cb.onError('no-speech');
    else cb.onError('failed', e.error);
  };

  rec.onend = () => finish();

  try {
    rec.start();
  } catch {
    cb.onError('failed', 'start');
  }

  return {
    stop: () => {
      if (endedNaturally) return;
      try {
        rec.stop(); // triggers onend with final flush
      } catch {
        /* already stopped */
      }
      // safety net if the engine never fires onend
      setTimeout(finish, 300);
    },
  };
}

// Parse "Ali ko 500 ka udhaar diya" / "Ali paid 300" / "Fatima udhaar 500" etc.
export function parseVoiceText(text: string): { name: string; amount: number; type: 'udhaar' | 'payment' } | null {
  const t = text.trim().replace(/\s+/g, ' ');
  if (!t) return null;

  const numMatch = (s: string) => {
    const m = s.match(/(\d+(?:[.,]\d+)?)/);
    return m ? parseFloat(m[1].replace(',', '')) : NaN;
  };

  // Payment verbs (English / Roman Urdu / Urdu script). English keywords are
  // word-bounded so e.g. "rupay" is not mistaken for "pay".
  const payRe = /\b(?:ad(?:a|e)*igi|ada\s*ki\w*|paid|pay|payment|wasool|vasool)\b|(?:پیسے|رقم)\s*(?:وصول|ادا)/i;
  // Udhaar verbs
  const udhaarRe = /\b(?:udhaar|udhar|credit|liya|diya|bought|khareeda)\b|خریدا|اُدھار|ادھار/i;

  const amount = numMatch(t);
  if (!amount || amount <= 0) return null;

  // name: words before the number, minus known verb words (English + Urdu script)
  const stop = new RegExp(`\\b(of|ka|ki|ko|rupees|rs|for|paid|pay|udhaar|udhar|credit|liya|diya|bought|ne|se)\\b`, 'gi');
  const urduStop = /(^|\s)(?:کو|کے|کی|کا|نے|سے|روپے)(?=\s|$)/g;
  const beforeNum = t
    .split(/\d/)[0]
    .replace(stop, ' ')
    .replace(/[^A-Za-z\u0600-\u06FF ]/g, ' ')
    .replace(urduStop, ' ')
    .trim();
  const name = beforeNum.split(/\s+/).filter(Boolean).slice(-3).join(' ');

  let type: 'udhaar' | 'payment' | null = null;
  if (payRe.test(t)) type = 'payment';
  else if (udhaarRe.test(t)) type = 'udhaar';

  if (!type) {
    // heuristic: "Ali 500" -> udhaar; can't reliably guess payment
    type = 'udhaar';
  }
  if (!name) return null;
  return { name, amount, type };
}
