import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  Bold,
  Code2,
  Eye,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  PencilLine,
  Quote,
} from "lucide-react";
import { inputClassName } from "./editor-utils";

const toolbarActions = [
  { label: "Bold", icon: Bold, before: "**", after: "**", placeholder: "bold text" },
  { label: "Italic", icon: Italic, before: "*", after: "*", placeholder: "italic text" },
  { label: "Heading", icon: Heading2, prefix: "## " },
  { label: "Bullet list", icon: List, prefix: "- " },
  { label: "Numbered list", icon: ListOrdered, prefix: "1. " },
  { label: "Quote", icon: Quote, prefix: "> " },
  { label: "Inline code", icon: Code2, before: "`", after: "`", placeholder: "code" },
  { label: "Link", icon: Link2, before: "[", after: "](https://)", placeholder: "link text" },
];

export default function MarkdownEditor({ label, value, onChange }) {
  const [activeTab, setActiveTab] = useState("write");
  const textareaRef = useRef(null);
  const content = value ?? "";

  function wrapSelection(before, after, placeholder) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.slice(start, end) || placeholder;
    const next = `${content.slice(0, start)}${before}${selected}${after}${content.slice(end)}`;
    onChange(next);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function prefixLines(prefix) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const lineStart = content.lastIndexOf("\n", start - 1) + 1;
    const nextLineBreak = content.indexOf("\n", end);
    const lineEnd = nextLineBreak === -1 ? content.length : nextLineBreak;
    const selectedLines = content.slice(lineStart, lineEnd) || "List item";
    const nextLines = selectedLines
      .split("\n")
      .map((line) => `${prefix}${line}`)
      .join("\n");
    const next = `${content.slice(0, lineStart)}${nextLines}${content.slice(lineEnd)}`;
    onChange(next);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(lineStart, lineStart + nextLines.length);
    });
  }

  return (
    <div className="space-y-2">
      <span className="block text-sm text-white/60">{label}</span>
      <div className="overflow-hidden rounded-xl border border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/[0.03] px-3 py-2">
          <div className="flex items-center gap-1">
            {toolbarActions.map(({ label: actionLabel, icon: Icon, before, after, placeholder, prefix }) => (
              <button
                key={actionLabel}
                type="button"
                title={actionLabel}
                aria-label={actionLabel}
                onClick={() => prefix ? prefixLines(prefix) : wrapSelection(before, after, placeholder)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
              >
                <Icon size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="flex rounded-lg bg-black/[0.05] p-0.5">
            {[
              { id: "write", label: "Write", icon: PencilLine },
              { id: "preview", label: "Preview", icon: Eye },
            ].map(({ id, label: tabLabel, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-pressed={activeTab === id}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  activeTab === id ? "bg-blue-600 text-white shadow-sm" : "text-white/55 hover:text-white"
                }`}
              >
                <Icon size={13} aria-hidden="true" />
                {tabLabel}
              </button>
            ))}
          </div>
        </div>
        {activeTab === "write" ? (
          <textarea
            ref={textareaRef}
            aria-label={label}
            value={content}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Write your blog post using Markdown…"
            className={`${inputClassName} min-h-[22rem] resize-y rounded-none border-0 font-mono leading-6 focus:ring-0`}
          />
        ) : (
          <div className="admin-markdown-preview min-h-[22rem] space-y-4 overflow-y-auto p-4 text-sm leading-7">
            {content.trim() ? (
              <ReactMarkdown
                components={{
                  h1: ({ children }) => <h1 className="text-3xl font-bold leading-tight">{children}</h1>,
                  h2: ({ children }) => <h2 className="border-b border-white/10 pb-2 text-2xl font-semibold leading-tight">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-xl font-semibold leading-tight">{children}</h3>,
                  p: ({ children }) => <p className="whitespace-pre-wrap opacity-80">{children}</p>,
                  ul: ({ children }) => <ul className="list-disc space-y-1 pl-6">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal space-y-1 pl-6">{children}</ol>,
                  li: ({ children }) => <li className="pl-1">{children}</li>,
                  blockquote: ({ children }) => <blockquote className="border-l-2 border-blue-500 pl-4 opacity-70">{children}</blockquote>,
                  a: ({ children, href }) => <a href={href} className="text-blue-500 underline underline-offset-2">{children}</a>,
                  code: ({ children }) => <code className="rounded bg-black/10 px-1.5 py-0.5 font-mono text-[0.9em]">{children}</code>,
                  pre: ({ children }) => <pre className="overflow-x-auto rounded-xl bg-black/10 p-4">{children}</pre>,
                  hr: () => <hr className="border-white/10" />,
                }}
              >
                {content}
              </ReactMarkdown>
            ) : (
              <p className="text-white/40">Your formatted post preview will appear here.</p>
            )}
          </div>
        )}
      </div>
      <p className="text-xs text-white/40">Markdown is saved as text. Use the toolbar or type Markdown directly.</p>
    </div>
  );
}
