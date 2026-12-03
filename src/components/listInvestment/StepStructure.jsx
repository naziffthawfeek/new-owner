import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { INVESTMENT_STRUCTURES } from "@/lib/investments";
import FormField, { ErrorText } from "@/components/listInvestment/FormField";

const textareaClass = "resize-none";

export default function StepStructure({ form, setField, errors }) {
  const structure = form.structure;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[12.5px] font-medium text-navy">
          Investment arrangement <span className="text-rose-600">*</span>
        </p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
          Choose how an investor would participate. You only need to complete the fields that apply.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {INVESTMENT_STRUCTURES.map((item) => {
            const active = structure === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setField("structure", item.value)}
                className={`rounded-lg border p-3.5 text-left transition ${
                  active
                    ? "border-navy bg-navy text-sand"
                    : "border-border bg-white text-navy hover:border-navy/30"
                }`}
              >
                <span className="block text-[12.5px] font-medium">{item.label}</span>
                <span
                  className={`mt-1 block text-[11px] leading-relaxed ${
                    active ? "text-sand/75" : "text-muted-foreground"
                  }`}
                >
                  {item.blurb}
                </span>
              </button>
            );
          })}
        </div>
        <ErrorText>{errors.structure}</ErrorText>
      </div>

      {structure === "profit_sharing" ? (
        <div className="space-y-5 rounded-lg border border-border bg-sand/30 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Proposed investor profit share (%)"
              htmlFor="inv-profit-pct"
              required
              error={errors.profit_share_percentage}
            >
              <Input
                id="inv-profit-pct"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={form.profit_share_percentage}
                onChange={(event) => setField("profit_share_percentage", event.target.value)}
                placeholder="e.g. 20"
              />
            </FormField>
            <FormField
              label="Profit distribution frequency"
              htmlFor="inv-profit-frequency"
              required
              error={errors.profit_distribution_frequency}
            >
              <Input
                id="inv-profit-frequency"
                value={form.profit_distribution_frequency}
                onChange={(event) => setField("profit_distribution_frequency", event.target.value)}
                placeholder="e.g. Quarterly"
                maxLength={80}
              />
            </FormField>
          </div>

          <FormField
            label="How profit is calculated"
            htmlFor="inv-profit-method"
            required
            error={errors.profit_calculation_method}
            hint="Describe which costs are deducted before the profit share is calculated."
          >
            <Textarea
              id="inv-profit-method"
              value={form.profit_calculation_method}
              onChange={(event) => setField("profit_calculation_method", event.target.value)}
              rows={3}
              maxLength={1200}
              className={textareaClass}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Investment duration"
              htmlFor="inv-duration"
              required
              error={errors.investment_duration}
            >
              <Input
                id="inv-duration"
                value={form.investment_duration}
                onChange={(event) => setField("investment_duration", event.target.value)}
                placeholder="e.g. 24 months"
                maxLength={80}
              />
            </FormField>
            <FormField label="Additional conditions (optional)" htmlFor="inv-profit-conditions">
              <Input
                id="inv-profit-conditions"
                value={form.profit_conditions}
                onChange={(event) => setField("profit_conditions", event.target.value)}
                placeholder="e.g. Minimum 12 month commitment"
                maxLength={160}
              />
            </FormField>
          </div>

          <FormField
            label="Loss sharing arrangement"
            htmlFor="inv-loss"
            required
            error={errors.loss_sharing}
            hint="Explain what happens if the business makes a loss."
          >
            <Textarea
              id="inv-loss"
              value={form.loss_sharing}
              onChange={(event) => setField("loss_sharing", event.target.value)}
              rows={3}
              maxLength={1200}
              className={textareaClass}
            />
          </FormField>
        </div>
      ) : null}

      {structure === "equity" ? (
        <div className="space-y-5 rounded-lg border border-border bg-sand/30 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Ownership offered (%)"
              htmlFor="inv-ownership"
              required
              error={errors.ownership_percentage}
            >
              <Input
                id="inv-ownership"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={form.ownership_percentage}
                onChange={(event) => setField("ownership_percentage", event.target.value)}
                placeholder="e.g. 15"
              />
            </FormField>
            <FormField label="Proposed company valuation" htmlFor="inv-valuation">
              <Input
                id="inv-valuation"
                type="number"
                min="0"
                value={form.company_valuation}
                onChange={(event) => setField("company_valuation", event.target.value)}
                placeholder="LKR (optional)"
              />
            </FormField>
          </div>

          <FormField
            label="Shareholding structure after investment"
            htmlFor="inv-shareholding"
            required
            error={errors.shareholding_structure}
          >
            <Textarea
              id="inv-shareholding"
              value={form.shareholding_structure}
              onChange={(event) => setField("shareholding_structure", event.target.value)}
              rows={3}
              maxLength={1200}
              className={textareaClass}
              placeholder="Who holds what share, and how decisions are made."
            />
          </FormField>

          <FormField label="Dividend policy (optional)" htmlFor="inv-dividend">
            <Textarea
              id="inv-dividend"
              value={form.dividend_policy}
              onChange={(event) => setField("dividend_policy", event.target.value)}
              rows={2}
              maxLength={800}
              className={textareaClass}
            />
          </FormField>

          <FormField
            label="Exit conditions"
            htmlFor="inv-exit"
            required
            error={errors.exit_conditions}
            hint="How and when an investor could sell or exit the holding."
          >
            <Textarea
              id="inv-exit"
              value={form.exit_conditions}
              onChange={(event) => setField("exit_conditions", event.target.value)}
              rows={3}
              maxLength={1200}
              className={textareaClass}
            />
          </FormField>
        </div>
      ) : null}

      {structure === "project" ? (
        <div className="space-y-5 rounded-lg border border-border bg-sand/30 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Project budget" htmlFor="inv-project-budget" required error={errors.project_budget}>
              <Input
                id="inv-project-budget"
                type="number"
                min="0"
                value={form.project_budget}
                onChange={(event) => setField("project_budget", event.target.value)}
                placeholder="LKR"
              />
            </FormField>
            <FormField
              label="Investor contribution"
              htmlFor="inv-project-contribution"
              required
              error={errors.project_investor_contribution}
            >
              <Input
                id="inv-project-contribution"
                type="number"
                min="0"
                value={form.project_investor_contribution}
                onChange={(event) => setField("project_investor_contribution", event.target.value)}
                placeholder="LKR"
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Proposed project profit share (%)"
              htmlFor="inv-project-profit"
              required
              error={errors.project_profit_percentage}
            >
              <Input
                id="inv-project-profit"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={form.project_profit_percentage}
                onChange={(event) => setField("project_profit_percentage", event.target.value)}
                placeholder="e.g. 25"
              />
            </FormField>
            <FormField
              label="Project duration"
              htmlFor="inv-project-duration"
              required
              error={errors.project_duration}
            >
              <Input
                id="inv-project-duration"
                value={form.project_duration}
                onChange={(event) => setField("project_duration", event.target.value)}
                placeholder="e.g. 9 months"
                maxLength={80}
              />
            </FormField>
          </div>

          <FormField
            label="How project profit is calculated"
            htmlFor="inv-project-method"
            required
            error={errors.project_profit_method}
          >
            <Textarea
              id="inv-project-method"
              value={form.project_profit_method}
              onChange={(event) => setField("project_profit_method", event.target.value)}
              rows={3}
              maxLength={1200}
              className={textareaClass}
            />
          </FormField>

          <FormField label="Risk and loss arrangement (optional)" htmlFor="inv-project-risk">
            <Textarea
              id="inv-project-risk"
              value={form.project_risk_arrangement}
              onChange={(event) => setField("project_risk_arrangement", event.target.value)}
              rows={3}
              maxLength={1200}
              className={textareaClass}
            />
          </FormField>
        </div>
      ) : null}

      {structure === "financing" ? (
        <div className="space-y-5 rounded-lg border border-border bg-sand/30 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Repayment period"
              htmlFor="inv-repayment-period"
              required
              error={errors.repayment_period}
            >
              <Input
                id="inv-repayment-period"
                value={form.repayment_period}
                onChange={(event) => setField("repayment_period", event.target.value)}
                placeholder="e.g. 36 months"
                maxLength={80}
              />
            </FormField>
            <FormField label="Security or collateral (optional)" htmlFor="inv-collateral">
              <Input
                id="inv-collateral"
                value={form.collateral_details}
                onChange={(event) => setField("collateral_details", event.target.value)}
                placeholder="e.g. Equipment pledge"
                maxLength={160}
              />
            </FormField>
          </div>

          <FormField
            label="Repayment schedule"
            htmlFor="inv-repayment-schedule"
            required
            error={errors.repayment_schedule}
          >
            <Textarea
              id="inv-repayment-schedule"
              value={form.repayment_schedule}
              onChange={(event) => setField("repayment_schedule", event.target.value)}
              rows={3}
              maxLength={1200}
              className={textareaClass}
              placeholder="e.g. Equal monthly instalments of LKR 250,000"
            />
          </FormField>

          <FormField
            label="Proposed financing terms"
            htmlFor="inv-financing-terms"
            required
            error={errors.financing_terms}
          >
            <Textarea
              id="inv-financing-terms"
              value={form.financing_terms}
              onChange={(event) => setField("financing_terms", event.target.value)}
              rows={3}
              maxLength={1200}
              className={textareaClass}
            />
          </FormField>
        </div>
      ) : null}

      {structure === "other" ? (
        <FormField
          label="Describe the arrangement"
          htmlFor="inv-other"
          required
          error={errors.structure_other}
          hint="Explain the structure, how returns would work and any conditions."
        >
          <Textarea
            id="inv-other"
            value={form.structure_other}
            onChange={(event) => setField("structure_other", event.target.value)}
            rows={6}
            maxLength={2000}
            className={textareaClass}
          />
        </FormField>
      ) : null}

      {structure ? (
        <p className="rounded-md border border-border bg-white px-3.5 py-3 text-[11.5px] leading-relaxed text-muted-foreground">
          Never describe returns as guaranteed. New Owner shows your figures as proposals made by you,
          the listing owner, and does not calculate or promise any return.
        </p>
      ) : null}
    </div>
  );
}