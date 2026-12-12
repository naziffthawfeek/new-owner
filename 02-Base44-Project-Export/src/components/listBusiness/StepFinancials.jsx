import React from "react";
import { Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const PERIODS = ["Last 12 months", "Last financial year", "Last 24 months", "Other"];

export default function StepFinancials({ form, setField, errors }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="asking_price" className="text-[12.5px]">
            Asking price (LKR) <span className="text-rose-600">*</span>
          </Label>
          <Input
            id="asking_price"
            type="number"
            min="0"
            step="1000"
            value={form.asking_price}
            onChange={(event) => setField("asking_price", event.target.value)}
            placeholder="e.g. 12500000"
            className="mt-2"
          />
          {errors.asking_price ? (
            <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.asking_price}</p>
          ) : null}
        </div>
        <div className="flex items-end pb-2">
          <label className="flex cursor-pointer items-center gap-2.5">
            <Checkbox
              checked={form.price_negotiable}
              onCheckedChange={(checked) => setField("price_negotiable", Boolean(checked))}
            />
            <span className="text-[12.5px] text-navy/80">Asking price is negotiable</span>
          </label>
        </div>
      </div>

      <div className="rounded-md border border-border bg-sand/50 p-4">
        <label className="flex cursor-pointer items-start gap-2.5">
          <Checkbox
            checked={form.financials_disclosed}
            onCheckedChange={(checked) => setField("financials_disclosed", Boolean(checked))}
            className="mt-0.5"
          />
          <span>
            <span className="block text-[12.5px] font-medium text-navy">
              Disclose financial information on the listing
            </span>
            <span className="mt-1 block text-[11.5px] leading-relaxed text-muted-foreground">
              Optional. Disclosed figures are shown publicly and labelled as seller-provided. Leave this
              off to discuss financials privately with interested buyers.
            </span>
          </span>
        </label>
      </div>

      {form.financials_disclosed ? (
        <div className="space-y-5 rounded-lg border border-border p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="annual_revenue" className="text-[12.5px]">
                Annual revenue (LKR)
              </Label>
              <Input
                id="annual_revenue"
                type="number"
                min="0"
                value={form.annual_revenue}
                onChange={(event) => setField("annual_revenue", event.target.value)}
                placeholder="Turnover before costs"
                className="mt-2"
              />
              {errors.annual_revenue ? (
                <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.annual_revenue}</p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="revenue_period" className="text-[12.5px]">
                Revenue reporting period
              </Label>
              <select
                id="revenue_period"
                value={form.revenue_period}
                onChange={(event) => setField("revenue_period", event.target.value)}
                className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none"
              >
                <option value="">Select a period</option>
                {PERIODS.map((period) => (
                  <option key={period} value={period}>
                    {period}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="annual_net_profit" className="text-[12.5px]">
                Annual net profit (LKR)
              </Label>
              <Input
                id="annual_net_profit"
                type="number"
                min="0"
                value={form.annual_net_profit}
                onChange={(event) => setField("annual_net_profit", event.target.value)}
                placeholder="After all operating costs"
                className="mt-2"
              />
              {errors.annual_net_profit ? (
                <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.annual_net_profit}</p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="profit_period" className="text-[12.5px]">
                Profit reporting period
              </Label>
              <select
                id="profit_period"
                value={form.profit_period}
                onChange={(event) => setField("profit_period", event.target.value)}
                className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none"
              >
                <option value="">Select a period</option>
                {PERIODS.map((period) => (
                  <option key={period} value={period}>
                    {period}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <Label htmlFor="monthly_expenses" className="text-[12.5px]">
              Monthly operating expenses (LKR)
            </Label>
            <Input
              id="monthly_expenses"
              type="number"
              min="0"
              value={form.monthly_expenses}
              onChange={(event) => setField("monthly_expenses", event.target.value)}
              placeholder="Rent, salaries, utilities and other running costs"
              className="mt-2"
            />
            {errors.monthly_expenses ? (
              <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.monthly_expenses}</p>
            ) : null}
          </div>
        </div>
      ) : null}

      <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy/40" />
        Enter figures you can support with records. New Owner does not audit seller-provided numbers, and
        listings are labelled accordingly. Revenue, expenses and profit are shown separately.
      </p>
    </div>
  );
}