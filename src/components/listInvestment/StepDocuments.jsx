import React, { useRef, useState } from "react";
import { FileText, Loader2, Lock, Trash2, Upload } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { DOCUMENT_TYPES, documentTypeLabel } from "@/lib/investments";
import { Button } from "@/components/ui/button";

const selectClass =
  "w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none";

export default function StepDocuments({ form, setField }) {
  const inputRef = useRef(null);
  const [docType, setDocType] = useState("registration");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const documents = form.documents || [];

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const result = await base44.integrations.Core.UploadPrivateFile({ file });
      if (result?.file_uri) {
        setField("documents", [
          ...documents,
          { name: file.name, file_uri: result.file_uri, doc_type: docType },
        ]);
      }
    } catch (err) {
      console.error(err);
      setError("The document could not be uploaded. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const remove = async (doc) => {
    if (doc.id) {
      try {
        await base44.entities.InvestmentDocument.delete(doc.id);
      } catch (err) {
        console.error(err);
      }
    }
    setField(
      "documents",
      documents.filter((item) => item !== doc)
    );
  };

  return (
    <div className="space-y-5">
      <div className="rounded-md border border-emerald-200 bg-emerald-50/60 p-4">
        <p className="flex items-center gap-2 text-[12.5px] font-medium text-emerald-900">
          <Lock className="h-4 w-4" /> Supporting documents are stored privately
        </p>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-emerald-900/80">
          Registration records, financial statements and performance reports are never published on the
          listing. Only you and marketplace administrators can open them.
        </p>
      </div>

      <div>
        <p className="text-[12.5px] font-medium text-navy">Document type</p>
        <select
          value={docType}
          onChange={(event) => setDocType(event.target.value)}
          className={`mt-2 ${selectClass}`}
        >
          {DOCUMENT_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-navy/25 bg-sand/40 px-4 py-8 text-navy/60 transition hover:border-navy/45 hover:bg-sand"
      >
        {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" strokeWidth={1.5} />}
        <span className="text-[12px] font-medium">
          {uploading ? "Uploading document" : "Choose a file to upload"}
        </span>
        <span className="text-[11px]">PDF, images or documents · stored privately</span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.csv,.txt"
        onChange={handleFile}
        className="hidden"
        aria-label="Upload a supporting document"
      />

      {error ? <p className="text-[11.5px] text-rose-700">{error}</p> : null}

      {documents.length ? (
        <ul className="space-y-2">
          {documents.map((doc) => (
            <li
              key={doc.file_uri}
              className="flex items-center justify-between gap-3 rounded-md border border-border bg-card px-3.5 py-3"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <FileText className="h-4 w-4 shrink-0 text-navy/40" strokeWidth={1.6} />
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-medium text-navy">{doc.name}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {documentTypeLabel(doc.doc_type) || "Document"}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="gap-1.5 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                onClick={() => remove(doc)}
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[11.5px] text-muted-foreground">
          No documents added yet. This step is optional, but investors are more likely to respond when
          registration and financial documents are available on request.
        </p>
      )}
    </div>
  );
}