import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FUNDING_PURPOSES } from "@/lib/investments";
import FormField from "@/components/listInvestment/FormField";

const selectClass =
  "w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none";

export default function StepRequirements({ form, setField, errors }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField
          label="Total investment required"
          htmlFor="inv-required"
          required
          error={errors.investment_required}
        >
          <Input
            id="inv-required"
            type="number"
            min="0"
            inputMode="numeric"
            value={form.investment_required}
            onChange={(event) => setField("investment_required", event.target.value)}
            placeholder="LKR"
          />
        </FormField>

        <FormField
          label="Minimum investment"
          htmlFor="inv-min"
          required
          error={errors.min_investment}
        >
          <Input
            id="inv-min"
            type="number"
            min="0"
            inputMode="numeric"
            value={form.min_investment}
            onChange={(event) => setField("min_investment", event.target.value)}
            placeholder="LKR"
          />
        </FormField>

        <FormField label="Maximum per investor" htmlFor="inv-max" error={errors.max_investment}>
          <Input
            id="inv-max"
            type="number"
            min="0"
            inputMode="numeric"
            value={form.max_investment}
            onChange={(event) => setField("max_investment", event.target.value)}
            placeholder="Optional"
          />
        </FormField>
      </div>

      <FormField label="Funding purpose" htmlFor="inv-purpose" required error={errors.funding_purpose}>
        <select
          id="inv-purpose"
          value={form.funding_purpose}
          onChange={(event) => setField("funding_purpose", event.target.value)}
          className={selectClass}
        >
          <option value="">Select a purpose</option>
          {FUNDING_PURPOSES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </FormField>

      <FormField
        label="Why is the funding required?"
        htmlFor="inv-explanation"
        required
        error={errors.funding_explanation}
        hint="Explain the plan and what the money will be used for. Investors read this first."
      >
        <Textarea
          id="inv-explanation"
          value={form.funding_explanation}
          onChange={(event) => setField("funding_explanation", event.target.value)}
          rows={6}
          maxLength={2500}
          className="resize-none"
          placeholder="Describe the plan, the expected use of funds and the timeline."
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Number of investors accepted"
          htmlFor="inv-investors"
          error={errors.investors_accepted}
          hint="Leave empty if there is no limit."
        >
          <Input
            id="inv-investors"
            type="number"
            min="1"
            value={form.investors_accepted}
            onChange={(event) => setField("investors_accepted", event.target.value)}
            placeholder="e.g. 3"
          />
        </FormField>

        <FormField
          label="Preferred funding deadline"
          htmlFor="inv-deadline"
          error={errors.funding_deadline}
        >
          <Input
            id="inv-deadline"
            type="date"
            value={form.funding_deadline}
            onChange={(event) => setField("funding_deadline", event.target.value)}
          />
        </FormField>
      </div>
    </div>
  );
}