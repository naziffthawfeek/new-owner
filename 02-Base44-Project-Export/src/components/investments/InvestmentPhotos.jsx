import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export default function InvestmentPhotos({ photos = [], title }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [startX, setStartX] = useState(null);
  const total = photos.length;

  const show = (next) => setIndex(((next % total) + total) % total);

  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "ArrowRight") show(index + 1);
      if (event.key === "ArrowLeft") show(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, total]);

  if (!total) return null;

  const openAt = (position) => {
    setIndex(position);
    setOpen(true);
  };

  return (
    <>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {photos.map((photo, position) => (
          <button
            key={`${photo}-${position}`}
            type="button"
            onClick={() => openAt(position)}
            aria-label={`View business photograph ${position + 1}`}
            className="group relative overflow-hidden rounded-md border border-border transition hover:border-navy/25"
          >
            <Image
              src={photo}
              alt={`${title} — business photograph ${position + 1}`}
              className="aspect-[4/3] w-full object-cover"
            />
            <span className="absolute bottom-1.5 right-1.5 rounded bg-navy/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
              {position + 1}/{total}
            </span>
          </button>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl gap-3 p-4 pt-10">
          <DialogTitle className="sr-only">{title} business photographs</DialogTitle>
          <div
            className="relative flex items-center justify-center"
            onTouchStart={(event) => setStartX(event.touches[0].clientX)}
            onTouchEnd={(event) => {
              if (startX === null) return;
              const delta = event.changedTouches[0].clientX - startX;
              if (Math.abs(delta) > 40) show(delta < 0 ? index + 1 : index - 1);
              setStartX(null);
            }}
          >
            <Image
              src={photos[index]}
              alt={`${title} — business photograph ${index + 1}`}
              fittingType="fit"
              className="max-h-[75vh] w-full rounded-md bg-sand"
            />
            {total > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => show(index - 1)}
                  aria-label="Previous photograph"
                  className="absolute left-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-navy shadow-sm transition hover:bg-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => show(index + 1)}
                  aria-label="Next photograph"
                  className="absolute right-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-navy shadow-sm transition hover:bg-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            ) : null}
          </div>
          <p className="text-center text-[11px] text-muted-foreground">
            {index + 1} of {total}
            {total > 1 ? " · swipe or use the arrows" : ""}
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}