import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

export default function StepOperations({ form, setField, errors }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="employees" className="text-[12.5px]">
            Number of employees
          </Label>
          <Input
            id="employees"
            type="number"
            min="0"
            value={form.employees_count}
            onChange={(event) => setField("employees_count", event.target.value)}
            placeholder="e.g. 8"
            className="mt-2"
          />
          {errors.employees_count ? (
            <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.employees_count}</p>
          ) : null}
        </div>
        <div>
          <Label htmlFor="registration_number" className="text-[12.5px]">
            Business registration number
          </Label>
          <Input
            id="registration_number"
            value={form.registration_number}
            onChange={(event) => setField("registration_number", event.target.value)}
            placeholder="Optional — shown on the public listing"
            className="mt-2"
            maxLength={60}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="assets" className="text-[12.5px]">
          Assets and equipment included
        </Label>
        <Textarea
          id="assets"
          value={form.assets_included}
          onChange={(event) => setField("assets_included", event.target.value)}
          rows={4}
          maxLength={1500}
          placeholder="List machinery, fit-out, vehicles, licences or transferable agreements included in the sale."
          className="mt-2 resize-none text-[13px]"
        />
      </div>

      <div className="rounded-md border border-border bg-sand/50 p-4">
        <label className="flex cursor-pointer items-start gap-2.5">
          <Checkbox
            checked={form.inventory_included}
            onCheckedChange={(checked) => setField("inventory_included", Boolean(checked))}
            className="mt-0.5"
          />
          <span className="text-[12.5px] leading-relaxed text-navy/80">
            Stock or inventory is included in the sale
          </span>
        </label>
        {form.inventory_included ? (
          <div className="mt-3">
            <Label htmlFor="inventory_value" className="text-[12px]">
              Inventory value at last count (LKR, optional)
            </Label>
            <Input
              id="inventory_value"
              type="number"
              min="0"
              value={form.inventory_value}
              onChange={(event) => setField("inventory_value", event.target.value)}
              className="mt-1.5 bg-white"
              placeholder="e.g. 850000"
            />
            {errors.inventory_value ? (
              <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.inventory_value}</p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div>
        <Label htmlFor="website" className="text-[12.5px]">
          Website (optional)
        </Label>
        <Input
          id="website"
          value={form.website}
          onChange={(event) => setField("website", event.target.value)}
          placeholder="https://"
          className="mt-2"
          maxLength={200}
        />
        <p className="mt-1.5 text-[11.5px] text-muted-foreground">
          Leave blank if the business has no website, or if linking it would reveal a confidential sale.
        </p>
      </div>
    </div>
  );
}