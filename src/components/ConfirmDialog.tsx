import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  danger = true,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} title={title} onClose={onCancel} maxWidthClass="max-w-md">
      <p className="text-sm leading-relaxed text-[#525B66] dark:text-[#9BA3AF]">{body}</p>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="px-4 py-2 text-sm font-medium rounded-md border border-[#E2E5E9] dark:border-[#282D34] text-[#14171A] dark:text-[#ECEFF4] hover:bg-[#F0F2F4] dark:hover:bg-[#23272E] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className={`px-4 py-2 text-sm font-medium rounded-md text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
            danger
              ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
              : 'bg-[#3B7A57] hover:bg-[#2F6447]'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
