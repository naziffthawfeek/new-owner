import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import SettingsField from "@/components/admin/settings/SettingsField";

const inputClass = "text-[13px]";

export default function SitePreferencesSection({ values, set }) {
  return (
    <div className="space-y-5">
      <SettingsField label="Site name" hint="Shown in the header, footer and page titles." htmlFor="site-name">
        <Input
          id="site-name"
          value={values.site_name}
          onChange={(event) => set("site_name", event.target.value)}
          className={inputClass}
        />
      </SettingsField>

      <SettingsField label="Tagline" hint="A short line describing the marketplace." htmlFor="site-tagline">
        <Textarea
          id="site-tagline"
          value={values.tagline}
          onChange={(event) => set("tagline", event.target.value)}
          rows={2}
          className={inputClass}
        />
      </SettingsField>

      <div className="grid gap-5 sm:grid-cols-2">
        <SettingsField label="Support email" htmlFor="site-email">
          <Input
            id="site-email"
            type="email"
            value={values.support_email}
            onChange={(event) => set("support_email", event.target.value)}
            placeholder="support@example.com"
            className={inputClass}
          />
        </SettingsField>
        <SettingsField label="Support phone" htmlFor="site-phone">
          <Input
            id="site-phone"
            value={values.support_phone}
            onChange={(event) => set("support_phone", event.target.value)}
            placeholder="+94 11 000 0000"
            className={inputClass}
          />
        </SettingsField>
      </div>
    </div>
  );
}