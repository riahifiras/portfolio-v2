"use client";

import { useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Files,
  FolderKanban,
  LayoutPanelTop,
  LogOut,
  Mail,
  Newspaper,
  Orbit,
  Quote,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  Wallpaper,
} from "lucide-react";
import { MdOutlineDarkMode, MdOutlineLightMode } from "react-icons/md";
import { DarkModeContext } from "../context/DarkModeContext";
import ConfirmDialog from "./editor-components/ConfirmDialog";
import EditorGroup from "./editor-components/EditorGroup";
import ItemEditorModal from "./editor-components/ItemEditorModal";
import ValueEditor from "./editor-components/ValueEditor";
import { collectionName, editorSections, humanize, pathValue, setAtPath } from "./editor-components/editor-utils";

const sectionIcons = {
  site: SlidersHorizontal,
  header: LayoutPanelTop,
  hero: Sparkles,
  about: UserRound,
  interests: Shapes,
  testimonials: Quote,
  projects: FolderKanban,
  blogs: Newspaper,
  contact: Mail,
};

const backgroundModes = [
  { id: "particles", label: "Animated particles", description: "Keep the floating particle effect.", Icon: Orbit },
  { id: "image", label: "Image", description: "Use an uploaded image as the backdrop.", Icon: Wallpaper },
  { id: "none", label: "None", description: "Show no background effect.", Icon: Shapes },
];

const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

export default function SettingsEditor({ initialDraft, initialDrafts, initialActiveDraftId }) {
  const router = useRouter();
  const { darkMode, toggleDarkMode } = useContext(DarkModeContext);
  const [draft, setDraft] = useState(initialDraft);
  const [drafts, setDrafts] = useState(initialDrafts);
  const activeDraftId = initialActiveDraftId;
  const [isDirty, setIsDirty] = useState(false);
  const [activeSection, setActiveSection] = useState("site");
  const [message, setMessage] = useState("");
  const [successToast, setSuccessToast] = useState("");
  const [isLeaving, setIsLeaving] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [itemEditor, setItemEditor] = useState(null);
  const isHydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerHydrationSnapshot,
  );
  const [isMobileSectionMenuOpen, setIsMobileSectionMenuOpen] = useState(false);
  const isFallbackActive = drafts.some(({ id, isFallback }) => id === activeDraftId && isFallback);
  const section = useMemo(
    () => editorSections.find(({ id }) => id === activeSection) || editorSections[0],
    [activeSection],
  );
  const ActiveSectionIcon = sectionIcons[activeSection];

  useEffect(() => {
    if (!successToast) return undefined;
    const timeoutId = window.setTimeout(() => setSuccessToast(""), 2800);
    return () => window.clearTimeout(timeoutId);
  }, [successToast]);

  useEffect(() => {
    if (!isMobileSectionMenuOpen) return undefined;
    function closeOnEscape(event) {
      if (event.key === "Escape") setIsMobileSectionMenuOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isMobileSectionMenuOpen]);

  function leaveEditor() {
    if (isDirty) {
      setIsLeaving(true);
      return;
    }
    router.push("/admin");
  }

  function update(path, value) {
    if (isFallbackActive) return;
    setIsDirty(true);
    setDraft((current) => setAtPath(current, path, value));
  }

  function openItemEditor(path, index, mode, value) {
    setItemEditor({ path, index, mode, value });
  }

  function saveItemEditor(value) {
    if (isFallbackActive) return;
    const { path, index, mode } = itemEditor;
    setDraft((current) => {
      const items = pathValue(current, path).map((item) =>
        item && typeof item === "object" ? structuredClone(item) : item
      );
      const next = mode === "add"
        ? [...items, value]
        : items.map((item, itemIndex) => itemIndex === index ? value : item);
      next.forEach((item, sortOrder) => {
        if (item && typeof item === "object" && "sortOrder" in item) item.sortOrder = sortOrder;
      });
      return setAtPath(current, path, next);
    });
    setIsDirty(true);
    setItemEditor(null);
  }

  const submit = async (method, successMessage) => {
    if (isFallbackActive) {
      setMessage("The original configuration is a read-only reference. Create a copy to save or publish changes.");
      return;
    }
    setIsSaving(true);
    setMessage("");
    setSuccessToast("");
    try {
      const response = await fetch(`/api/admin/settings?draftId=${encodeURIComponent(activeDraftId)}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The settings request failed.");
      if (result.draft) setDraft(result.draft);
      if (result.drafts) setDrafts(result.drafts);
      setIsDirty(false);
      setSuccessToast(successMessage);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The settings request failed.");
    } finally {
      setIsSaving(false);
    }
  };

  function renderEditor() {
    if (section.id === "site") {
      return (
        <div className="space-y-8">
          <EditorGroup title="Search & sharing">
            <ValueEditor
              label="Metadata"
              path={["metadata"]}
              value={draft.metadata}
              onChange={update}
              onEditItem={openItemEditor}
              theme={draft.theme}
              adminTheme={darkMode ? "light" : "dark"}
            />
          </EditorGroup>
          <EditorGroup title="Page background">
            <div className="space-y-5">
              <fieldset>
                <legend className="mb-2 text-sm text-white/60">Background style</legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {backgroundModes.map(({ id, label, description, Icon }) => {
                    const selected = draft.background.mode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => update(["background", "mode"], id)}
                        className={`flex min-h-24 items-start gap-3 rounded-xl border p-3.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 ${
                          selected
                            ? "border-blue-400/50 bg-blue-500/10 ring-1 ring-blue-400/20"
                            : "border-white/10 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.05]"
                        }`}
                      >
                        <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          selected ? "bg-blue-500/15 text-blue-300" : "bg-white/[0.05] text-white/50"
                        }`}>
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-white/85">{label}</span>
                          <span className="mt-1 block text-xs leading-5 text-white/45">{description}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              {draft.background.mode === "particles" && (
                <ValueEditor
                  label="Particle color"
                  path={["background", "particleColor"]}
                  value={draft.background.particleColor}
                  onChange={update}
                />
              )}
              {draft.background.mode === "image" && (
                <div className="space-y-2">
                  <p className="text-sm text-white/60">Background image</p>
                  <ValueEditor
                    label="Image"
                    path={["background", "image"]}
                    value={draft.background.image}
                    onChange={update}
                  />
                  <p className="text-xs leading-5 text-white/45">
                    Upload a JPG, PNG, WebP, or AVIF image. It will cover the page behind the content.
                  </p>
                </div>
              )}
            </div>
          </EditorGroup>
          <EditorGroup title="Theme palette">
            <ValueEditor label="Theme" path={["theme"]} value={draft.theme} onChange={update} onEditItem={openItemEditor} theme={draft.theme} adminTheme={darkMode ? "light" : "dark"} />
          </EditorGroup>
          <EditorGroup title="Visible sections">
            <div className="grid gap-3 sm:grid-cols-2">
              {Object.entries(draft.sectionVisibility).filter(([key]) => key !== "skills").map(([key, enabled]) => (
                <label key={key} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 capitalize">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(event) => update(["sectionVisibility", key], event.target.checked)}
                    className="h-4 w-4 accent-blue-500"
                  />
                  <span>{humanize(key)}</span>
                </label>
              ))}
            </div>
            <p className="mt-3 text-xs leading-5 text-white/50">
              Turning a section off hides it from the public page. Its saved content remains available here.
            </p>
          </EditorGroup>
        </div>
      );
    }

    if (section.id === "hero") {
      return (
        <div className="space-y-8">
          <EditorGroup title="Hero content">
            <ValueEditor label="Hero" path={["hero"]} value={draft.hero} onChange={update} onEditItem={openItemEditor} theme={draft.theme} adminTheme={darkMode ? "light" : "dark"} />
          </EditorGroup>
          <EditorGroup
            title="Hero section behavior"
            enabled={draft.content.hero.enabled}
            onEnabledChange={(enabled) => update(["content", "hero", "enabled"], enabled)}
          >
            <ValueEditor
              label="Hero section"
              path={["content", "hero"]}
              value={draft.content.hero}
              onChange={update}
              onEditItem={openItemEditor}
              hiddenKeys={["enabled"]}
              theme={draft.theme}
              adminTheme={darkMode ? "light" : "dark"}
            />
          </EditorGroup>
        </div>
      );
    }

    if (section.id === "contact") {
      const contact = draft.content.contact;
      return (
        <div className="space-y-8">
          <EditorGroup title="Contact form">
            <ValueEditor
              label="Contact form"
              path={["content", "contact", "form"]}
              value={contact.form}
              onChange={update}
              theme={draft.theme}
              adminTheme={darkMode ? "light" : "dark"}
            />
          </EditorGroup>
          <EditorGroup
            title="Offer banner"
            enabled={contact.offer.enabled}
            onEnabledChange={(enabled) => update(["content", "contact", "offer", "enabled"], enabled)}
          >
            <ValueEditor
              label="Offer"
              path={["content", "contact", "offer"]}
              value={contact.offer}
              onChange={update}
              hiddenKeys={["enabled"]}
              theme={draft.theme}
              adminTheme={darkMode ? "light" : "dark"}
            />
          </EditorGroup>
          <EditorGroup
            title="Footer"
            enabled={contact.enabled}
            onEnabledChange={(enabled) => update(["content", "contact", "enabled"], enabled)}
          >
            <div className="space-y-5">
              <ValueEditor
                label="Footer text"
                path={["content", "contact", "footerText"]}
                value={contact.footerText}
                onChange={update}
                theme={draft.theme}
                adminTheme={darkMode ? "light" : "dark"}
              />
              <ValueEditor
                label="Contact links"
                path={["content", "contact", "links"]}
                value={contact.links}
                onChange={update}
                onEditItem={openItemEditor}
                theme={draft.theme}
                adminTheme={darkMode ? "light" : "dark"}
              />
            </div>
          </EditorGroup>
        </div>
      );
    }

    const sectionValue = pathValue(draft.content, section.path);
    return (
      <EditorGroup
        title={section.label}
        enabled={sectionValue.enabled}
        onEnabledChange={(enabled) => update(["content", ...section.path, "enabled"], enabled)}
      >
        <ValueEditor
          label={section.label}
          path={["content", ...section.path]}
          value={sectionValue}
          onChange={update}
          onEditItem={openItemEditor}
          hiddenKeys={["enabled"]}
          theme={draft.theme}
          adminTheme={darkMode ? "light" : "dark"}
        />
      </EditorGroup>
    );
  }

  if (!isHydrated) {
    return (
      <div className="admin-shell min-h-screen bg-[#111318] text-white" aria-busy="true">
        <div className="mx-auto flex min-h-screen max-w-[1600px]">
          <aside className="admin-sidebar hidden w-72 shrink-0 border-r border-white/10 bg-[#16181d] p-6 lg:block">
            <Link href="/" className="text-sm font-bold tracking-[0.18em] text-blue-400">FIRAS RIAHI</Link>
            <p className="mt-2 text-xs text-white/40">PORTFOLIO CONTROL ROOM</p>
          </aside>
          <main className="min-w-0 flex-1 p-8">
            <div className="mx-auto max-w-5xl animate-pulse space-y-6">
              <div className="h-16 rounded-2xl bg-white/10" />
              <div className="h-72 rounded-2xl bg-white/10" />
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div
      className="admin-shell min-h-screen bg-[#111318] text-white"
      data-admin-theme={darkMode ? "light" : "dark"}
      style={{
        "--admin-background-light": draft.theme.background.light,
        "--admin-background-dark": draft.theme.background.dark,
        "--admin-foreground-light": draft.theme.foreground.light,
        "--admin-foreground-dark": draft.theme.foreground.dark,
        "--admin-accent": draft.theme.accent,
        "--admin-accent-hover": draft.theme.accentHover,
      }}
    >
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="admin-sidebar sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-white/10 bg-[#16181d] p-6 lg:flex">
          <Link href="/" className="text-sm font-bold tracking-[0.18em] text-blue-400">FIRAS RIAHI</Link>
          <p className="mt-2 text-xs text-white/40">PORTFOLIO CONTROL ROOM</p>
          <nav aria-label="Configuration sections" className="mt-10 space-y-1">
            {editorSections.map(({ id, label }) => {
              const Icon = sectionIcons[id];
              return (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                  activeSection === id
                    ? "bg-blue-600/20 font-semibold text-blue-300 ring-1 ring-blue-400/20"
                    : "text-white/65 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <Icon size={17} className="shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
              );
            })}
          </nav>
          <div className="mt-auto space-y-3">
            <Link
              href="/admin"
              onClick={(event) => {
                event.preventDefault();
                leaveEditor();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-white/60 transition hover:bg-white/[0.05] hover:text-white"
            >
              <Files size={17} aria-hidden="true" />
              Configurations
            </Link>
            <Link href="/" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/60 transition hover:bg-white/[0.05] hover:text-white">
              <ExternalLink size={17} aria-hidden="true" />
              View live portfolio
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              className="flex w-full items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-left text-sm text-white/60 transition hover:border-white/20 hover:bg-white/[0.035] hover:text-white"
            >
              <LogOut size={17} aria-hidden="true" />
              Sign out
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 overflow-x-clip">
          <header className="admin-header sticky top-0 z-20 border-b border-white/10 bg-[#111318]/90 px-4 py-3 backdrop-blur-xl sm:px-8 sm:py-4">
            <div className="mx-auto flex min-w-0 max-w-5xl flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
              <div className="flex min-w-0 items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-400 sm:text-xs sm:tracking-[0.2em]">Website configuration</p>
                  <h1 className="mt-0.5 truncate text-lg font-semibold sm:mt-1 sm:text-2xl">{section.label}</h1>
                </div>
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  aria-label={`Switch to ${darkMode ? "dark" : "light"} mode`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-700 text-xl text-white shadow-lg transition duration-300 ease-in-out hover:bg-blue-600 sm:hidden"
                >
                  {darkMode ? <MdOutlineDarkMode /> : <MdOutlineLightMode />}
                </button>
              </div>
              <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
                <button
                  type="button"
                  onClick={toggleDarkMode}
                  aria-label={`Switch to ${darkMode ? "dark" : "light"} mode`}
                  className="hidden h-12 w-12 items-center justify-center rounded-full bg-blue-700 text-xl text-white shadow-lg transition duration-300 ease-in-out hover:bg-blue-600 sm:flex"
                >
                  {darkMode ? <MdOutlineDarkMode /> : <MdOutlineLightMode />}
                </button>
                <a
                  href="/admin/preview"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 min-w-0 items-center justify-center rounded-xl border border-white/15 px-2 py-2 text-center text-[11px] font-medium text-white/80 transition hover:border-white/30 hover:bg-white/[0.04] sm:rounded-full sm:px-4 sm:py-2.5 sm:text-sm"
                  title="Shows the most recently saved draft"
                >
                  <span className="sm:hidden">Preview</span>
                  <span className="hidden sm:inline">Full-site preview</span>
                </a>
                <button
                  disabled={isSaving || isFallbackActive}
                  onClick={() => submit("PUT", "Draft saved successfully.")}
                  className="min-h-11 min-w-0 rounded-xl bg-blue-700 px-2 py-2.5 text-[11px] font-semibold text-white shadow-lg transition hover:bg-blue-600 disabled:cursor-wait disabled:opacity-60 sm:rounded-full sm:px-5 sm:text-sm"
                >
                  {isSaving ? "Saving…" : "Save draft"}
                </button>
                <button
                  disabled={isSaving || isFallbackActive}
                  onClick={() => submit("POST", "Draft published successfully.")}
                  className="min-h-11 min-w-0 rounded-xl border border-blue-700 px-2 py-2.5 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-700/10 disabled:cursor-wait disabled:opacity-60 sm:rounded-full sm:px-5 sm:text-sm"
                >
                  Publish
                </button>
              </div>
            </div>
            <div className="relative mx-auto mt-2 max-w-5xl lg:hidden">
              <button
                type="button"
                aria-expanded={isMobileSectionMenuOpen}
                aria-controls="mobile-section-picker"
                onClick={() => setIsMobileSectionMenuOpen((open) => !open)}
                className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-3.5 text-left transition hover:border-blue-400/25 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/50"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300">
                  <ActiveSectionIcon size={16} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-white/40">Editing section</span>
                  <span className="block truncate text-sm font-medium text-white/85">{section.label}</span>
                </span>
                <ChevronDown
                  size={17}
                  aria-hidden="true"
                  className={`shrink-0 text-white/50 transition-transform ${isMobileSectionMenuOpen ? "rotate-180" : ""}`}
                />
              </button>
              {isMobileSectionMenuOpen && (
                <nav
                  id="mobile-section-picker"
                  aria-label="Configuration sections"
                  className="admin-section-menu absolute left-0 right-0 top-[calc(100%+0.5rem)] z-30 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 p-2 shadow-2xl shadow-black/30"
                >
                  {editorSections.map(({ id, label }) => {
                    const Icon = sectionIcons[id];
                    const isActive = activeSection === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => {
                          setActiveSection(id);
                          setIsMobileSectionMenuOpen(false);
                        }}
                        className={`flex min-h-11 min-w-0 items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition ${
                          isActive
                            ? "bg-blue-500/15 text-blue-200 ring-1 ring-blue-400/20"
                            : "text-slate-200/75 hover:bg-white/[0.08] hover:text-slate-50"
                        }`}
                      >
                        <Icon size={15} className="shrink-0" aria-hidden="true" />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>
          </header>

          <div className="mx-auto max-w-5xl space-y-4 px-4 py-5 sm:space-y-6 sm:px-8 sm:py-8">
            {message && (
              <div role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                {message}
              </div>
            )}
            {isFallbackActive && (
              <div className="rounded-xl border border-amber-300/20 bg-amber-300/[0.06] px-4 py-3 text-sm leading-6 text-amber-50/80">
                You are viewing the protected original configuration. It cannot be edited or published; return to configurations to create a copy.
              </div>
            )}
            <fieldset disabled={isFallbackActive} className="min-w-0">
              {renderEditor()}
            </fieldset>
            {itemEditor && (
              <ItemEditorModal
                key={`${itemEditor.path.join(".")}-${itemEditor.index}-${itemEditor.mode}`}
                title={`${itemEditor.mode === "add" ? "Add" : "Edit"} ${collectionName(itemEditor.path)}`}
                initialValue={itemEditor.value}
                theme={draft.theme}
                adminTheme={darkMode ? "light" : "dark"}
                onClose={() => setItemEditor(null)}
                onSave={saveItemEditor}
              />
            )}
            <div className="admin-note rounded-xl border border-white/10 bg-white/[0.025] p-4 text-xs leading-5 text-white/45">
              Image fields accept existing local asset paths or Cloudinary HTTPS URLs. Content is saved as a draft until published.
            </div>
          </div>
        </main>
      </div>
      {successToast && (
        <div
          role="status"
          className="fixed right-5 top-5 z-[130] flex max-w-[calc(100vw-2.5rem)] items-center gap-2.5 rounded-xl border border-emerald-400/25 bg-[#16181d]/95 px-4 py-3 text-sm font-medium text-emerald-100 shadow-2xl backdrop-blur-xl"
        >
          <CheckCircle2 size={18} className="shrink-0 text-emerald-400" aria-hidden="true" />
          {successToast}
        </div>
      )}
      {isLeaving && (
        <ConfirmDialog
          title="Leave with unsaved changes?"
          message="Your recent edits have not been saved. Leave the editing room and discard them?"
          confirmLabel="Leave and discard"
          danger
          theme={draft.theme}
          adminTheme={darkMode ? "light" : "dark"}
          onCancel={() => setIsLeaving(false)}
          onConfirm={() => router.push("/admin")}
        />
      )}
    </div>
  );
}
