import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle } from "lucide-react";

export default function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onCancel,
  onConfirm,
  danger = false,
  theme,
  adminTheme,
}) {
  useEffect(() => {
    function handleEscape(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onCancel();
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onCancel]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="admin-shell min-h-screen"
      data-admin-theme={adminTheme}
      style={theme ? {
        "--admin-background-light": theme.background.light,
        "--admin-background-dark": theme.background.dark,
        "--admin-foreground-light": theme.foreground.light,
        "--admin-foreground-dark": theme.foreground.dark,
        "--admin-accent": theme.accent,
        "--admin-accent-hover": theme.accentHover,
      } : undefined}
    >
      <div
        className="admin-modal-backdrop fixed inset-0 z-[150] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-4"
        onMouseDown={(event) => event.target === event.currentTarget && onCancel()}
      >
        <section
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          aria-describedby="confirm-dialog-description"
          className="admin-modal-surface admin-panel w-full max-w-md rounded-2xl border border-white/15 p-4 shadow-2xl sm:p-6"
        >
          <div className="flex items-start gap-4">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${danger ? "bg-red-500/10 text-red-500" : "bg-blue-500/10 text-blue-500"}`}>
              <AlertTriangle size={20} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="confirm-dialog-title" className="text-lg font-semibold">{title}</h2>
              <p id="confirm-dialog-description" className="mt-2 text-sm leading-6 text-white/55">{message}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-col-reverse gap-2 sm:mt-6 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              autoFocus
              onClick={onCancel}
              className="min-h-11 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold transition hover:border-white/35"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={`min-h-11 rounded-full px-4 py-2.5 text-sm font-semibold text-white transition ${
                danger ? "bg-red-600 hover:bg-red-500" : "bg-blue-700 hover:bg-blue-600"
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </section>
      </div>
    </div>,
    document.body,
  );
}
