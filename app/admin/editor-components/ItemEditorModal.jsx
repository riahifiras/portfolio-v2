import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import ConfirmDialog from "./ConfirmDialog";
import EnabledSwitch from "./EnabledSwitch";
import ValueEditor from "./ValueEditor";
import ValueField from "./ValueField";
import { pathValue, setAtPath, singular } from "./editor-utils";

export default function ItemEditorModal({ title, initialValue, onClose, onSave, theme, adminTheme }) {
  const [value, setValue] = useState(initialValue);
  const [nestedEditor, setNestedEditor] = useState(null);
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const isPrimitive = value === null || typeof value !== "object";
  const activeItem = nestedEditor ? nestedEditor.value : value;
  const isEnabled = activeItem && typeof activeItem === "object" && typeof activeItem.enabled === "boolean"
    ? activeItem.enabled
    : null;

  useEffect(() => {
    function handleEscape(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (pendingConfirmation) {
        setPendingConfirmation(null);
        return;
      }
      onClose();
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose, pendingConfirmation]);

  function update(path, nextValue) {
    if (!path.length) {
      setValue(nextValue);
      return;
    }
    setValue((current) => setAtPath(current, path, nextValue));
  }

  function editNestedItem(path, index, mode, item) {
    setNestedEditor({ path, index, mode, value: item });
  }

  function updateEnabled(enabled) {
    if (nestedEditor) {
      setNestedEditor((current) => ({
        ...current,
        value: { ...current.value, enabled },
      }));
      return;
    }
    setValue((current) => ({ ...current, enabled }));
  }

  function saveNestedItem(item) {
    const { path, index, mode } = nestedEditor;
    const items = pathValue(value, path).map((currentItem) =>
      currentItem && typeof currentItem === "object" ? structuredClone(currentItem) : currentItem
    );
    const next = mode === "add"
      ? [...items, item]
      : items.map((currentItem, itemIndex) => itemIndex === index ? item : currentItem);
    next.forEach((currentItem, sortOrder) => {
      if (currentItem && typeof currentItem === "object" && "sortOrder" in currentItem) currentItem.sortOrder = sortOrder;
    });
    update(path, next);
    setNestedEditor(null);
  }

  function requestSaveConfirmation() {
    const isAdding = nestedEditor ? nestedEditor.mode === "add" : title.startsWith("Add ");
    if (isAdding) {
      if (nestedEditor) saveNestedItem(nestedEditor.value);
      else onSave(value);
      return;
    }

    setPendingConfirmation({
      title: nestedEditor ? "Save changes to this nested item?" : "Save changes to this card?",
      message: "Confirm that you want to apply these changes to your draft.",
      confirmLabel: nestedEditor ? "Save item" : "Save changes",
      confirm: () => nestedEditor ? saveNestedItem(nestedEditor.value) : onSave(value),
    });
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="admin-shell min-h-screen"
      data-admin-theme={adminTheme}
      style={{
        "--admin-background-light": theme.background.light,
        "--admin-background-dark": theme.background.dark,
        "--admin-foreground-light": theme.foreground.light,
        "--admin-foreground-dark": theme.foreground.dark,
        "--admin-accent": theme.accent,
        "--admin-accent-hover": theme.accentHover,
      }}
    >
      <div className="admin-modal-backdrop fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-2 backdrop-blur-sm sm:p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
        <section role="dialog" aria-modal="true" aria-labelledby="item-editor-title" className="admin-modal-surface admin-panel flex max-h-[calc(100dvh-1rem)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 shadow-2xl sm:max-h-[92vh] sm:rounded-3xl">
          <header className="flex items-start justify-between gap-3 border-b border-white/10 px-4 py-4 sm:gap-4 sm:px-8 sm:py-5">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-500">Content studio</p>
              <h2 id="item-editor-title" className="mt-1 break-words text-lg font-semibold sm:text-xl">
                {nestedEditor
                  ? `${nestedEditor.mode === "add" ? "Add" : "Edit"} ${singular(nestedEditor.path.at(-1))}`
                  : title}
              </h2>
              <p className="mt-1 hidden text-sm text-white/45 sm:block">Make the changes here, then save them back to your draft.</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {isEnabled !== null && (
                <EnabledSwitch
                  enabled={isEnabled}
                  label="item"
                  onChange={(enabled) => setPendingConfirmation({
                    title: enabled ? "Show this item?" : "Hide this item?",
                    message: `This item will be ${enabled ? "visible" : "hidden"} on the portfolio after you save the draft.`,
                    confirmLabel: enabled ? "Show item" : "Hide item",
                    confirm: () => updateEnabled(enabled),
                  })}
                />
              )}
              <button type="button" onClick={onClose} aria-label="Close editor" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:border-white/30 hover:text-white">
                <X size={18} />
              </button>
            </div>
          </header>
          <div className="admin-modal-content min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-8 sm:py-6">
            {nestedEditor ? (
              nestedEditor.value === null || typeof nestedEditor.value !== "object" ? (
                <ValueField
                  label="Value"
                  path={[]}
                  value={nestedEditor.value}
                  onChange={(_, nextValue) => setNestedEditor((current) => ({ ...current, value: nextValue }))}
                />
              ) : (
                <ValueEditor
                  label={title}
                  path={[]}
                  value={nestedEditor.value}
                  onChange={(path, nextValue) => setNestedEditor((current) => ({
                    ...current,
                    value: path.length ? setAtPath(current.value, path, nextValue) : nextValue,
                  }))}
                  hiddenKeys={["enabled"]}
                  theme={theme}
                  adminTheme={adminTheme}
                />
              )
            ) : isPrimitive ? (
              <ValueField label="Value" path={[]} value={value} onChange={(_, nextValue) => update([], nextValue)} />
            ) : (
              <ValueEditor
                label={title}
                path={[]}
                value={value}
                onChange={update}
                onEditItem={editNestedItem}
                hiddenKeys={["enabled"]}
                theme={theme}
                adminTheme={adminTheme}
              />
            )}
          </div>
          <footer className="flex gap-2 border-t border-white/10 px-4 py-3 sm:justify-end sm:gap-3 sm:px-8 sm:py-5">
            <button
              type="button"
              onClick={() => nestedEditor ? setNestedEditor(null) : onClose()}
              className="min-h-11 flex-1 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold transition hover:border-white/35 sm:flex-none sm:px-5"
            >
              {nestedEditor ? "Back" : "Cancel"}
            </button>
            <button
              type="button"
              onClick={requestSaveConfirmation}
              className="min-h-11 flex-1 rounded-full bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-600 sm:flex-none sm:px-6"
            >
              {nestedEditor?.mode === "add" ? "Add item" : nestedEditor ? "Save item" : title.startsWith("Add ") ? "Add card" : "Save changes"}
            </button>
          </footer>
        </section>
      </div>
      {pendingConfirmation && (
        <ConfirmDialog
          {...pendingConfirmation}
          theme={theme}
          adminTheme={adminTheme}
          onCancel={() => setPendingConfirmation(null)}
          onConfirm={() => {
            const confirm = pendingConfirmation.confirm;
            setPendingConfirmation(null);
            confirm();
          }}
        />
      )}
    </div>,
    document.body,
  );
}
