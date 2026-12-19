"use client";

import { useState } from "react";
import { useContext } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { MdOutlineDarkMode, MdOutlineLightMode } from "react-icons/md";
import { DarkModeContext } from "../context/DarkModeContext";
import DraftManager from "./editor-components/DraftManager";

export default function ConfigurationsPage({ initialDraft, initialDrafts, initialActiveDraftId }) {
  const router = useRouter();
  const { darkMode, toggleDarkMode } = useContext(DarkModeContext);
  const [draft, setDraft] = useState(initialDraft);
  const [drafts, setDrafts] = useState(initialDrafts);
  const [activeDraftId, setActiveDraftId] = useState(initialActiveDraftId);

  function applyDraftSelection(result) {
    setDraft(result.draft);
    setDrafts(result.drafts);
    setActiveDraftId(result.activeDraftId);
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
      <header className="admin-header sticky top-0 z-20 border-b border-white/10 bg-[#111318]/90 px-4 py-3 backdrop-blur-xl sm:px-8 sm:py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <Link href="/" className="text-sm font-bold tracking-[0.18em] text-blue-400">FIRAS RIAHI</Link>
            <p className="mt-1 text-xs text-white/40">PORTFOLIO CONTROL ROOM</p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={`Switch to ${darkMode ? "dark" : "light"} mode`}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-lg text-white/75 transition hover:bg-white/[0.06] hover:text-white"
            >
              {darkMode ? <MdOutlineDarkMode aria-hidden="true" /> : <MdOutlineLightMode aria-hidden="true" />}
            </button>
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs font-medium text-white/65 transition hover:border-white/30 hover:text-white sm:inline-flex"
            >
              <ExternalLink size={14} aria-hidden="true" />
              View portfolio
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              className="min-h-11 rounded-full border border-white/15 px-3.5 py-2 text-xs font-medium text-white/65 transition hover:border-white/30 hover:text-white"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-7 sm:px-8 sm:py-14">
        <div className="mb-6 max-w-2xl sm:mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Workspace</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-4xl">Choose a configuration</h1>
          <p className="mt-3 text-sm leading-6 text-white/55">
            Each configuration is an independent version of your portfolio. Select one to work on, or keep the original snapshot as a read-only reference.
          </p>
        </div>

        <DraftManager
          drafts={drafts}
          activeDraftId={activeDraftId}
          activeDraft={draft}
          isDirty={false}
          theme={draft.theme}
          adminTheme={darkMode ? "light" : "dark"}
          onChange={applyDraftSelection}
        />

        <div className="mt-4 flex flex-col items-stretch gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5">
          <p className="text-sm text-white/55">
            Selected: <span className="font-medium text-white">{drafts.find(({ id }) => id === activeDraftId)?.name}</span>
          </p>
          <button
            type="button"
            onClick={() => router.push("/admin/editor")}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-500"
          >
            Open editing room
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </main>
    </div>
  );
}
