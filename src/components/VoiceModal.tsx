import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';
import Modal from './Modal';
import { startVoice, checkVoiceSupported, parseVoiceText } from '@/lib/voice';
import type { T } from '@/lib/i18n';
import type { VoiceDraft, EntryType, Lang } from '@/lib/types';
import { todayISO } from '@/lib/storage';

interface VoiceModalProps {
  open: boolean;
  onClose: () => void;
  t: T;
  lang: Lang;
  customerNames: { id: string; name: string }[];
  onSave: (draft: VoiceDraft) => void;
}

export default function VoiceModal({ open, onClose, t, lang, customerNames, onSave }: VoiceModalProps) {
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<VoiceDraft | null>(null);
  const sessionRef = useRef<{ stop: () => void } | null>(null);

  const stopSession = useCallback(() => {
    sessionRef.current?.stop();
    sessionRef.current = null;
    setListening(false);
  }, []);

  useEffect(() => {
    if (!open) {
      stopSession();
      setPartial('');
      setError(null);
      setDraft(null);
    }
  }, [open, stopSession]);

  const begin = useCallback(async () => {
    setError(null);
    setPartial('');
    setDraft(null);
    const supported = await checkVoiceSupported();
    if (!supported) {
      setError(t('notSupported'));
      return;
    }
    setListening(true);
    const session = await startVoice(
      [lang === 'ur' ? 'ur-PK' : 'en-US', 'en-US', 'ur-PK'],
      {
        onPartial: (text) => {
          setPartial(text);
          const parsed = parseVoiceText(text);
          if (parsed) {
            setDraft({
              customerName: parsed.name,
              amount: parsed.amount,
              type: parsed.type,
              date: todayISO(),
              note: '',
              matchedCustomerId: customerNames.find((c) => c.name.toLowerCase() === parsed.name.toLowerCase())?.id ?? null,
            });
          }
        },
        onFinal: (text) => {
          setListening(false);
          sessionRef.current = null;
          setPartial(text);
          const parsed = parseVoiceText(text);
          if (parsed) {
            setDraft({
              customerName: parsed.name,
              amount: parsed.amount,
              type: parsed.type,
              date: todayISO(),
              note: '',
              matchedCustomerId: customerNames.find((c) => c.name.toLowerCase() === parsed.name.toLowerCase())?.id ?? null,
            });
          } else {
            setError(t('couldNotHear'));
          }
        },
        onError: (code) => {
          setListening(false);
          sessionRef.current = null;
          setError(code === 'denied' ? t('micDenied') : code === 'unsupported' ? t('notSupported') : t('couldNotHear'));
        },
      }
    );
    sessionRef.current = session;
  }, [lang, t, customerNames]);

  const canSave = draft && draft.customerName.trim() && draft.amount > 0;

  return (
    <Modal open={open} onClose={onClose} title={t('voiceEntry')}>
      <div className="space-y-4">
        <button
          onClick={listening ? stopSession : begin}
          className={`w-full min-h-[72px] rounded-2xl flex items-center justify-center gap-3 font-bold text-lg transition-colors ${
            listening ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white hover:bg-emerald-700'
          }`}
        >
          {listening ? (
            <>
              <span className="relative flex w-4 h-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-60" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-white" />
              </span>
              {t('listening')}
            </>
          ) : (
            <>
              <Mic className="w-6 h-6" /> {t('tapToSpeak')}
            </>
          )}
        </button>

        {listening && partial && (
          <p className="text-center text-emerald-900 font-medium italic px-3 py-2 bg-emerald-50 rounded-xl">“{partial}”</p>
        )}

        {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</p>}

        {draft && (
          <div className="border border-emerald-200 rounded-2xl p-4 space-y-3">
            <p className="font-bold text-emerald-950">{t('confirmEntry')}</p>
            <div>
              <label className="block text-sm font-medium text-emerald-900 mb-1">{t('customerName')}</label>
              <input
                value={draft.customerName}
                onChange={(e) => setDraft({ ...draft, customerName: e.target.value })}
                dir="auto"
                className="w-full h-12 px-4 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
              {customerNames.some((c) => c.name.toLowerCase() === draft.customerName.toLowerCase()) && !draft.matchedCustomerId && (
                <p className="text-xs text-emerald-700 mt-1">↩ matching existing customer</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-emerald-900 mb-1">{t('entryType')}</label>
                <select
                  value={draft.type}
                  onChange={(e) => setDraft({ ...draft, type: e.target.value as EntryType })}
                  className="w-full h-12 px-3 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="udhaar">{t('udhaar')}</option>
                  <option value="payment">{t('payment')}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-emerald-900 mb-1">{t('amount')}</label>
                <input
                  type="number"
                  value={draft.amount || ''}
                  onChange={(e) => setDraft({ ...draft, amount: parseFloat(e.target.value) || 0 })}
                  className="w-full h-12 px-4 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-emerald-900 mb-1">{t('note')}</label>
              <input
                value={draft.note}
                onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                dir="auto"
                className="w-full h-12 px-4 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <button
              disabled={!canSave}
              onClick={() => canSave && onSave(draft)}
              className="w-full min-h-[48px] rounded-xl bg-emerald-600 text-white font-bold disabled:opacity-40"
            >
              {t('save')}
            </button>
          </div>
        )}

        {(error || draft) && !listening && (
          <p className="text-xs text-emerald-900/50 text-center">{t('couldNotHear')}</p>
        )}

        {!listening && !draft && !error && (
          <p className="text-xs text-emerald-900/50 text-center flex items-center justify-center gap-1">
            <Loader2 className="w-3 h-3" /> Web Speech / Google voice
          </p>
        )}

        {listening && (
          <button onClick={stopSession} className="w-full min-h-[48px] rounded-xl border border-red-200 text-red-700 font-semibold flex items-center justify-center gap-2">
            <Square className="w-4 h-4" /> Stop
          </button>
        )}
      </div>
    </Modal>
  );
}
