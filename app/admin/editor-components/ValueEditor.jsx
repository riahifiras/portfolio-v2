import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import CollectionCard from "./CollectionCard";
import ConfirmDialog from "./ConfirmDialog";
import MarkdownEditor from "./MarkdownEditor";
import SortableCollectionCard from "./SortableCollectionCard";
import ValueField from "./ValueField";
import { emptyLike, humanize, singular } from "./editor-utils";

export default function ValueEditor({
  label,
  path,
  value,
  onChange,
  onEditItem,
  depth = 0,
  hiddenKeys = [],
  isMarkdown = false,
  theme,
  adminTheme,
}) {
  const [activeId, setActiveId] = useState(null);
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  if (Array.isArray(value)) {
    const items = value.map((item, index) => ({
      item,
      index,
      id: item && typeof item === "object" && item.id != null
        ? String(item.id)
        : typeof item === "string"
          ? `value:${item}`
          : `${path.join(".")}:${index}`,
    }));
    const activeItem = items.find(({ id }) => id === activeId)?.item;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold">{label}</h3>
            <p className="mt-1 text-xs text-white/45">{value.length} {value.length === 1 ? "item" : "items"}</p>
          </div>
          {onEditItem && <button
            type="button"
            onClick={() => onEditItem(path, -1, "add", emptyLike(value[0], path[path.length - 1], path))}
            className="inline-flex items-center gap-2 rounded-full bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-600"
          >
            <Plus size={16} aria-hidden="true" />
            Add {singular(label)}
          </button>}
        </div>
        {value.length === 0 && (
          <div
            type="button"
            className="flex min-h-36 w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/20 text-sm text-white/55"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-700/15 text-blue-400">
              <Plus size={20} aria-hidden="true" />
            </span>
            {onEditItem ? (
              <button type="button" onClick={() => onEditItem(path, -1, "add", emptyLike(value[0], path[path.length - 1], path))}>
                Nothing here yet. Create the first {singular(label)}.
              </button>
            ) : "No items yet."}
          </div>
        )}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={({ active }) => setActiveId(String(active.id))}
          onDragCancel={() => setActiveId(null)}
          onDragEnd={({ active, over }) => {
            setActiveId(null);
            if (!over || active.id === over.id) return;
            const fromIndex = items.findIndex(({ id }) => id === String(active.id));
            const toIndex = items.findIndex(({ id }) => id === String(over.id));
            if (fromIndex !== -1 && toIndex !== -1) onChange(path, arrayMove(value, fromIndex, toIndex));
          }}
        >
          <SortableContext items={items.map(({ id }) => id)} strategy={verticalListSortingStrategy}>
            <div className="grid gap-4">
              {items.map(({ item, index, id }) => (
                <SortableCollectionCard
                  key={id}
                  id={id}
                  item={item}
                  index={index}
                  label={label}
                  onEdit={onEditItem ? () => onEditItem(path, index, "edit", item) : null}
                  onToggle={typeof item?.enabled === "boolean"
                    ? () => setPendingConfirmation({
                      title: item.enabled ? "Hide this item?" : "Show this item?",
                      message: `This item will be ${item.enabled ? "hidden" : "visible"} on the portfolio after you save or publish the draft.`,
                      confirmLabel: item.enabled ? "Hide item" : "Show item",
                      confirm: () => onChange([...path, index, "enabled"], !item.enabled),
                    })
                    : null}
                  onRemove={() => setPendingConfirmation({
                    title: "Delete this item?",
                    message: "This removes the item from your draft. You can cancel if you did not mean to delete it.",
                    confirmLabel: "Delete item",
                    danger: true,
                    confirm: () => onChange(path, value.filter((_, itemIndex) => itemIndex !== index)),
                  })}
                />
              ))}
            </div>
          </SortableContext>
          <DragOverlay dropAnimation={null}>
            {activeItem ? (
              <CollectionCard
                item={activeItem}
                index={items.find(({ id }) => id === activeId)?.index ?? 0}
                label={label}
              />
            ) : null}
          </DragOverlay>
        </DndContext>
        {pendingConfirmation && (
          <ConfirmDialog
            {...pendingConfirmation}
          theme={theme}
          adminTheme={adminTheme}
          onCancel={() => setPendingConfirmation(null)}
            onConfirm={() => {
              pendingConfirmation.confirm();
              setPendingConfirmation(null);
            }}
          />
        )}
      </div>
    );
  }

  if (value === null || typeof value !== "object") {
    if (isMarkdown) {
      return (
        <MarkdownEditor
          label={label}
          value={value}
          onChange={(nextValue) => onChange(path, nextValue)}
        />
      );
    }
    return (
      <ValueField
        label={label}
        path={path}
        value={value}
        onChange={onChange}
      />
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {Object.entries(value).filter(([key]) => !["id", "sortOrder", ...hiddenKeys].includes(key)).map(([key, child]) => (
        <div key={key} className={shouldSpanField(key, child, path) ? "md:col-span-2" : ""}>
          <ValueEditor
            label={fieldLabel(key, path)}
            path={[...path, key]}
            value={child}
            onChange={onChange}
            onEditItem={onEditItem}
            depth={depth + 1}
            isMarkdown={key === "content" && isBlogEntry(value)}
            theme={theme}
            adminTheme={adminTheme}
          />
        </div>
      ))}
    </div>
  );
}

function isBlogEntry(value) {
  return value && typeof value === "object" &&
    typeof value.title === "string" &&
    (typeof value.excerpt === "string" || typeof value.date === "string" || typeof value.readTime === "string") &&
    typeof value.content === "string";
}

function fieldLabel(key, parentPath) {
  if (key !== "enabled") return humanize(key);
  if (parentPath.at(-1) === "contact") return "Contact section enabled";
  if (parentPath.at(-1) === "offer") return "Offer enabled";
  return humanize(key);
}

function shouldSpanField(key, value, parentPath) {
  if (key === "enabled" && parentPath.at(-1) === "contact") return true;
  if (Array.isArray(value) || (value !== null && typeof value === "object")) return true;
  if (/^(image|picture|icon|src|coverImage|secureUrl)$/i.test(key)) return true;
  const label = humanize(key);
  return typeof value === "string" &&
    (value.length > 180 || /content|description|paragraph|testimony|excerpt/i.test(label));
}
