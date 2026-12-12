import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { DISTRICTS, provinceForDistrict } from "@/lib/marketplace";
import { OPERATING_STATUSES } from "@/lib/investments";
import { useCategories } from "@/hooks/useCategories";
import FormField from "@/components/listInvestment/FormField";
import ImageUploader from "@/components/listInvestment/ImageUploader";

const selectClass =
  "w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none";

export default function StepBusiness({ form, setField, errors }) {
  const categories = useCategories();
  const { user } = useAuth();
  const [myListings, setMyListings] = useState([]);
  const selectedCategory = categories.find((item) => item.name === form.category);
  const province = form.district ? provinceForDistrict(form.district) : "";

  useEffect(() => {
    if (!user?.id) return;
    base44.entities.BusinessListing.filter(
      { created_by_id: user.id },
      { sort: "-updated_date", limit: 20 }
    )
      .then((page) => setMyListings(page?.items || []))
      .catch((error) => console.error(error));
  }, [user?.id]);

  const prefillFrom = (listingId) => {
    const listing = myListings.find((item) => item.id === listingId);
    if (!listing) return;
    setField("business_listing_id", listing.id);
    setField("business_name", listing.business_name || listing.title || "");
    setField("category", listing.category || "");
    setField("subcategory", listing.subcategory || "");
    setField("description", listing.description || "");
    setField("district", listing.district || "");
    setField("location", listing.location || "");
    setField("years_in_operation", listing.years_in_operation ?? "");
    setField("website", listing.website || "");
    if (listing.photos?.length) setField("photos", listing.photos.slice(0, 6));
  };

  return (
    <div className="space-y-6">
      {myListings.length ? (
        <FormField
          label="Start from one of your business listings (optional)"
          htmlFor="inv-linked-listing"
          hint="Copies the business details you already entered. You can change anything afterwards."
        >
          <select
            id="inv-linked-listing"
            value={form.business_listing_id || ""}
            onChange={(event) => prefillFrom(event.target.value)}
            className={selectClass}
          >
            <option value="">Enter the details manually</option>
            {myListings.map((listing) => (
              <option key={listing.id} value={listing.id}>
                {listing.title}
              </option>
            ))}
          </select>
        </FormField>
      ) : null}
      <FormField
        label="Opportunity title"
        htmlFor="inv-title"
        required
        error={errors.title}
        hint="The public headline investors see, for example “Expanding bakery seeking LKR 8M for a second outlet”."
      >
        <Input
          id="inv-title"
          value={form.title}
          onChange={(event) => setField("title", event.target.value)}
          placeholder="Expanding bakery seeking capital for a second outlet"
          maxLength={120}
        />
      </FormField>

      <FormField label="Business name" htmlFor="inv-business" error={errors.business_name}>
        <Input
          id="inv-business"
          value={form.business_name}
          onChange={(event) => setField("business_name", event.target.value)}
          placeholder="Registered or trading name"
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
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Industry" htmlFor="inv-category" required error={errors.category}>
          <select
            id="inv-category"
            value={form.category}
            onChange={(event) => {
              setField("category", event.target.value);
              setField("subcategory", "");
            }}
            className={selectClass}
          >
            <option value="">Select an industry</option>
            {categories.map((category) => (
              <option key={category.name} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Subcategory (optional)" htmlFor="inv-subcategory">
          <select
            id="inv-subcategory"
            value={form.subcategory}
            onChange={(event) => setField("subcategory", event.target.value)}
            disabled={!selectedCategory}
            className={`${selectClass} disabled:bg-muted`}
          >
            <option value="">Select a subcategory</option>
            {(selectedCategory?.subcategories || []).map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="District" htmlFor="inv-district" required error={errors.district}>
          <select
            id="inv-district"
            value={form.district}
            onChange={(event) => setField("district", event.target.value)}
            className={selectClass}
          >
            <option value="">Select a district</option>
            {DISTRICTS.map((district) => (
              <option key={district.name} value={district.name}>
                {district.name}
              </option>
            ))}
          </select>
          {province ? (
            <p className="mt-1.5 text-[11.5px] text-muted-foreground">Province: {province}</p>
          ) : null}
        </FormField>

        <FormField label="General location" htmlFor="inv-location" hint="Town or area only, never a full street address.">
          <Input
            id="inv-location"
            value={form.location}
            onChange={(event) => setField("location", event.target.value)}
            placeholder="e.g. Negombo"
            maxLength={80}
          />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Business operating status" htmlFor="inv-operating">
          <select
            id="inv-operating"
            value={form.operating_status}
            onChange={(event) => setField("operating_status", event.target.value)}
            className={selectClass}
          >
            {OPERATING_STATUSES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Years in operation"
          htmlFor="inv-years"
          required
          error={errors.years_in_operation}
        >
          <Input
            id="inv-years"
            type="number"
            min="0"
            value={form.years_in_operation}
            onChange={(event) => setField("years_in_operation", event.target.value)}
            placeholder="e.g. 6"
          />
        </FormField>
      </div>

      <FormField label="Existing website (optional)" htmlFor="inv-website">
        <Input
          id="inv-website"
          value={form.website}
          onChange={(event) => setField("website", event.target.value)}
          placeholder="https://"
          maxLength={160}
        />
      </FormField>

      <FormField
        label="Business description"
        htmlFor="inv-description"
        required
        error={errors.description}
        hint="What the business does, how it earns money and where it operates."
      >
        <Textarea
          id="inv-description"
          value={form.description}
          onChange={(event) => setField("description", event.target.value)}
          rows={6}
          maxLength={3000}
          className="resize-none"
          placeholder="Describe the operation, customers, team and current position of the business."
        />
      </FormField>

      <FormField label="Business photographs" error={errors.photos}>
        <ImageUploader
          value={form.photos}
          onChange={(urls) => setField("photos", urls)}
          max={6}
          hint="Up to six images of the premises, operation or product. Images are stored publicly — anyone with the link can open them."
        />
      </FormField>

      <FormField label="Business logo (optional)">
        <ImageUploader
          value={form.logo_url ? [form.logo_url] : []}
          onChange={(urls) => setField("logo_url", urls[0] || "")}
          max={1}
          hint="A single square logo image, stored publicly."
        />
      </FormField>
    </div>
  );
}