export default function EnabledSwitch({ enabled, label, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={`${enabled ? "Disable" : "Enable"} ${label}`}
      onClick={() => onChange(!enabled)}
      className="group inline-flex items-center rounded-full p-1 transition hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
    >
      <span
        aria-hidden="true"
        className={`relative h-5 w-9 rounded-full transition-colors ${
          enabled
            ? "border border-blue-400/50 bg-blue-600"
            : "border border-slate-400/70 bg-slate-600 group-hover:bg-slate-500"
        }`}
      >
        <span
        className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow-sm transition-[left,right] ${
          enabled ? "right-0.5" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}
