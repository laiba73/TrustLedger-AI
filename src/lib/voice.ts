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
  const lang = langs[0] ?? 'en-US';
  try {
    const startRes = await SpeechPlugin.start({
      language: lang,
      maxResults: 2,
      prompt: '',
      partialResults: true,
      popup: false,
    });
    // start() resolves when recognition finishes OR streams partials depending on plugin version;
    // listen to global event listeners for matches.
    const listener = await SpeechPlugin.addListener('partialResults', (data: { matches: string[] }) => {
      if (stopped) return;
      const text = (data.matches && data.matches[0]) || '';
      if (text) cb.onPartial(text);
    });
    void startRes;
    void listener; // keepalive reference; removed with session below
    return {
      stop: () => {
        stopped = true;
        SpeechPlugin.stop().catch(() => {});
        SpeechPlugin.removeAllListeners();
      },
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    cb.onError('failed', msg);
    return { stop: () => {} };
  }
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
  let endedNaturally = false;

  rec.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) finalAccum += (finalAccum ? ' ' : '') + r[0].transcript;
      else interim += r[0].transcript;
    }
    const combined = (finalAccum + (interim ? ' ' + interim : '')).trim();
    if (combined) cb.onPartial(combined);
  };

  rec.onerror = (e) => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') cb.onError('denied');
    else if (e.error === 'no-speech') cb.onError('no-speech');
    else cb.onError('failed', e.error);
  };

  rec.onend = () => {
    if (endedNaturally) return;
    endedNaturally = true;
    const text = finalAccum.trim();
    if (text) cb.onFinal(text);
  };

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
      // safety: if onend already fired, do nothing
      setTimeout(() => {
        if (!endedNaturally) {
          endedNaturally = true;
          const text = finalAccum.trim();
          if (text) cb.onFinal(text);
        }
      }, 300);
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

  // Payment verbs (English / Roman Urdu / Urdu script)
  const payRe = /(ad(a|e)igi|ada ki|paid|pay|payment|wasool|vasool|(?:پیسے|رقم)\s*(?:وصول|ادا))/i;
  // Udhaar verbs
  const udhaarRe = /(udhaar|udhar|credit|liya|diya|bought|khareeda|خریدا|اُدھار|ادھار)/i;

  const amount = numMatch(t);
  if (!amount || amount <= 0) return null;

  // name: words before the number, minus known verb words
  const stop = new RegExp(`\\b(of|ka|ki|ko|rupees|rs|for|paid|pay|udhaar|udhar|credit|liya|diya|bought|ne|se)\\b`, 'gi');
  const beforeNum = t.split(/\d/)[0].replace(stop, ' ').replace(/[^A-Za-z\u0600-\u06FF ]/g, ' ').trim();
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
