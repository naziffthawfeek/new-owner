import React, { useState } from "react";
import { Loader2, Upload, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function VerificationDialog({ listing, open, onOpenChange, onSubmitted }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [registration, setRegistration] = useState(listing?.registration_number || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [notes, setNotes] = useState("");
  const [fileUri, setFileUri] = useState("");
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const result = await base44.integrations.Core.UploadPrivateFile({ file });
      if (result?.file_uri) {
        setFileUri(result.file_uri);
        setFileName(file.name);
      }
    } catch (err) {
      console.error(err);
      setError("The document could not be uploaded. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!registration.trim()) {
      setError("Add the business registration number so we can review the documents.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await base44.entities.VerificationRequest.create({
        listing_id: listing.id,
        listing_title: listing.title,
        user_id: user.id,
        business_name: listing.is_confidential ? listing.title : listing.business_name,
        registration_number: registration.trim(),
        contact_phone: phone.trim(),
        evidence_file_uri: fileUri,
        notes: notes.trim(),
        status: "pending",
      });
      await base44.entities.BusinessListing.update(listing.id, { verification_status: "pending" });
      toast({
        title: "Verification requested",
        description: "Our team will review the documents you submitted.",
      });
      onOpenChange(false);
      onSubmitted?.();
    } catch (err) {
      console.error(err);
      setError("Your request could not be submitted. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-navy">Request seller verification</DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed">
            Submit business registration details for review. If approved, the listing carries a
            &ldquo;verification reviewed&rdquo; label — a document review, not an audit of the business.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="mt-2 space-y-4">
          <div>
            <Label htmlFor="verification-registration" className="text-[12.5px]">
              Business registration number <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="verification-registration"
              value={registration}
              onChange={(event) => setRegistration(event.target.value)}
              placeholder="e.g. PV 00123456"
              className="mt-1.5 text-[13px]"
              maxLength={60}
            />
          </div>
          <div>
            <Label htmlFor="verification-phone" className="text-[12.5px]">
              Contact phone (not public)
            </Label>
            <Input
              id="verification-phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+94 7X XXX XXXX"
              className="mt-1.5 text-[13px]"
              maxLength={30}
            />
          </div>
          <div>
            <Label className="text-[12.5px]">Supporting document (optional)</Label>
            <div className="mt-1.5 flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="gap-2 text-[12.5px]"
                disabled={uploading}
                onClick={() => document.getElementById("verification-file")?.click()}
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {fileName ? "Replace file" : "Upload document"}
              </Button>
              {fileName ? (
                <span className="truncate text-[11.5px] text-navy/70">{fileName}</span>
              ) : (
                <span className="text-[11.5px] text-muted-foreground">PDF or image</span>
              )}
            </div>
            <input
              id="verification-file"
              type="file"
              accept="application/pdf,image/*"
              onChange={upload}
              className="hidden"
            />
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3 w-3" /> Documents are stored privately and visible only to you and
              moderators.
            </p>
          </div>
          <div>
            <Label htmlFor="verification-notes" className="text-[12.5px]">
              Anything we should know? (optional)
            </Label>
            <Textarea
              id="verification-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              maxLength={800}
              className="mt-1.5 resize-none text-[13px]"
            />
          </div>
          {error ? <p className="text-[11.5px] text-rose-700">{error}</p> : null}

          <DialogFooter className="gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || uploading}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Submit for review
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}