import React, { useState } from "react";
import { Image } from "@/components/ui/image";
import CategoryIcon from "@/components/common/CategoryIcon";

export default function ListingGallery({ listing }) {
  const photos = listing.photos?.length ? listing.photos : [];
  const [active, setActive] = useState(0);

  if (!photos.length) {
    return (
      <div className="flex aspect-[16/10] w-full items-center justify-center rounded-lg border border-border bg-gradient-to-br from-sand to-sand-dark text-navy/25">
        <div className="flex flex-col items-center gap-2">
          <CategoryIcon category={listing.category} className="h-10 w-10" />
          <p className="text-[11.5px] uppercase tracking-[0.16em]">No photographs provided</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="overflow-hidden rounded-lg border border-border bg-sand">
        <Image
          src={photos[active]}
          alt={`${listing.title} — photograph ${active + 1}`}
          className="aspect-[16/10] w-full object-cover"
        />
      </div>
      {photos.length > 1 ? (
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
          {photos.map((photo, index) => (
            <button
              key={`${photo}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View photograph ${index + 1}`}
              className={`overflow-hidden rounded-md border transition ${
                active === index ? "border-gold-600 ring-1 ring-gold-600" : "border-border hover:border-navy/25"
              }`}
            >
              <Image src={photo} alt="" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}