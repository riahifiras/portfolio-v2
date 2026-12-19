import { useState } from "react";
import { createPortal } from "react-dom";
import { Check, CopyPlus, LockKeyhole, Pencil, Trash2 } from "lucide-react";
import ConfirmDialog from "./ConfirmDialog";
import { inputClassName } from "./editor-utils";
import { FALLBACK_SITE_DRAFT_ID, MAX_SITE_DRAFTS } from "../../../lib/site-draft-constants.mjs";

export default function DraftManager({
  drafts,
  activeDraftId,
  activeDraft,
  isDirty,
  theme,
  adminTheme,
  onChange,
}) {
  const [dialog, setDialog] = useState(null);
  const [name, setName] = useState("");
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const isFallbackActive = activeDraftId === FALLBACK_SITE_DRAFT_ID;
  const configurableDraftCount = drafts.filter(({ isFallback }) => !isFallback).length;

  function reportError(requestError) {
    const message = requestError instanceof Error ? requestError.message : "The configuration request failed.";
    setError(message);
  }

  function openNameDialog(mode) {
    const activeName = drafts.find(({ id }) => id === activeDraftId)?.name || "";
    setName(mode === "rename" ? activeName : "");
    setError("");
    setDialog(mode);
  }

  async function request(url, method, body) {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "The configuration request failed.");
    return result;
  }

  async function switchDraft(nextId) {
    if (nextId === activeDraftId) return;
    if (isDirty) {
      setConfirmation({
        title: "Discard unsaved changes?",
        message: "Switching configurations will discard your unsaved changes. Save the current draft first if you want to keep them.",
        confirmLabel: "Discard and switch",
        confirm: () => performSwitch(nextId),
      });
      return;
    }
    await performSwitch(nextId);
  }

  async function performSwitch(nextId) {
    setIsWorking(true);
    setError("");
    try {
      const result = await request("/api/admin/drafts", "PUT", { draftId: nextId });
      onChange(result);
    } catch (requestError) {
      reportError(requestError);
    } finally {
      setIsWorking(false);
      setConfirmation(null);
    }
  }

  async function submitName(event) {
    event.preventDefault();
    setIsWorking(true);
    setError("");
    try {
      const result = dialog === "create"
        ? await request("/api/admin/drafts", "POST", {
          name,
          sourceDraftId: activeDraftId,
          settings: activeDraft,
        })
        : await request(`/api/admin/drafts/${encodeURIComponent(activeDraftId)}`, "PATCH", { name });
      onChange(result);
      setDialog(null);
    } catch (requestError) {
      reportError(requestError);
    } finally {
      setIsWorking(false);
    }
  }

  async function deleteDraft() {
    setIsWorking(true);
    setError("");
    try {
      const result = await request(`/api/admin/drafts/${encodeURIComponent(activeDraftId)}`, "DELETE");
      onChange(result);
      setConfirmation(null);
    } catch (requestError) {
      reportError(requestError);
      setConfirmation(null);
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <>
      <div className="flex min-w-0 items-center gap-1.5">
        <section aria-label="Configurations" className="w-full min-w-0 rounded-2xl border border-white/10 bg-white/[0.025] p-3.5 sm:p-5">
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white">Configurations</h2>
              <p className="mt-1 text-xs text-white/45">
                Choose a saved version to edit, or keep the original as a reference.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openNameDialog("create")}
              disabled={isWorking || configurableDraftCount >= MAX_SITE_DRAFTS}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CopyPlus size={15} aria-hidden="true" />
              New configuration
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:overflow-x-auto lg:pb-2" role="group" aria-label="Saved configurations">
            {drafts.map(({ id, name: draftName, updatedAt, isFallback }) => {
              const isActive = id === activeDraftId;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={isActive ? "true" : undefined}
                  disabled={isWorking}
                  onClick={() => id !== activeDraftId && void switchDraft(id)}
                  className={`group relative flex min-h-24 w-full min-w-0 flex-col justify-between rounded-xl border p-3.5 text-left transition disabled:cursor-wait lg:w-52 lg:shrink-0 ${
                    isActive
                      ? isFallback
                        ? "border-amber-300/50 bg-amber-300/[0.09] ring-1 ring-amber-300/20"
                        : "border-blue-400/50 bg-blue-500/[0.11] ring-1 ring-blue-400/20"
                      : "border-white/10 bg-black/10 hover:border-white/25 hover:bg-white/[0.04]"
                  }`}
                >
                  <span className="flex w-full items-start justify-between gap-2">
                    <span className={`truncate text-sm font-medium ${isActive ? "text-white" : "text-white/75"}`}>{draftName}</span>
                    {isFallback
                      ? <LockKeyhole size={14} className="mt-0.5 shrink-0 text-amber-200/80" aria-label="Protected reference" />
                      : isActive
                        ? <Check size={15} className="mt-0.5 shrink-0 text-blue-300" aria-label="Selected" />
                        : null}
                  </span>
                  <span className="mt-3 flex items-center justify-between gap-2 text-[11px] text-white/40">
                    <span>{isFallback ? "Read-only reference" : isActive ? "Currently selected" : "Saved configuration"}</span>
                    {!isFallback && updatedAt && (
                      <time dateTime={new Date(updatedAt).toISOString()}>
                        {new Date(updatedAt).toLocaleDateString()}
                      </time>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-1 flex min-h-9 flex-wrap items-center justify-end gap-2 border-t border-white/[0.07] pt-3">
            {isFallbackActive && (
              <p className="mr-auto text-xs text-white/45">
                This original snapshot is protected. Create a copy to make changes.
              </p>
            )}
            <div className="flex items-center gap-2">
              {isFallbackActive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/20 px-2.5 py-1 text-[11px] font-medium text-amber-100/75">
                  <LockKeyhole size={12} aria-hidden="true" />
                  Protected
                </span>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openNameDialog("rename")}
                    disabled={isWorking}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-white/55 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-50"
                  >
                    <Pencil size={13} aria-hidden="true" />
                    Rename
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmation({
                      title: "Delete this configuration?",
                      message: "Its saved draft will be permanently removed. The published website will not change.",
                      confirmLabel: "Delete configuration",
                      danger: true,
                      confirm: deleteDraft,
                    })}
                    disabled={isWorking || configurableDraftCount <= 1}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-white/45 transition hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
      {error && !dialog && <p role="alert" className="mt-2 text-sm text-red-400">{error}</p>}

      {dialog && typeof document !== "undefined" && createPortal(
        <div className="admin-shell min-h-screen" data-admin-theme={adminTheme} style={{
          "--admin-background-light": theme.background.light,
          "--admin-background-dark": theme.background.dark,
          "--admin-foreground-light": theme.foreground.light,
          "--admin-foreground-dark": theme.foreground.dark,
          "--admin-accent": theme.accent,
          "--admin-accent-hover": theme.accentHover,
        }}>
          <div className="admin-modal-backdrop fixed inset-0 z-[140] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && setDialog(null)}>
            <section role="dialog" aria-modal="true" aria-labelledby="draft-name-title" className="admin-modal-surface admin-panel w-full max-w-md rounded-2xl border border-white/15 p-4 shadow-2xl sm:p-6">
              <h2 id="draft-name-title" className="text-lg font-semibold">
                {dialog === "create" ? "Create configuration" : "Rename configuration"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-white/55">
                {dialog === "create"
                  ? "Creates an independent copy of the current configuration and switches to it."
                  : "Choose a name that will help you identify this configuration."}
              </p>
              <form onSubmit={submitName} className="mt-5 space-y-4">
                <input
                  autoFocus
                  required
                  maxLength={60}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Configuration name"
                  className={inputClassName}
                />
                {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
                  <button type="button" onClick={() => setDialog(null)} className="min-h-11 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold transition hover:border-white/35">
                    Cancel
                  </button>
                  <button type="submit" disabled={isWorking} className="min-h-11 rounded-full bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600 disabled:opacity-50">
                    {isWorking ? "Working…" : dialog === "create" ? "Create" : "Rename"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>,
        document.body,
      )}

      {confirmation && (
        <ConfirmDialog
          {...confirmation}
          theme={theme}
          adminTheme={adminTheme}
          onCancel={() => setConfirmation(null)}
          onConfirm={() => void confirmation.confirm()}
        />
      )}
    </>
  );
}
