import React from "react";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import SettingsField from "@/components/admin/settings/SettingsField";

export default function AnnouncementSection({ values, set }) {
  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 rounded-lg border border-border bg-white px-3.5 py-3">
        <div className="min-w-0">
          <label htmlFor="announcement-enabled" className="block text-[12.5px] font-medium text-navy">
            Show a site-wide announcement
          </label>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
            A short notice for all visitors, for example maintenance or a policy update.
          </p>
        </div>
        <Switch
          id="announcement-enabled"
          checked={values.announcement_enabled}
          onCheckedChange={(checked) => set("announcement_enabled", checked)}
        />
      </div>

      <SettingsField label="Announcement text" htmlFor="announcement-text">
        <Textarea
          id="announcement-text"
          value={values.announcement_text}
          onChange={(event) => set("announcement_text", event.target.value)}
          rows={3}
          placeholder="Scheduled maintenance on Sunday from 10pm to midnight."
          className="text-[13px]"
        />
      </SettingsField>

      {values.announcement_enabled && values.announcement_text?.trim() ? (
        <div className="rounded-lg border border-gold-600/30 bg-accent/60 px-3.5 py-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-gold-600">Preview</p>
          <p className="mt-1 break-words text-[12.5px] leading-relaxed text-navy">
            {values.announcement_text}
          </p>
        </div>
      ) : null}
    </div>
  );
}