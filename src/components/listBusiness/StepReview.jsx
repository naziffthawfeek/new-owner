import React from "react";
import { Image } from "@/components/ui/image";
import { Checkbox } from "@/components/ui/checkbox";
import {
  formatLKR,
  provinceForDistrict,
  FINANCIAL_DISCLAIMER,
} from "@/lib/marketplace";

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border/70 py-2 last:border-0">
      <span className="text-[12px] text-muted-foreground">{label}</span>
      <span className="max-w-[65%] break-words text-right text-[12.5px] text-navy">{value || "—"}</span>
    </div>
  );
}

function Block({ title, children, onEdit }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-[13px] font-medium text-navy">{title}</h3>
        <button
          type="button"
          onClick={onEdit}
          className="text-[11.5px] font-medium text-gold-600 hover:underline"
        >
          Edit
        </button>
      </div>
      {children}
    </div>
  );
}

export default function StepReview({ form, setField, goToStep }) {
  const period = (label, value) => (value ? `${label}${value ? ` (${value})` : ""}` : "");

  return (
    <div className="space-y-4">
      <Block title="Basics and location" onEdit={() => goToStep(0)}>
        <Row label="Listing title" value={form.title} />
        <Row
          label="Business name"
          value={form.is_confidential ? "Confidential — hidden from public listing" : form.business_name}
        />
        <Row label="Category" value={[form.category, form.subcategory].filter(Boolean).join(" · ")} />
        <Row
          label="Location"
          value={[form.location, form.district, provinceForDistrict(form.district)].filter(Boolean).join(", ")}
        />
      </Block>

      <Block title="Description" onEdit={() => goToStep(1)}>
        <p className="whitespace-pre-line text-[12.5px] leading-relaxed text-navy/75">
          {form.description || "No description added"}
        </p>
        <div className="mt-3">
          <Row label="Years in operation" value={form.years_in_operation ? `${form.years_in_operation} years` : ""} />
          <Row label="Reason for selling" value={form.reason_for_selling} />
        </div>
      </Block>

      <Block title="Price and financials" onEdit={() => goToStep(2)}>
        <Row label="Asking price" value={formatLKR(form.asking_price ? Number(form.asking_price) : null)} />
        <Row label="Negotiable" value={form.price_negotiable ? "Yes" : "No"} />
        {form.financials_disclosed ? (
          <>
            <Row
              label="Annual revenue"
              value={period(
                formatLKR(form.annual_revenue ? Number(form.annual_revenue) : null),
                form.revenue_period
              )}
            />
            <Row
              label="Annual net profit"
              value={period(
                formatLKR(form.annual_net_profit ? Number(form.annual_net_profit) : null),
                form.profit_period
              )}
            />
            <Row
              label="Monthly expenses"
              value={formatLKR(form.monthly_expenses ? Number(form.monthly_expenses) : null)}
            />
          </>
        ) : (
          <Row label="Financial disclosures" value="Not disclosed publicly" />
        )}
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">{FINANCIAL_DISCLAIMER}</p>
      </Block>

      <Block title="Operations and assets" onEdit={() => goToStep(3)}>
        <Row label="Employees" value={form.employees_count} />
        <Row label="Inventory included" value={form.inventory_included ? `Yes${form.inventory_value ? ` — ${formatLKR(Number(form.inventory_value))}` : ""}` : "No"} />
        <Row label="Registration number" value={form.registration_number} />
        <Row label="Website" value={form.website} />
        <div className="mt-2">
          <p className="text-[12px] text-muted-foreground">Assets included</p>
          <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-navy/75">
            {form.assets_included || "None listed"}
          </p>
        </div>
      </Block>

      <Block title={`Photographs (${form.photos.length})`} onEdit={() => goToStep(4)}>
        {form.photos.length ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {form.photos.map((photo) => (
              <Image
                key={photo}
                src={photo}
                alt=""
                className="aspect-[4/3] w-full rounded-md border border-border object-cover"
              />
            ))}
          </div>
        ) : (
          <p className="text-[12.5px] text-muted-foreground">No photographs added yet</p>
        )}
      </Block>

      <div className="rounded-lg border border-border bg-sand/50 p-5">
        <label className="flex cursor-pointer items-start gap-2.5">
          <Checkbox
            checked={form.agreeTerms}
            onCheckedChange={(checked) => setField("agreeTerms", Boolean(checked))}
            className="mt-0.5"
          />
          <span className="text-[12px] leading-relaxed text-navy/80">
            I confirm this information is accurate to the best of my knowledge, that I am authorised to
            offer this business for sale, and I accept the Terms of Service. I understand the listing will
            be reviewed before publication.
          </span>
        </label>
      </div>
    </div>
  );
}