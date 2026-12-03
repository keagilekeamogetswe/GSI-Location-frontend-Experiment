"use client";

import { useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Bricolage_Grotesque } from "next/font/google";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
});

const MAX_PHOTO_BYTES = 15 * 1024 * 1024;
const AVATAR_PX = 256;

async function cropImageToDataURI(source: string, area: Area): Promise<string> {
  const response = await fetch(source);
  const bmp = await createImageBitmap(await response.blob());
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = AVATAR_PX;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  ctx.drawImage(
    bmp,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    AVATAR_PX,
    AVATAR_PX,
  );
  bmp.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

interface ProfilePhotoProcessorProps {
  value: string | null;
  onChange: (value: string) => void;
  onError?: (message: string) => void;
  mode?: "setup" | "edit";
}

export default function ProfilePhotoProcessor({
  value,
  onChange,
  onError,
  mode = "setup",
}: ProfilePhotoProcessorProps) {
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<Area | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    return () => {
      if (cropSource) URL.revokeObjectURL(cropSource);
    };
  }, [cropSource]);

  function closeCrop() {
    if (cropSource) URL.revokeObjectURL(cropSource);
    setCropSource(null);
  }

  function acceptFile(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onError?.("Choose an image file (JPG, PNG or WebP).");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      onError?.("Choose a photo under 15 MB.");
      return;
    }

    setCropSource(URL.createObjectURL(file));
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedArea(null);
  }

  async function applyCrop() {
    if (!cropSource || !croppedArea) return;
    setProcessing(true);
    try {
      onChange(await cropImageToDataURI(cropSource, croppedArea));
      closeCrop();
    } catch {
      onError?.("We couldn’t process that photo. Try a different one.");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <>
      <div className="text-center">
        <div className="relative mx-auto h-[clamp(6rem,14dvh,8.5rem)] w-[clamp(6rem,14dvh,8.5rem)]">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[conic-gradient(from_200deg,#12304a,#2f8f9d,#f2c230,#12304a)]"
          />
          <label
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              acceptFile(event.dataTransfer.files?.[0]);
            }}
            className="absolute inset-1 cursor-pointer rounded-full bg-white p-1 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-[#12304a]"
          >
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => acceptFile(event.target.files?.[0])}
            />
            <span className="grid h-full w-full place-items-center overflow-hidden rounded-full text-[#12304a]/70">
              {value ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={value}
                  alt="Your profile photo"
                  className="block h-full w-full object-cover"
                />
              ) : (
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                  <circle cx="12" cy="13" r="3.5" />
                </svg>
              )}
            </span>
          </label>
        </div>

        <label className="mt-3 inline-block cursor-pointer text-sm font-semibold hover:underline">
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => acceptFile(event.target.files?.[0])}
          />
          {value ? "Change photo" : "Add profile photo"}
        </label>
      </div>

      {cropSource && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Crop profile photo"
          className={
            mode === "edit"
              ? "fixed inset-0 z-50 h-[100dvh] w-screen bg-white"
              : "fixed inset-0 z-50 flex items-end justify-center bg-[#12304a]/70 p-0 sm:items-center sm:p-6"
          }
        >
          <div
            className={
              mode === "edit"
                ? "flex h-full w-full flex-col"
                : "w-full max-w-[430px] overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl"
            }
          >
            <div className="flex items-center justify-between px-5 py-4 text-center">
              {mode === "edit" && (
                <button
                  type="button"
                  onClick={closeCrop}
                  className="h-11 min-w-16 text-left text-sm font-semibold"
                >
                  Cancel
                </button>
              )}
              <div className="min-w-0 flex-1">
                <h2 className={`${display.className} text-xl font-bold`}>
                  Crop profile photo
                </h2>
                <p className="mt-1 text-sm text-[#12304a]/65">
                  Drag and zoom to frame a square image.
                </p>
              </div>
              {mode === "edit" && <div className="min-w-16" />}
            </div>

            <div
              className={
                mode === "edit"
                  ? "relative min-h-0 flex-1 bg-[#e9edf1]"
                  : "relative h-[min(58dvh,430px)] bg-[#e9edf1]"
              }
            >
              <Cropper
                image={cropSource}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, area) => setCroppedArea(area)}
                showGrid
              />
            </div>

            <div className="grid gap-4 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
              <label className="grid grid-cols-[auto_1fr] items-center gap-3 text-sm font-semibold">
                Zoom
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.01}
                  value={zoom}
                  onChange={(event) => setZoom(Number(event.target.value))}
                  className="w-full accent-[#12304a]"
                />
              </label>
              <div
                className={
                  mode === "edit"
                    ? "grid grid-cols-1"
                    : "grid grid-cols-2 gap-2"
                }
              >
                {mode !== "edit" && (
                  <button
                    type="button"
                    onClick={closeCrop}
                    className="h-[52px] rounded-full border border-[#dbe0e5] font-semibold text-[#12304a]"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="button"
                  disabled={!croppedArea || processing}
                  onClick={applyCrop}
                  className="h-[52px] rounded-full bg-[#12304a] font-semibold text-white disabled:opacity-60"
                >
                  {processing ? "Processing…" : "Use photo"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
