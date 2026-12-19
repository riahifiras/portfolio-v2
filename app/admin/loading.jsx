import { LoaderCircle } from "lucide-react";

export default function AdminLoading() {
  return (
    <main
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
      className="flex min-h-screen items-center justify-center bg-[#cbd4d4] px-5 text-black"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-blue-700/20 bg-blue-700/10">
          <span className="absolute inset-0 animate-ping rounded-full border border-blue-700/20" />
          <LoaderCircle size={30} className="animate-spin text-blue-700" aria-hidden="true" />
        </div>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">
          Firas Riahi
        </p>
        <p className="mt-2 text-sm text-black/55">Loading dashboard…</p>
      </div>
    </main>
  );
}
