import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { DISTRICTS, provinceForDistrict } from "@/lib/marketplace";
import { useCategories } from "@/hooks/useCategories";

function ErrorText({ children }) {
  if (!children) return null;
  return <p className="mt-1.5 text-[11.5px] text-rose-700">{children}</p>;
}

export default function StepBasics({ form, setField, errors }) {
  const categories = useCategories();
  const selectedCategory = categories.find((item) => item.name === form.category);
  const province = form.district ? provinceForDistrict(form.district) : "";

  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="title" className="text-[12.5px]">
          Listing title <span className="text-rose-600">*</span>
        </Label>
        <p className="mt-1 text-[11.5px] text-muted-foreground">
          The public headline buyers see in search results. Avoid the exact trading name if the sale is
          confidential.
        </p>
        <Input
          id="title"
          value={form.title}
          onChange={(event) => setField("title", event.target.value)}
          placeholder="Established bakery with wholesale accounts in Negombo"
          className="mt-2"
          maxLength={120}
        />
        <ErrorText>{errors.title}</ErrorText>
      </div>

      <div>
        <Label htmlFor="business_name" className="text-[12.5px]">
          Business name
        </Label>
        <Input
          id="business_name"
          value={form.business_name}
          onChange={(event) => setField("business_name", event.target.value)}
          placeholder="Registered or trading name"
          className="mt-2"
          maxLength={120}
          disabled={form.is_confidential}
        />
        <label className="mt-2.5 flex cursor-pointer items-start gap-2.5">
          <Checkbox
            checked={form.is_confidential}
            onCheckedChange={(checked) => setField("is_confidential", Boolean(checked))}
            className="mt-0.5"
          />
          <span className="text-[12px] leading-relaxed text-navy/75">
            Keep the business name confidential — it will not appear in public listing data.
          </span>
        </label>
        <ErrorText>{errors.business_name}</ErrorText>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="category" className="text-[12.5px]">
            Category <span className="text-rose-600">*</span>
          </Label>
          <select
            id="category"
            value={form.category}
            onChange={(event) => {
              setField("category", event.target.value);
              setField("subcategory", "");
            }}
            className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none"
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.name} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
          <ErrorText>{errors.category}</ErrorText>
        </div>

        <div>
          <Label htmlFor="subcategory" className="text-[12.5px]">
            Subcategory (optional)
          </Label>
          <select
            id="subcategory"
            value={form.subcategory}
            onChange={(event) => setField("subcategory", event.target.value)}
            disabled={!selectedCategory}
            className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none disabled:bg-muted"
          >
            <option value="">Select a subcategory</option>
            {(selectedCategory?.subcategories || []).map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="district" className="text-[12.5px]">
            District <span className="text-rose-600">*</span>
          </Label>
          <select
            id="district"
            value={form.district}
            onChange={(event) => setField("district", event.target.value)}
            className="mt-2 w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none"
          >
            <option value="">Select a district</option>
            {DISTRICTS.map((district) => (
              <option key={district.name} value={district.name}>
                {district.name}
              </option>
            ))}
          </select>
          <ErrorText>{errors.district}</ErrorText>
          {province ? (
            <p className="mt-1.5 text-[11.5px] text-muted-foreground">Province: {province}</p>
          ) : null}
        </div>

        <div>
          <Label htmlFor="location" className="text-[12.5px]">
            General location
          </Label>
          <Input
            id="location"
            value={form.location}
            onChange={(event) => setField("location", event.target.value)}
            placeholder="Town or area, e.g. Negombo"
            className="mt-2"
            maxLength={80}
          />
          <p className="mt-1.5 text-[11.5px] text-muted-foreground">
            Keep it general — do not enter a full street address.
          </p>
        </div>
      </div>
    </div>
  );
}