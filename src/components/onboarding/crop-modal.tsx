"use client";

import { Image as ImageIcon, Warning } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";

const VIEW = 376; // preview square
const RING = 280; // crop circle diameter
const OUT = 320; // exported avatar size (px)
// 1 = photo covers the preview (Figma's FILL). Going below 1 still covers the ring, since 376 × 0.75 > 280.
const MIN_ZOOM = 0.75;
const MAX_ZOOM = 1.75;

type Props = {
  src: string;
  onCancel: () => void;
  onSave: (dataUrl: string) => void;
};

/**
 * "Crop your photo" modal: drag to reposition, slider to zoom.
 * Switches to the "Upload failed" state if the image can't be decoded or the device is offline.
 */
export function CropModal({ src, onCancel, onSave }: Props) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rawPos, setPos] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const el = new window.Image();
    el.onload = () => !cancelled && (setImg(el), setFailed(false));
    el.onerror = () => !cancelled && setFailed(true);
    el.src = src;
    return () => {
      cancelled = true;
    };
  }, [src, attempt]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  // Image drawn to cover the preview, then zoomed.
  const base = img ? Math.max(VIEW / img.naturalWidth, VIEW / img.naturalHeight) : 1;
  const w = img ? img.naturalWidth * base * zoom : VIEW;
  const h = img ? img.naturalHeight * base * zoom : VIEW;

  // Keep the crop circle fully covered by the image.
  const clamp = useCallback(
    (p: { x: number; y: number }) => {
      const maxX = (w - RING) / 2;
      const maxY = (h - RING) / 2;
      return { x: Math.max(-maxX, Math.min(maxX, p.x)), y: Math.max(-maxY, Math.min(maxY, p.y)) };
    },
    [w, h],
  );

  // Zooming out can leave the stored offset out of range, so clamp it on every render.
  const pos = clamp(rawPos);

  const onPointerDown = (e: PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, ox: pos.x, oy: pos.y };
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!drag.current) return;
    setPos(clamp({ x: drag.current.ox + e.clientX - drag.current.x, y: drag.current.oy + e.clientY - drag.current.y }));
  };

  const save = async () => {
    if (!img) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) return setFailed(true);
    setSaving(true);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = OUT;
    const ctx = canvas.getContext("2d")!;
    const k = OUT / RING;
    // Image top-left relative to the ring's top-left, in preview pixels.
    const left = (VIEW - w) / 2 + pos.x - (VIEW - RING) / 2;
    const top = (VIEW - h) / 2 + pos.y - (VIEW - RING) / 2;
    ctx.drawImage(img, left * k, top * k, w * k, h * k);
    await new Promise((r) => setTimeout(r, 500)); // simulated upload
    if (!navigator.onLine) {
      setSaving(false);
      return setFailed(true);
    }
    onSave(canvas.toDataURL("image/jpeg", 0.9));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 animate-fade-in bg-white/[0.17]" onClick={onCancel} aria-hidden />
      <div
        className="relative flex min-h-full items-start justify-center px-4 pb-10"
        style={{ paddingTop: "max(24px, calc((100dvh - 960px) / 2 + 160px))" }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="crop-title"
          className="flex w-full max-w-[440px] animate-pop-in flex-col items-center gap-5 rounded-[20px] bg-white p-6 font-inter shadow-[0_12px_40px_rgb(0_0_0/0.25)] sm:p-8"
        >
          <h2 id="crop-title" className="text-[22px] leading-[27px] font-bold text-heading">
            {failed ? "Upload failed" : "Crop your photo"}
          </h2>
          <p className="max-w-[376px] text-center text-[13px] leading-4 text-body">
            {failed ? "Check your connection and try again." : "For best results, use a PNG or JPG image at least 300 × 300px."}
          </p>

          {failed ? (
            <div className="flex aspect-square w-full max-w-[376px] flex-col items-center justify-center gap-3.5 rounded-xl bg-chip">
              <span className="grid size-14 place-items-center rounded-full bg-white">
                <Warning size={28} className="text-heading" />
              </span>
              <span className="text-sm leading-[17px] font-medium text-heading">Upload failed</span>
            </div>
          ) : (
            <>
              <div
                className="relative aspect-square w-full max-w-[376px] cursor-grab touch-none overflow-hidden rounded-xl bg-chip select-none active:cursor-grabbing"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
              >
                {img ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local object URL, not optimisable
                  <img
                    src={src}
                    alt=""
                    draggable={false}
                    className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
                    style={{ width: w, height: h, transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }}
                  />
                ) : null}
                {/* Figma's ring shadow (spread 2000) dims the whole preview, inside the ring included. */}
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-black/30" />
                <div
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-1/2 size-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white"
                />
              </div>
              <div className="flex w-full max-w-[376px] items-center gap-3.5">
                <ImageIcon size={16} className="shrink-0 text-heading" />
                <input
                  type="range"
                  aria-label="Zoom"
                  min={MIN_ZOOM}
                  max={MAX_ZOOM}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="zoom-slider h-[18px] w-full cursor-pointer"
                />
                <ImageIcon size={20} className="shrink-0 text-heading" />
              </div>
            </>
          )}

          <div className="flex w-full max-w-[376px] items-center gap-3">
            <button type="button" onClick={onCancel} className="h-[45px] flex-[158] text-sm leading-[17px] font-medium text-body hover:text-ink">
              Cancel
            </button>
            <Button
              className="flex-[206] font-inter font-medium!"
              loading={saving}
              onClick={() => {
                if (failed) {
                  setFailed(false);
                  setAttempt((a) => a + 1);
                } else save();
              }}
            >
              {failed ? "Try Again" : "Save Photo"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
