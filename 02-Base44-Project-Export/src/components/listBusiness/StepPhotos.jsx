import React, { useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

export default function StepPhotos({ form, setField, errors }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setUploadError("");
    setUploading(true);
    try {
      const remaining = Math.max(0, 8 - form.photos.length);
      const selected = files.slice(0, remaining);
      const uploaded = [];
      for (const file of selected) {
        const result = await base44.integrations.Core.UploadPublicFile({ file });
        if (result?.file_url) uploaded.push(result.file_url);
      }
      setField("photos", [...form.photos, ...uploaded]);
    } catch (err) {
      console.error(err);
      setUploadError("One or more photographs could not be uploaded. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = (url) => setField("photos", form.photos.filter((photo) => photo !== url));

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-[14px] font-medium text-navy">Business photographs</h3>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
          Add up to eight photographs of the premises, the operation and what is included in the sale.
          Avoid images that identify the business if the listing is confidential. Photographs are stored
          publicly — anyone with the link can open them.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {form.photos.map((photo, index) => (
          <div key={photo} className="group relative overflow-hidden rounded-md border border-border bg-sand">
            <Image src={photo} alt={`Photograph ${index + 1}`} className="aspect-[4/3] w-full object-cover" />
            <button
              type="button"
              onClick={() => remove(photo)}
              aria-label="Remove photograph"
              className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-navy shadow-sm transition hover:bg-rose-600 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        {form.photos.length < 8 ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-navy/25 bg-sand/40 text-navy/60 transition hover:border-navy/45 hover:bg-sand"
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ImagePlus className="h-5 w-5" strokeWidth={1.5} />
            )}
            <span className="text-[11px] font-medium">{uploading ? "Uploading" : "Add photo"}</span>
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFiles}
        className="hidden"
        aria-label="Upload business photographs"
      />

      {uploadError ? <p className="text-[11.5px] text-rose-700">{uploadError}</p> : null}
      {errors.photos ? <p className="text-[11.5px] text-rose-700">{errors.photos}</p> : null}

      <div className="flex items-center justify-between rounded-md border border-border bg-card px-4 py-3">
        <p className="text-[11.5px] text-muted-foreground">
          {form.photos.length} of 8 photographs added
        </p>
        {form.photos.length < 8 ? (
          <Button
            type="button"
            variant="outline"
            className="h-8 text-[12px]"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            Browse files
          </Button>
        ) : null}
      </div>
    </div>
  );
}