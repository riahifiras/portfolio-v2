import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Images, LoaderCircle, X } from "lucide-react";
import { socialIconByName } from "./editor-utils";

export default function MediaField({ value, onChange, inputClassName, allowIconName = false, fullWidthMobile = false }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [previewFailed, setPreviewFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [assets, setAssets] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [libraryError, setLibraryError] = useState("");
  const hasImageSource = typeof value === "string" &&
    (value.startsWith("/") || /^https?:\/\//i.test(value));
  const Icon = typeof value === "string" ? socialIconByName[value.toLowerCase()] : null;
  const hasPreview = hasImageSource || Boolean(Icon);

  useEffect(() => {
    if (!isLibraryOpen) return undefined;
    function closeOnEscape(event) {
      if (event.key === "Escape") setIsLibraryOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isLibraryOpen]);

  async function loadLibrary(cursor = null) {
    setLoadingLibrary(true);
    setLibraryError("");
    try {
      const query = new URLSearchParams({ limit: "24" });
      if (cursor) query.set("cursor", cursor);
      const response = await fetch(`/api/admin/media?${query}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load the media library.");
      setAssets((current) => cursor ? [...current, ...result.assets] : result.assets);
      setNextCursor(result.nextCursor);
    } catch (loadError) {
      setLibraryError(loadError instanceof Error ? loadError.message : "Could not load the media library.");
    } finally {
      setLoadingLibrary(false);
    }
  }

  function openLibrary() {
    setAssets([]);
    setNextCursor(null);
    setIsLibraryOpen(true);
    void loadLibrary();
  }

  async function upload(file) {
    setError("");
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      setError("Choose a JPG, PNG, WebP, or AVIF image.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Images must be 8 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const signatureResponse = await fetch("/api/admin/media/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mimeType: file.type, size: file.size }),
      });
      const signature = await signatureResponse.json();
      if (!signatureResponse.ok) throw new Error(signature.error || "Could not authorize upload.");

      const form = new FormData();
      form.set("file", file);
      form.set("api_key", signature.apiKey);
      form.set("timestamp", String(signature.timestamp));
      form.set("folder", signature.folder);
      form.set("public_id", signature.publicId);
      form.set("allowed_formats", signature.allowedFormats);
      form.set("upload_preset", signature.uploadPreset);
      form.set("signature", signature.signature);

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/image/upload`,
        { method: "POST", body: form },
      );
      const result = await uploadResponse.json();
      if (!uploadResponse.ok || typeof result.secure_url !== "string") {
        throw new Error(result.error?.message || "Could not upload this image.");
      }

      setPreviewFailed(false);
      onChange(result.secure_url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      {hasPreview && (
        <div className={`admin-image-preview relative flex min-w-0 flex-col items-start gap-3 rounded-xl border border-white/10 bg-black/10 p-3 sm:flex-row sm:items-center sm:gap-4 ${fullWidthMobile ? "w-full" : ""}`}>
          {Icon ? (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-blue-700/10 text-blue-500">
              <Icon size={28} aria-hidden="true" />
            </div>
          ) : previewFailed ? (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-black/10 text-xs text-white/50">
              Preview unavailable
            </div>
          ) : (
            <img
              src={value}
              alt="Configured image preview"
              onError={() => setPreviewFailed(true)}
              className={`shrink-0 rounded-lg bg-black/10 object-contain ${fullWidthMobile ? "aspect-square w-full object-cover sm:aspect-auto sm:h-20 sm:w-20" : "h-20 w-20"}`}
            />
          )}
          <button
            type="button"
            onClick={() => {
              setPreviewFailed(false);
              onChange("");
            }}
            aria-label="Remove selected image"
            className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white/80 transition hover:border-red-400/50 hover:text-red-300"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      {allowIconName && !hasImageSource && (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Icon name"
          className={inputClassName}
        />
      )}
      <div
        className={`admin-dropzone rounded-2xl border border-dashed p-4 text-center transition sm:p-5 ${
          isDragging ? "border-blue-500 bg-blue-500/10" : "border-white/20"
        } ${uploading ? "pointer-events-none opacity-60" : ""}`}
        onDragEnter={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          const file = event.dataTransfer.files?.[0];
          if (file) void upload(file);
        }}
      >
        <p className="text-sm font-medium">{uploading ? "Uploading image…" : "Drop an image here"}</p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-blue-700 px-4 py-2 text-xs font-medium text-blue-700 transition hover:bg-blue-700/10">
            {uploading ? "Uploading…" : "Upload image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={uploading}
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file);
                event.target.value = "";
              }}
            />
          </label>
          <button
            type="button"
            onClick={openLibrary}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-white/70 transition hover:border-blue-500/40 hover:bg-blue-500/5 hover:text-blue-300"
          >
            <Images size={15} aria-hidden="true" />
            Choose from library
          </button>
        </div>
      </div>
      {error && <span role="alert" className="block text-xs text-red-300">{error}</span>}
      {isLibraryOpen && typeof document !== "undefined" && createPortal(
        <div className="admin-shell min-h-screen" data-admin-theme={document.querySelector(".admin-shell")?.getAttribute("data-admin-theme") || "dark"}>
          <div
            className="admin-modal-backdrop fixed inset-0 z-[160] flex items-center justify-center bg-black/70 p-2 backdrop-blur-sm sm:p-4"
            onMouseDown={(event) => event.target === event.currentTarget && setIsLibraryOpen(false)}
          >
            <section role="dialog" aria-modal="true" aria-labelledby="media-library-title" className="admin-modal-surface admin-panel flex max-h-[calc(100dvh-1rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 shadow-2xl sm:max-h-[90vh] sm:rounded-3xl">
              <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6 sm:py-4">
                <div>
                  <h2 id="media-library-title" className="text-base font-semibold sm:text-lg">Media library</h2>
                </div>
                <button type="button" onClick={() => setIsLibraryOpen(false)} aria-label="Close media library" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:border-white/30 hover:text-white">
                  <X size={18} aria-hidden="true" />
                </button>
              </header>
              <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5">
                {libraryError && (
                  <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                    <span>{libraryError}</span>
                    <button type="button" onClick={() => void loadLibrary()} className="min-h-10 rounded-lg border border-red-300/20 px-3 text-xs font-semibold">Try again</button>
                  </div>
                )}
                {assets.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                    {assets.map((asset) => {
                      const selected = asset.secureUrl === value;
                      return (
                        <button
                          key={asset.publicId}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setPreviewFailed(false);
                            onChange(asset.secureUrl);
                            setIsLibraryOpen(false);
                          }}
                          className={`group overflow-hidden rounded-xl border text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                            selected ? "border-blue-400 ring-2 ring-blue-400/30" : "border-white/10 hover:border-blue-400/40"
                          }`}
                        >
                          <span className="relative block aspect-square bg-black/15">
                            <img src={asset.secureUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                            {selected && <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white"><Check size={15} aria-hidden="true" /></span>}
                          </span>
                          <span className="block truncate px-2.5 py-2 text-[11px] text-white/60 sm:px-3 sm:text-xs" title={asset.publicId}>{asset.publicId}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : !loadingLibrary && !libraryError ? (
                  <div className="flex min-h-48 flex-col items-center justify-center text-center">
                    <Images size={28} className="text-white/30" aria-hidden="true" />
                    <p className="mt-3 text-sm font-medium text-white/70">Your library is empty</p>
                  </div>
                ) : null}
                {loadingLibrary && (
                  <div className="flex items-center justify-center gap-2 py-8 text-sm text-white/55">
                    <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
                    Loading media…
                  </div>
                )}
                {!loadingLibrary && nextCursor && (
                  <div className="flex justify-center pt-5">
                    <button type="button" onClick={() => void loadLibrary(nextCursor)} className="min-h-11 rounded-full border border-white/15 px-5 text-sm font-medium text-white/70 transition hover:border-blue-400/40 hover:text-white">
                      Load more
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
