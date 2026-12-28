import Modal from './Modal';
import { AlertTriangle } from 'lucide-react';
import type { T } from '@/lib/i18n';

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  t: T;
  message: string;
}

export default function ConfirmModal({ open, onClose, onConfirm, t, message }: ConfirmModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={t('delete')}>
      <div className="space-y-4">
        <p className="flex items-start gap-3 text-emerald-950">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          {message}
        </p>
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 min-h-[48px] rounded-xl border border-emerald-200 text-emerald-900 font-semibold">
            {t('cancel')}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 min-h-[48px] rounded-xl bg-red-600 text-white font-bold"
          >
            {t('delete')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
