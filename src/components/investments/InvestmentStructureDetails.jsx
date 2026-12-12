import React from "react";
import { Info, Percent, PieChart, Wallet, HandCoins } from "lucide-react";
import { formatLKR } from "@/lib/marketplace";
import { structureLabel, structureSummary } from "@/lib/investments";

const money = (value) =>
  value === null || value === undefined || value === "" ? null : formatLKR(value);

/**
 * @param {{
 *   label: React.ReactNode,
 *   value?: React.ReactNode,
 *   icon?: React.ComponentType<{className?: string, strokeWidth?: string|number}>
 * }} props
 */
function Term({ label, value, icon: Icon }) {
  if (!value) return null;
  return (
    <div className="border-b border-border/70 py-3 last:border-0">
      <dt className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
        {Icon ? <Icon className="h-3.5 w-3.5" strokeWidth={1.6} /> : null}
        {label}
      </dt>
      <dd className="mt-1 break-words text-[13.5px] leading-relaxed text-navy/85">{value}</dd>
    </div>
  );
}

/**
 * @param {{
 *   investment: {
 *     structure?: string,
 *     profit_share_percentage?: number,
 *     profit_calculation_method?: string,
 *     profit_distribution_frequency?: string,
 *     investment_duration?: string,
 *     loss_sharing?: string,
 *     profit_conditions?: string,
 *     ownership_percentage?: number,
 *     company_valuation?: number,
 *     shareholding_structure?: string,
 *     dividend_policy?: string,
 *     exit_conditions?: string,
 *     project_budget?: number,
 *     project_investor_contribution?: number,
 *     project_profit_percentage?: number,
 *     project_duration?: string,
 *     project_profit_method?: string,
 *     project_risk_arrangement?: string,
 *     investment_required?: number,
 *     repayment_period?: string,
 *     repayment_schedule?: string,
 *     financing_terms?: string,
 *     collateral_details?: string,
 *     structure_other?: string
 *   }
 * }} props
 */
export default function InvestmentStructureDetails({ investment }) {
  const structure = investment.structure;

  return (
    <section className="mt-9 border-t border-border pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-[20px] text-navy">Investment structure</h2>
        <span className="rounded-full border border-gold-100 bg-gold-50 px-2.5 py-0.5 text-[10.5px] font-medium uppercase tracking-wide text-gold-600">
          {structureLabel(structure)}
        </span>
      </div>

      <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
        {structureSummary(investment)}
      </p>

      <dl className="mt-4 rounded-lg border border-border bg-card px-4 sm:columns-2 sm:gap-8 sm:px-5">
        {structure === "profit_sharing" ? (
          <>
            <Term
              label="Proposed investor profit share"
              value={
                investment.profit_share_percentage
                  ? `${investment.profit_share_percentage}%`
                  : null
              }
              icon={Percent}
            />
            <Term label="Profit calculation" value={investment.profit_calculation_method} />
            <Term label="Distribution frequency" value={investment.profit_distribution_frequency} />
            <Term label="Investment duration" value={investment.investment_duration} />
            <Term label="Loss sharing" value={investment.loss_sharing} />
            <Term label="Additional conditions" value={investment.profit_conditions} />
          </>
        ) : null}

        {structure === "equity" ? (
          <>
            <Term
              label="Ownership offered"
              value={investment.ownership_percentage ? `${investment.ownership_percentage}%` : null}
              icon={PieChart}
            />
            <Term label="Proposed valuation" value={money(investment.company_valuation)} />
            <Term label="Shareholding structure" value={investment.shareholding_structure} />
            <Term label="Dividend policy" value={investment.dividend_policy} />
            <Term label="Exit conditions" value={investment.exit_conditions} />
          </>
        ) : null}

        {structure === "project" ? (
          <>
            <Term label="Project budget" value={money(investment.project_budget)} icon={Wallet} />
            <Term
              label="Investor contribution"
              value={money(investment.project_investor_contribution)}
            />
            <Term
              label="Proposed project profit share"
              value={
                investment.project_profit_percentage
                  ? `${investment.project_profit_percentage}%`
                  : null
              }
              icon={Percent}
            />
            <Term label="Project duration" value={investment.project_duration} />
            <Term label="Profit calculation" value={investment.project_profit_method} />
            <Term label="Risk and loss arrangement" value={investment.project_risk_arrangement} />
          </>
        ) : null}

        {structure === "financing" ? (
          <>
            <Term label="Amount requested" value={money(investment.investment_required)} icon={HandCoins} />
            <Term label="Repayment period" value={investment.repayment_period} />
            <Term label="Repayment schedule" value={investment.repayment_schedule} />
            <Term label="Proposed financing terms" value={investment.financing_terms} />
            <Term label="Security or collateral" value={investment.collateral_details} />
          </>
        ) : null}

        {structure === "other" ? (
          <Term label="Arrangement described by the owner" value={investment.structure_other} />
        ) : null}
      </dl>

      <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Proposed terms set by the listing owner, not an offer or a guarantee of returns.
      </p>
    </section>
  );
}