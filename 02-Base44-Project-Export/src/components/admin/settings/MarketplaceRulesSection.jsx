import React from "react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import SettingsField from "@/components/admin/settings/SettingsField";

function ToggleRow({ id, label, hint, checked, onChange }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-border bg-white px-3.5 py-3">
      <div className="min-w-0">
        <label htmlFor={id} className="block text-[12.5px] font-medium text-navy">
          {label}
        </label>
        <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{hint}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export default function MarketplaceRulesSection({ values, set }) {
  return (
    <div className="space-y-4">
      <ToggleRow
        id="auto-approve"
        label="Auto-approve new listings"
        hint="New business and investment listings publish without a manual review."
        checked={values.auto_approve_listings}
        onChange={(checked) => set("auto_approve_listings", checked)}
      />
      <ToggleRow
        id="require-verification"
        label="Require verification evidence"
        hint="Owners must submit business registration evidence before a listing can be published."
        checked={values.require_verification}
        onChange={(checked) => set("require_verification", checked)}
      />

      <div className="grid gap-5 pt-2 sm:grid-cols-3">
        <SettingsField label="Featured slots" hint="Highlighted listings on Explore." htmlFor="featured-slots">
          <Input
            id="featured-slots"
            type="number"
            min="0"
            value={values.featured_slots}
            onChange={(event) => set("featured_slots", event.target.value)}
            className="text-[13px]"
          />
        </SettingsField>
        <SettingsField label="Max photos per listing" htmlFor="max-photos">
          <Input
            id="max-photos"
            type="number"
            min="1"
            value={values.max_photos}
            onChange={(event) => set("max_photos", event.target.value)}
            className="text-[13px]"
          />
        </SettingsField>
        <SettingsField label="Listing validity (days)" htmlFor="expiry-days">
          <Input
            id="expiry-days"
            type="number"
            min="1"
            value={values.listing_expiry_days}
            onChange={(event) => set("listing_expiry_days", event.target.value)}
            className="text-[13px]"
          />
        </SettingsField>
      </div>
    </div>
  );
}