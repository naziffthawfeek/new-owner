import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { LISTING_STEPS, validateListingStep, validateEntireListing, firstInvalidStep } from "@/lib/listingValidation";
import { provinceForDistrict } from "@/lib/marketplace";
import StepBasics from "@/components/listBusiness/StepBasics";
import StepDescription from "@/components/listBusiness/StepDescription";
import StepFinancials from "@/components/listBusiness/StepFinancials";
import StepOperations from "@/components/listBusiness/StepOperations";
import StepPhotos from "@/components/listBusiness/StepPhotos";
import StepReview from "@/components/listBusiness/StepReview";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/common/EmptyState";

const DEFAULT_FORM = {
  title: "",
  business_name: "",
  is_confidential: false,
  category: "",
  subcategory: "",
  description: "",
  district: "",
  location: "",
  asking_price: "",
  price_negotiable: true,
  years_in_operation: "",
  reason_for_selling: "",
  financials_disclosed: false,
  annual_revenue: "",
  revenue_period: "",
  annual_net_profit: "",
  profit_period: "",
  monthly_expenses: "",
  employees_count: "",
  assets_included: "",
  inventory_included: false,
  inventory_value: "",
  website: "",
  registration_number: "",
  photos: [],
  agreeTerms: false,
};

const toNumber = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

const toText = (value) => (value === null || value === undefined ? "" : String(value));

export default function ListBusiness() {
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");
  const { user } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState(DEFAULT_FORM);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState(/** @type {Record<string,string>} */({}));
  const [saving, setSaving] = useState(false);
  const [listingId, setListingId] = useState(editId || null);
  const [loading, setLoading] = useState(Boolean(editId));
  const [loadError, setLoadError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [moderationReason, setModerationReason] = useState("");
  const [currentStatus, setCurrentStatus] = useState(null);

  useEffect(() => {
    if (!editId) return;
    let active = true;
    setLoading(true);
    base44.entities.BusinessListing.get(editId)
      .then((listing) => {
        if (!active) return;
        if (!listing) {
          setLoadError("This listing could not be found.");
          return;
        }
        if (listing.created_by_id !== user?.id && user?.role !== "admin") {
          setLoadError("You do not have permission to edit this listing.");
          return;
        }
        setForm({
          ...DEFAULT_FORM,
          ...Object.fromEntries(
            Object.keys(DEFAULT_FORM).map((key) => [key, toText(listing[key])])
          ),
          is_confidential: Boolean(listing.is_confidential),
          price_negotiable: Boolean(listing.price_negotiable),
          financials_disclosed: Boolean(listing.financials_disclosed),
          inventory_included: Boolean(listing.inventory_included),
          photos: listing.photos || [],
          agreeTerms: true,
        });
        setListingId(listing.id);
        setCurrentStatus(listing.status);
        if (listing.status === "rejected" && listing.moderation_reason) {
          setModerationReason(listing.moderation_reason);
        }
      })
      .catch(() => active && setLoadError("This listing could not be loaded, or you do not have access to it."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [editId, user?.id, user?.role]);

  const setField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const buildPayload = (status) => ({
    title: form.title.trim(),
    business_name: form.is_confidential ? "" : form.business_name.trim(),
    is_confidential: form.is_confidential,
    category: form.category,
    subcategory: form.subcategory,
    description: form.description.trim(),
    province: provinceForDistrict(form.district),
    district: form.district,
    location: form.location.trim(),
    asking_price: toNumber(form.asking_price),
    price_negotiable: form.price_negotiable,
    years_in_operation: toNumber(form.years_in_operation),
    reason_for_selling: form.reason_for_selling.trim(),
    financials_disclosed: form.financials_disclosed,
    annual_revenue: form.financials_disclosed ? toNumber(form.annual_revenue) : null,
    revenue_period: form.financials_disclosed ? form.revenue_period : "",
    annual_net_profit: form.financials_disclosed ? toNumber(form.annual_net_profit) : null,
    profit_period: form.financials_disclosed ? form.profit_period : "",
    monthly_expenses: form.financials_disclosed ? toNumber(form.monthly_expenses) : null,
    employees_count: toNumber(form.employees_count),
    assets_included: form.assets_included.trim(),
    inventory_included: form.inventory_included,
    inventory_value: form.inventory_included ? toNumber(form.inventory_value) : null,
    website: form.website.trim(),
    registration_number: form.registration_number.trim(),
    photos: form.photos,
    status,
  });

  const persist = async (status) => {
    const payload = buildPayload(status);
    if (listingId) {
      const updated = await base44.entities.BusinessListing.update(listingId, payload);
      setCurrentStatus(status);
      return updated;
    }
    const created = await base44.entities.BusinessListing.create(payload);
    setListingId(created.id);
    setCurrentStatus(status);
    return created;
  };

  const saveDraft = async () => {
    if (!form.title.trim()) {
      setErrors({ title: "Add a title before saving a draft." });
      setStep(0);
      return;
    }
    setSaving(true);
    try {
      await persist("draft");
      toast({ title: "Draft saved", description: "Find it again under My Listings." });
    } catch (error) {
      console.error(error);
      toast({ title: "Draft not saved", description: "Please try again.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const next = () => {
    const stepErrors = validateListingStep(step, form);
    if (Object.keys(stepErrors).length) {
      setErrors(stepErrors);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setErrors({});
    setStep((previous) => Math.min(previous + 1, LISTING_STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const back = () => {
    setStep((previous) => Math.max(previous - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async () => {
    const allErrors = validateEntireListing(form);
    if (Object.keys(allErrors).length) {
      setErrors(allErrors);
      setStep(firstInvalidStep(form));
      toast({
        title: "Some details need attention",
        description: "Please complete the highlighted fields.",
        variant: "destructive",
      });
      return;
    }
    if (!form.agreeTerms) {
      setErrors({ agreeTerms: "Please confirm before submitting." });
      return;
    }
    setSaving(true);
    try {
      await persist("pending");
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error(error);
      toast({ title: "Submission failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page max-w-3xl py-10">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="mt-3 h-4 w-96" />
        <Skeleton className="mt-8 h-96 w-full rounded-lg" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="container-page max-w-2xl py-16">
        <EmptyState
          icon={AlertTriangle}
          title="Listing unavailable"
          description={loadError}
          action={
            <Button asChild>
              <Link to="/dashboard/listings">Back to my listings</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="container-page max-w-2xl py-16">
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" strokeWidth={1.6} />
          </span>
          <h1 className="mt-5 font-display text-[26px] text-navy">Submitted for review</h1>
          <p className="mx-auto mt-3 max-w-md text-[13.5px] leading-relaxed text-muted-foreground">
            Your listing is now in the moderation queue. It will not appear publicly until a moderator
            approves it. You can track the status or make changes from My Listings.
          </p>
          {listingId ? (
            <p className="mt-4 font-mono text-[11px] uppercase tracking-wide text-navy/50">
              Reference {listingId.slice(0, 8)}
            </p>
          ) : null}
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Button asChild>
              <Link to="/dashboard/listings">View my listings</Link>
            </Button>
            {listingId ? (
              <Button variant="outline" asChild>
                <Link to={`/business/${listingId}`}>Preview listing</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  const stepProps = { form, setField, errors, setErrors };

  return (
    <div className="container-page max-w-3xl py-8 lg:py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">
            {editId ? "Edit listing" : "Sell a business"}
          </p>
          <h1 className="mt-2 font-display text-[28px] leading-tight text-navy sm:text-[34px]">
            {editId ? "Update your listing" : "List Your Business"}
          </h1>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            Six short steps. Your listing stays private until a moderator reviews and publishes it.
          </p>
        </div>
        {listingId && currentStatus === "published" ? (
          <Button variant="outline" asChild>
            <Link to={`/business/${listingId}`}>Preview</Link>
          </Button>
        ) : null}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gold-100 bg-gold-50/60 px-4 py-3">
        <p className="text-[12.5px] leading-relaxed text-navy/80">
          Raising capital instead of selling? Create an investment opportunity instead.
        </p>
        <Button variant="outline" asChild className="shrink-0">
          <Link to="/list-investment">Create investment opportunity</Link>
        </Button>
      </div>

      {moderationReason ? (
        <div className="mt-5 rounded-md border border-rose-200 bg-rose-50 p-4">
          <p className="flex items-center gap-2 text-[12.5px] font-medium text-rose-900">
            <AlertTriangle className="h-4 w-4" /> Changes requested by the review team
          </p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-rose-900/80">{moderationReason}</p>
        </div>
      ) : null}

      <div className="mt-7">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>
            Step {step + 1} of {LISTING_STEPS.length}
          </span>
          <span className="hidden sm:block">Drafts save at any point</span>
        </div>
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-sand-dark">
          <div
            className="h-full rounded-full bg-gold-600 transition-all duration-300"
            style={{ width: `${((step + 1) / LISTING_STEPS.length) * 100}%` }}
          />
        </div>
        <div className="mt-4 hidden flex-wrap gap-1.5 sm:flex">
          {LISTING_STEPS.map((item, index) => {
            const complete = index < step;
            const active = index === step;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => index <= step && setStep(index)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] transition ${
                  active
                    ? "border-navy bg-navy text-sand"
                    : complete
                    ? "border-gold-600/40 bg-gold-50 text-navy"
                    : "border-border bg-white text-navy/45"
                }`}
              >
                {complete ? <Check className="h-3 w-3" /> : null}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 rounded-lg border border-border bg-card p-5 sm:p-7">
        <h2 className="font-display text-[20px] text-navy">{LISTING_STEPS[step].label}</h2>
        <div className="mt-5">
          {step === 0 ? <StepBasics {...stepProps} /> : null}
          {step === 1 ? <StepDescription {...stepProps} /> : null}
          {step === 2 ? <StepFinancials {...stepProps} /> : null}
          {step === 3 ? <StepOperations {...stepProps} /> : null}
          {step === 4 ? <StepPhotos {...stepProps} /> : null}
          {step === 5 ? <StepReview form={form} setField={setField} goToStep={setStep} /> : null}
        </div>
        {step === 5 && errors.agreeTerms ? (
          <p className="mt-3 text-[11.5px] text-rose-700">{errors.agreeTerms}</p>
        ) : null}
      </div>

      <div className="mt-5 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          {step > 0 ? (
            <Button variant="ghost" onClick={back} disabled={saving} className="gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          ) : null}
          <Button variant="outline" onClick={saveDraft} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Save draft
          </Button>
        </div>

        {step < LISTING_STEPS.length - 1 ? (
          <Button onClick={next} className="gap-1.5">
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={submit} disabled={saving} className="gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
            Submit for review
          </Button>
        )}
      </div>

      <p className="mt-5 text-[11px] leading-relaxed text-muted-foreground">
        By submitting, you confirm you are authorised to offer this business for sale. Listings are
        reviewed for completeness and policy compliance; review is not an audit or valuation.
      </p>
    </div>
  );
}