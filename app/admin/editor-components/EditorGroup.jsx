import EnabledSwitch from "./EnabledSwitch";

export default function EditorGroup({ title, children, enabled, onEnabledChange }) {
  return (
    <section className="admin-panel min-w-0 rounded-2xl border border-white/10 bg-[#1a1d24] p-4 shadow-xl shadow-black/10 sm:p-7">
      <div className="mb-4 flex min-w-0 items-center justify-between gap-3 border-b border-white/10 pb-3 sm:mb-6 sm:pb-4">
        <h2 className="min-w-0 text-sm font-semibold sm:text-base">{title}</h2>
        {typeof enabled === "boolean" && onEnabledChange ? (
          <span className="shrink-0"><EnabledSwitch enabled={enabled} label={title} onChange={onEnabledChange} /></span>
        ) : (
          <span className="shrink-0 text-[10px] text-white/35 sm:text-xs">Changes save as draft</span>
        )}
      </div>
      {children}
    </section>
  );
}
