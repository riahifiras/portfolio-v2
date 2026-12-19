import { LoaderCircle } from "lucide-react";

export default function AdminLoading() {
  return (
    <main
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
      className="site-loading-screen flex min-h-screen items-center justify-center px-5"
    >
      <div className="flex flex-col items-center text-center">
        <div className="site-loading-orbit relative flex h-16 w-16 items-center justify-center rounded-full border">
          <span className="site-loading-ping absolute inset-0 animate-ping rounded-full border" />
          <LoaderCircle size={30} className="site-loading-accent animate-spin" aria-hidden="true" />
        </div>
        <p className="site-loading-accent mt-6 text-xs font-semibold uppercase tracking-[0.2em]">
          Firas Riahi
        </p>
        <p className="site-loading-muted mt-2 text-sm">Loading dashboard…</p>
      </div>
    </main>
  );
}
