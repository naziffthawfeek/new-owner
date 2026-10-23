import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function StepDescription({ form, setField, errors }) {
  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="description" className="text-[12.5px]">
          Business description <span className="text-rose-600">*</span>
        </Label>
        <p className="mt-1 text-[11.5px] text-muted-foreground">
          What does the business do, who are its customers, what is included in the sale, and why is it
          attractive to a new owner? Buyers compare on detail.
        </p>
        <Textarea
          id="description"
          value={form.description}
          onChange={(event) => setField("description", event.target.value)}
          rows={10}
          maxLength={5000}
          placeholder="Describe the operation, trading history, premises, customer base and any key contracts…"
          className="mt-2 resize-none text-[13px] leading-relaxed"
        />
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{errors.description ? <span className="text-rose-700">{errors.description}</span> : "Minimum 80 characters"}</span>
          <span>{form.description.length}/5000</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="years" className="text-[12.5px]">
            Years in operation <span className="text-rose-600">*</span>
          </Label>
          <Input
            id="years"
            type="number"
            min="0"
            value={form.years_in_operation}
            onChange={(event) => setField("years_in_operation", event.target.value)}
            placeholder="e.g. 12"
            className="mt-2"
          />
          {errors.years_in_operation ? (
            <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.years_in_operation}</p>
          ) : null}
        </div>
      </div>

      <div>
        <Label htmlFor="reason" className="text-[12.5px]">
          Reason for selling (optional)
        </Label>
        <p className="mt-1 text-[11.5px] text-muted-foreground">
          Shared with buyers on the listing. A clear reason builds confidence.
        </p>
        <Textarea
          id="reason"
          value={form.reason_for_selling}
          onChange={(event) => setField("reason_for_selling", event.target.value)}
          rows={3}
          maxLength={500}
          placeholder="e.g. Relocating overseas; owner retiring after 18 years"
          className="mt-2 resize-none text-[13px]"
        />
      </div>
    </div>
  );
}