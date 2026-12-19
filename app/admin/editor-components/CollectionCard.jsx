import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { findPreviewSource, itemSubtitle, itemTitle, singular, socialIconByName } from "./editor-utils";

export default function CollectionCard({
  item,
  index,
  label,
  onEdit,
  onToggle,
  dragHandleProps,
  dragRef,
  dragStyle,
  isDragging,
  onRemove,
}) {
  const image = findPreviewSource(item);
  const title = itemTitle(item) || `${singular(label)} ${index + 1}`;
  const subtitle = itemSubtitle(item);
  const Icon = typeof item?.icon === "string" ? socialIconByName[item.icon.toLowerCase()] : null;

  return (
    <article
      ref={dragRef}
      style={dragStyle}
      className={`admin-card group relative flex min-h-48 flex-col overflow-hidden rounded-2xl border bg-black/10 p-5 transition-shadow ${
        isDragging ? "z-10 border-blue-500 opacity-30 shadow-xl ring-2 ring-blue-500/30" : "border-white/10 hover:border-blue-500/40 hover:shadow-xl"
      }`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <button
          type="button"
          aria-label={`Drag to reorder ${title}`}
          title="Drag to reorder"
          {...dragHandleProps}
          className="mt-1 flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-white/40 transition hover:text-blue-500 active:cursor-grabbing"
        >
          <GripVertical size={18} aria-hidden="true" />
        </button>
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/10">
          {image ? (
            <img src={image} alt="" className="h-full w-full object-cover" />
          ) : Icon ? (
            <Icon className="h-6 w-6 text-blue-500" aria-hidden="true" />
          ) : (
            <span className="text-lg font-semibold text-blue-500">{title.slice(0, 1).toUpperCase()}</span>
          )}
        </div>
        <div className="min-w-0 flex-1 pt-0.5">
          <h4 className="line-clamp-3 break-words text-base font-semibold leading-6" title={title}>{title}</h4>
          {subtitle && <p className="mt-1 line-clamp-3 break-words text-sm leading-6 text-white/60" title={subtitle}>{subtitle}</p>}
          {typeof item?.enabled === "boolean" && (
            <span className={`mt-2 inline-flex items-center gap-2 text-[11px] font-medium ${item.enabled ? "text-emerald-400" : "text-white/45"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${item.enabled ? "bg-emerald-400" : "bg-white/35"}`} />
              {item.enabled ? "Visible" : "Hidden"}
            </span>
          )}
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <div className="flex items-center gap-1">
          {onToggle && (
            <button
              type="button"
              onClick={onToggle}
              role="switch"
              aria-checked={item.enabled}
              aria-label={`${item.enabled ? "Hide" : "Show"} ${title}`}
              className={`relative ml-1 h-5 w-9 shrink-0 rounded-full border transition ${item.enabled ? "border-blue-400/50 bg-blue-700" : "border-slate-400/70 bg-slate-600"}`}
            >
              <span className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white transition-[left,right] ${item.enabled ? "right-0.5" : "left-0.5"}`} />
            </button>
          )}
        </div>
        <div className="flex items-center gap-1">
          {onEdit && <CardAction label={`Edit ${title}`} onClick={onEdit}><Pencil size={14} /></CardAction>}
          <CardAction label={`Remove ${title}`} onClick={onRemove} danger><Trash2 size={14} /></CardAction>
        </div>
      </div>
    </article>
  );
}

function CardAction({ label, onClick, disabled = false, danger = false, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/10 transition disabled:cursor-not-allowed disabled:opacity-25 ${
        danger ? "text-white/45 hover:border-red-500/40 hover:text-red-400" : "text-white/55 hover:border-blue-500/50 hover:text-blue-400"
      }`}
    >
      {children}
    </button>
  );
}
