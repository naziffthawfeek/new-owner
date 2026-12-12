import React from "react";
import { Pencil, ShieldAlert } from "lucide-react";
import { formatLKR } from "@/lib/marketplace";
import {
  INVESTMENT_RISK_DISCLOSURE,
  purposeLabel,
  structureLabel,
  structureSummary,
} from "@/lib/investments";

/**
 * @param {{label: React.ReactNode, value?: React.ReactNode, onEdit?: () => void}} props
 */
function Row({ label, value, onEdit }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border/70 py-2.5 last:border-0">
      <div className="min-w-0">
        <p className="text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
        <p className="mt-0.5 break-words text-[13px] text-navy">{value || "Not provided"}</p>
      </div>
      {onEdit ? (
        <button
          type="button"
          onClick={onEdit}
          className="mt-1 shrink-0 text-navy/40 transition hover:text-navy"
          aria-label={`Edit ${label}`}
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}

export default function StepReview({ form, goToStep }) {
  const money = (value) => (value ? formatLKR(Number(value)) : "");

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-card px-4">
        <Row label="Opportunity title" value={form.title} onEdit={() => goToStep(0)} />
        <Row label="Business" value={form.is_confidential ? "Name kept confidential" : form.business_name} />
        <Row label="Industry" value={form.category} onEdit={() => goToStep(0)} />
        <Row label="Location" value={form.district ? `${form.district} District` : ""} />
        <Row
          label="Funding required"
          value={money(form.investment_required)}
          onEdit={() => goToStep(1)}
        />
        <Row
          label="Minimum investment"
          value={money(form.min_investment)}
          onEdit={() => goToStep(1)}
        />
        <Row label="Maximum per investor" value={form.max_investment ? money(form.max_investment) : "No cap"} />
        <Row label="Funding purpose" value={purposeLabel(form.funding_purpose)} />
        <Row label="Investment structure" value={structureLabel(form.structure)} onEdit={() => goToStep(2)} />
        <Row label="Proposed terms" value={structureSummary(form)} />
        <Row
          label="Supporting documents"
          value={
            form.documents?.length
              ? `${form.documents.length} document${form.documents.length === 1 ? "" : "s"} stored privately`
              : "None added"
          }
          onEdit={() => goToStep(3)}
        />
        <Row
          label="Photographs"
          value={`${form.photos?.length || 0} image${form.photos?.length === 1 ? "" : "s"}`}
        />
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
        <p className="flex items-center gap-2 text-[12.5px] font-medium text-amber-900">
          <ShieldAlert className="h-4 w-4" /> What investors will see
        </p>
        <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-amber-900/85">
          {INVESTMENT_RISK_DISCLOSURE.slice(0, 3).map((line) => (
            <li key={line} className="flex gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-600" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}