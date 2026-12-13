"use client";

import { useState, useCallback, useEffect } from "react";
import { getSessionRole } from "@/lib/auth";
import { staffCrmFetch } from "@/lib/crm-staff-fetch";
import { clientAuthenticatedFetch } from "@/lib/client-authenticated-fetch";
import { motion, AnimatePresence } from "framer-motion";
import { X, ZoomIn, Camera } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import type { AttachedFile } from "@/lib/store";

interface Props {
  files: AttachedFile[];
  orderId?: string;
  includeInternal?: boolean;
  includeOther?: boolean;
  className?: string;
  variant?: "premium" | "form";
}

function fileImageSrc(f: AttachedFile): string | undefined {
  return f.privatePhotoOwner !== undefined ? undefined : f.storageUrl || f.dataUrl;
}

function canDisplay(f: AttachedFile) {
  return f.privatePhotoOwner !== undefined || Boolean(fileImageSrc(f));
}
function PhotoImage({ file, orderId, className }: { file: AttachedFile; orderId?: string; className: string }) {
  const [objectUrl, setObjectUrl] = useState<string>();
  const { locale } = useI18n();
  const privatePhoto = file.privatePhotoOwner !== undefined;
  useEffect(() => {
    if (!privatePhoto || !orderId) return;
    let active = true;
    let url: string | undefined;
    setObjectUrl(undefined);
    const query = new URLSearchParams({ orderId, fileId: file.id });
    const load = getSessionRole() === "client" ? clientAuthenticatedFetch : staffCrmFetch;
    void (async () => {
      const result = await load("/api/crm/work-order-photos?" + query, { cache: "no-store" });
      if (!result?.ok || result.headers.get("content-type") !== "image/jpeg") return;
      const blob = await result.blob();
      if (!active) return;
      url = URL.createObjectURL(blob);
      setObjectUrl(url);
    })().catch(() => {});
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [privatePhoto, orderId, file.id, file.privatePhotoOwner]);
  const src = privatePhoto ? objectUrl : fileImageSrc(file);
  if (!src) return <span className="flex items-center justify-center h-full p-3 text-xs text-bm-muted" role="status">
    {locale === "ru" ? "Приватное фото" : locale === "en" ? "Private photo" : "Prywatne zdjęcie"}
  </span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={file.name} className={className} />;
}

function byCategory(files: AttachedFile[], cats: AttachedFile["category"][]) {
  return files.filter(
    (f) => f.type === "image" && canDisplay(f) && cats.includes(f.category)
  );
}

export function WorkOrderPhotoGallery({
  files,
  orderId,
  includeInternal = false,
  includeOther = false,
  className = "",
  variant = "premium",
}: Props) {
  const { t } = useI18n();
  const p = t.premiumWo;
  const [preview, setPreview] = useState<AttachedFile | null>(null);
  const isForm = variant === "form";

  const before = byCategory(files, ["before"]);
  const after = byCategory(files, ["after"]);
  const other = files.filter(
    (f) =>
      f.type === "image" &&
      canDisplay(f) &&
      f.category !== "before" &&
      f.category !== "after" &&
      (includeInternal || f.category !== "internal")
  );

  const sections = [
    { key: "before", label: p.photosBefore, items: before },
    { key: "after", label: p.photosAfter, items: after },
    ...(isForm && !includeOther ? [] : [{ key: "other", label: p.photosOther, items: other }]),
  ].filter((s) => s.items.length > 0);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  if (sections.length === 0) {
    return (
      <div
        className={
          isForm
            ? `text-center py-6 text-gray-500 text-sm ${className}`
            : `wo-premium-card border-dashed border-bm-border/60 text-center py-10 ${className}`
        }
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
      >
        {!isForm && <Camera className="w-10 h-10 text-bm-muted mx-auto mb-3 opacity-50" />}
        <p>{p.noPhotos}</p>
      </div>
    );
  }

  const titleClass = isForm
    ? "text-[11px] font-bold uppercase tracking-wider text-[#e31e24] mb-4 flex items-center gap-2"
    : "wo-premium-section-title mb-6";
  const sectionLabelClass = isForm
    ? "text-[10px] uppercase tracking-wider text-gray-600 mb-3 font-semibold"
    : "text-[10px] uppercase tracking-widest text-bm-silver mb-3";
  const frameClass = isForm
    ? "relative rounded border border-gray-300 overflow-hidden bg-gray-50 aspect-[4/3]"
    : "wo-premium-photo-frame group text-left";

  return (
    <div className={className}>
      <h3 className={titleClass}>
        {!isForm && <Camera className="w-4 h-4 shrink-0" />}
        {p.photosTitle}
      </h3>
      <div className="space-y-6">
        {sections.map((sec, si) => (
          <motion.div
            key={sec.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: si * 0.08 }}
          >
            <p className={sectionLabelClass}>{sec.label}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {sec.items.map((f, i) => (
                <motion.button
                  key={f.id}
                  type="button"
                  className={frameClass}
                  onClick={() => setPreview(f)}
                  initial={isForm ? false : { opacity: 0, scale: 0.95 }}
                  animate={isForm ? false : { opacity: 1, scale: 1 }}
                  transition={isForm ? undefined : { delay: i * 0.04 }}
                  whileHover={isForm ? undefined : { scale: 1.03 }}
                >
                  <PhotoImage file={f} orderId={orderId} className="w-full h-full object-cover" />
                  {!isForm && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-2">
                      <span className="text-[9px] text-white truncate max-w-[70%]">
                        {f.name}
                      </span>
                      <ZoomIn className="w-4 h-4 text-bm-red shrink-0" />
                    </div>
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {preview && canDisplay(preview) && (
          <motion.div
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/92 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreview(null)}
          >
            <button
              type="button"
              className="absolute top-4 right-4 text-white hover:text-bm-red z-10"
              onClick={() => setPreview(null)}
            >
              <X size={28} />
            </button>
            <motion.div
              className="relative max-w-5xl max-h-[90vh] w-full rounded-2xl overflow-hidden neon-border"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
            >
              <PhotoImage file={preview} orderId={orderId} className="w-full h-auto max-h-[85vh] object-contain bg-bm-black" />
              <p className="absolute bottom-0 left-0 right-0 py-3 px-4 text-center text-xs text-bm-silver bg-gradient-to-t from-black to-transparent">
                {preview.name} · {p.fullscreen}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
