import { type ReactNode, useEffect, useId, useRef } from "react";
import type { Locale } from "../lib/types";

export interface DeleteConfirmDialogProps {
  locale: Locale;
  open: boolean;
  itemLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmDialog({
  locale,
  open,
  itemLabel,
  onConfirm,
  onCancel,
}: DeleteConfirmDialogProps) {
  const titleId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) cancelRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  const isAr = locale === "ar";
  const title = isAr ? "نقل إلى سلة المحذوفات؟" : "Move to trash?";
  const body = isAr
    ? "يمكنك استعادة العنصر من قسم سلة المحذوفات خلال ٧ أيام."
    : "You can restore this item from the trash section within 7 days.";
  const confirm = isAr ? "نقل إلى السلة" : "Move to trash";
  const cancel = isAr ? "إلغاء" : "Cancel";

  return (
    <DialogBackdrop className="dialog-backdrop" onCancel={onCancel}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="confirm-dialog"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={() => {}}
      >
        <h3 id={titleId}>{title}</h3>
        <p>{body}</p>
        {itemLabel ? (
          <p className="confirm-item-label" title={itemLabel}>
            {itemLabel}
          </p>
        ) : null}
        <div className="confirm-actions">
          <button
            type="button"
            className="button"
            ref={cancelRef}
            onClick={onCancel}
          >
            {cancel}
          </button>
          <button
            type="button"
            className="button button-danger"
            onClick={onConfirm}
          >
            {confirm}
          </button>
        </div>
      </div>
    </DialogBackdrop>
  );
}

function DialogBackdrop({
  className,
  onCancel,
  children,
}: {
  className?: string;
  onCancel: () => void;
  children: ReactNode;
}) {
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: modal backdrop dismiss
    <div className={className} role="presentation" onClick={onCancel}>
      {children}
    </div>
  );
}
