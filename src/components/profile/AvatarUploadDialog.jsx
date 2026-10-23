import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { AVATAR_MAX_BYTES, AVATAR_TYPES } from "@/lib/profile";

const VIEW = 260;
const OUTPUT = 512;

const loadImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });

export default function AvatarUploadDialog({ open, onOpenChange, currentUrl, onSaved }) {
  const [source, setSource] = useState(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [reading, setReading] = useState(false);
  const dragRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setSource(null);
    setOffset({ x: 0, y: 0 });
    setZoom(1);
    setError("");
  }, [open]);

  const clampOffset = (next, zoomValue) => {
    if (!source) return next;
    const base = Math.max(VIEW / source.width, VIEW / source.height);
    const scale = base * zoomValue;
    const maxX = Math.max(0, (source.width * scale - VIEW) / 2);
    const maxY = Math.max(0, (source.height * scale - VIEW) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, next.x)),
      y: Math.min(maxY, Math.max(-maxY, next.y)),
    };
  };

  const handleFile = async (file) => {
    if (!file) return;
    setError("");
    if (!AVATAR_TYPES.includes(file.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      setError("That image is larger than 5 MB. Please choose a smaller file.");
      return;
    }

    setReading(true);
    const url = URL.createObjectURL(file);
    try {
      const image = await loadImage(url);
      setSource({ url, width: image.naturalWidth, height: image.naturalHeight });
      setOffset({ x: 0, y: 0 });
      setZoom(1);
    } catch {
      URL.revokeObjectURL(url);
      setError("That image could not be read. Please try another file.");
    } finally {
      setReading(false);
    }
  };

  const geometry = () => {
    if (!source) return null;
    const base = Math.max(VIEW / source.width, VIEW / source.height);
    const scale = base * zoom;
    const width = source.width * scale;
    const height = source.height * scale;
    return {
      width,
      height,
      left: (VIEW - width) / 2 + offset.x,
      top: (VIEW - height) / 2 + offset.y,
    };
  };

  const onPointerDown = (event) => {
    if (!source) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, offset };
  };

  const onPointerMove = (event) => {
    if (!dragRef.current) return;
    const dx = event.clientX - dragRef.current.x;
    const dy = event.clientY - dragRef.current.y;
    setOffset(
      clampOffset(
        { x: dragRef.current.offset.x + dx, y: dragRef.current.offset.y + dy },
        zoom
      )
    );
  };

  const changeZoom = (next) => {
    setZoom(next);
    setOffset((current) => clampOffset(current, next));
  };

  const save = async () => {
    if (!source) return;
    setUploading(true);
    setError("");
    try {
      const image = await loadImage(source.url);
      const frame = geometry();
      const factor = OUTPUT / VIEW;
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT;
      canvas.height = OUTPUT;
      const context = canvas.getContext("2d");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, OUTPUT, OUTPUT);
      context.drawImage(
        image,
        frame.left * factor,
        frame.top * factor,
        frame.width * factor,
        frame.height * factor
      );

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
      if (!blob) throw new Error("Could not prepare the image");
      const file = new File([blob], "profile-photo.jpg", { type: "image/jpeg" });
      const result = await base44.integrations.Core.UploadPublicFile({ file });
      if (!result?.file_url) throw new Error("Upload failed");
      onSaved(result.file_url);
      onOpenChange(false);
    } catch (err) {
      console.error(err);
      setError("We could not upload that photo. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const frame = geometry();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[350px] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-[20px] text-navy">Profile picture</DialogTitle>
          <DialogDescription className="text-[12.5px]">
            Upload a photo, then drag and zoom to position it inside the circle.
          </DialogDescription>
        </DialogHeader>

        {currentUrl && !source ? (
          <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-border bg-sand">
            <img src={currentUrl} alt="" className="h-full w-full object-cover" />
          </div>
        ) : null}

        {source ? (
          <div className="space-y-4">
            <div
              className="relative mx-auto touch-none overflow-hidden rounded-full bg-sand"
              style={{ width: VIEW, height: VIEW }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={() => {
                dragRef.current = null;
              }}
              onPointerCancel={() => {
                dragRef.current = null;
              }}
            >
              <img
                src={source.url}
                alt=""
                draggable={false}
                className="absolute select-none"
                style={{
                  width: frame.width,
                  height: frame.height,
                  left: frame.left,
                  top: frame.top,
                }}
              />
              <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/50" />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] text-muted-foreground">Zoom</span>
              <Slider
                value={[zoom]}
                min={1}
                max={3}
                step={0.01}
                onValueChange={(value) => changeZoom(value[0])}
                aria-label="Zoom"
              />
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex w-full flex-col items-center gap-2 rounded-lg border border-dashed border-navy/25 bg-sand/40 px-4 py-8 text-center transition hover:border-navy/40"
          >
            {reading ? (
              <Loader2 className="h-5 w-5 animate-spin text-navy/60" />
            ) : (
              <ImagePlus className="h-5 w-5 text-navy/60" />
            )}
            <span className="text-[13px] font-medium text-navy">Choose a photo</span>
            <span className="text-[11px] text-muted-foreground">JPG, PNG or WebP · up to 5 MB</span>
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={AVATAR_TYPES.join(",")}
          className="hidden"
          onChange={(event) => {
            handleFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />

        {error ? <p className="text-[11.5px] text-rose-700">{error}</p> : null}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {source ? (
            <Button type="button" onClick={save} disabled={uploading} className="gap-1.5">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              Save photo
            </Button>
          ) : (
            <Button type="button" onClick={() => inputRef.current?.click()} disabled={reading}>
              Select file
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}