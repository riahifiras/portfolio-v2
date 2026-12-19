import MediaField from "./MediaField";
import { inputClassName, sectionVisibilityKeys } from "./editor-utils";

export default function ValueField({ label, path, value, onChange, syncSectionVisibility = true }) {
  if (typeof value === "boolean") {
    const isEnabledField = path[path.length - 1] === "enabled";
    const sectionKey = path[0] === "content" ? path.slice(1, -1).join(".") : "";
    const sectionVisibilityKey = syncSectionVisibility && isEnabledField ? sectionVisibilityKeys[sectionKey] : null;
    return (
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => {
          onChange(path, !value);
          if (sectionVisibilityKey) onChange(["sectionVisibility", sectionVisibilityKey], !value);
        }}
        className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-3 self-start rounded-xl border border-white/[0.08] bg-black/10 px-3.5 py-2 text-sm text-white/75 transition hover:border-blue-500/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
      >
        <span>{label}</span>
        <span className={`relative h-5 w-9 rounded-full border transition-colors ${value ? "border-blue-400/50 bg-blue-600" : "border-slate-400/70 bg-slate-600"}`}>
          <span className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow-sm transition-[left,right] ${value ? "right-0.5" : "left-0.5"}`} />
        </span>
      </button>
    );
  }

  if (typeof value === "number") {
    return (
      <label className="block space-y-2 text-sm text-white/60">
        <span>{label}</span>
        <input type="number" inputMode="decimal" value={value} onChange={(event) => onChange(path, Number(event.target.value))} className={inputClassName} />
      </label>
    );
  }

  if (typeof value === "string" && /^#[\da-f]{6}$/i.test(value)) {
    return (
      <label className="block space-y-2 text-sm text-white/60">
        <span>{label}</span>
        <div className="flex gap-2">
          <input type="color" value={value} onChange={(event) => onChange(path, event.target.value)} className="h-11 w-12 rounded-lg border border-white/10 bg-transparent p-1" />
          <input value={value} onChange={(event) => onChange(path, event.target.value)} className={inputClassName} />
        </div>
      </label>
    );
  }

  const isLongText = typeof value === "string" &&
    (value.length > 180 || /content|description|paragraph|testimony|excerpt/i.test(label));
  const isMediaField = /^(image|picture|icon|src|coverImage|secureUrl)$/i.test(path[path.length - 1]);
  return (
    <label className="block space-y-2 text-sm text-white/60">
      <span>{label}</span>
      {isMediaField && typeof value === "string" ? (
        <MediaField
          value={value}
          onChange={(nextValue) => onChange(path, nextValue)}
          inputClassName={inputClassName}
          allowIconName={path[path.length - 1].toLowerCase() === "icon"}
          fullWidthMobile={path.join(".") === "person.picture"}
        />
      ) : isLongText ? (
        <textarea value={value ?? ""} onChange={(event) => onChange(path, event.target.value)} rows={Math.min(12, Math.max(3, Math.ceil(String(value).length / 100)))} className={`${inputClassName} resize-y leading-6`} />
      ) : (
        <input value={value ?? ""} onChange={(event) => onChange(path, event.target.value)} className={inputClassName} />
      )}
    </label>
  );
}
