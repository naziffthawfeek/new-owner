import React, { useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function ImageUploader({ value = [], onChange, max = 6, hint }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setError("");
    setUploading(true);
    try {
      const remaining = Math.max(0, max - value.length);
      const uploaded = [];
      for (const file of files.slice(0, remaining)) {
        const result = await base44.integrations.Core.UploadPublicFile({ file });
        if (result?.file_url) uploaded.push(result.file_url);
      }
      onChange([...value, ...uploaded]);
    } catch (err) {
      console.error(err);
      setError("One or more images could not be uploaded. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((photo, index) => (
          <div key={photo} className="group relative overflow-hidden rounded-md border border-border bg-sand">
            <Image src={photo} alt={`Image ${index + 1}`} className="aspect-[4/3] w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((item) => item !== photo))}
              aria-label="Remove image"
              className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-navy shadow-sm transition hover:bg-rose-600 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        {value.length < max ? (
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
            <span className="text-[11px] font-medium">{uploading ? "Uploading" : "Add image"}</span>
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={max > 1}
        onChange={handleFiles}
        className="hidden"
        aria-label="Upload images"
      />

      {hint ? <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">{hint}</p> : null}
      {error ? <p className="mt-1.5 text-[11.5px] text-rose-700">{error}</p> : null}
    </div>
  );
}