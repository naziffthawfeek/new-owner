import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { provinceForDistrict } from "@/lib/marketplace";
import {
  INVESTMENT_STEPS,
  firstInvalidInvestmentStep,
  validateEntireInvestment,
  validateInvestmentStep,
} from "@/lib/investments";
import StepBusiness from "@/components/listInvestment/StepBusiness";
import StepRequirements from "@/components/listInvestment/StepRequirements";
import StepStructure from "@/components/listInvestment/StepStructure";
import StepDocuments from "@/components/listInvestment/StepDocuments";
import StepReview from "@/components/listInvestment/StepReview";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/common/EmptyState";

const DEFAULT_FORM = {
  title: "",
  business_name: "",
  business_listing_id: "",
  is_confidential: false,
  category: "",
  subcategory: "",
  description: "",
  district: "",
  location: "",
  operating_status: "operating",
  years_in_operation: "",
  website: "",
  logo_url: "",
  photos: [],
  investment_required: "",
  min_investment: "",
  max_investment: "",
  funding_purpose: "",
  funding_explanation: "",
  investors_accepted: "",
  funding_deadline: "",
  structure: "",
  structure_other: "",
  profit_share_percentage: "",
  profit_calculation_method: "",
  profit_distribution_frequency: "",
  investment_duration: "",
  loss_sharing: "",
  profit_conditions: "",
  ownership_percentage: "",
  company_valuation: "",
  shareholding_structure: "",
  dividend_policy: "",
  exit_conditions: "",
  project_budget: "",
  project_investor_contribution: "",
  project_profit_percentage: "",
  project_duration: "",
  project_profit_method: "",
  project_risk_arrangement: "",
  repayment_period: "",
  repayment_schedule: "",
  financing_terms: "",
  collateral_details: "",
  documents: [],
  agreeTerms: false,
};

const toNumber = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

const toText = (value) => (value === null || value === undefined ? "" : String(value));

export default function ListInvestment() {
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");
  const { user } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState(DEFAULT_FORM);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState(/** @type {Record<string,string>} */({}));
  const [saving, setSaving] = useState(false);
  const [investmentId, setInvestmentId] = useState(editId || null);
  const [loading, setLoading] = useState(Boolean(editId));
  const [loadError, setLoadError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [moderationReason, setModerationReason] = useState("");

  useEffect(() => {
    if (!editId) return;
    let active = true;
    setLoading(true);
    base44.entities.InvestmentOpportunity.get(editId)
      .then(async (record) => {
        if (!active) return;
        if (!record) {
          setLoadError("This investment opportunity could not be found.");
          return;
        }
        if (record.created_by_id !== user?.id && user?.role !== "admin") {
          setLoadError("You do not have permission to edit this opportunity.");
          return;
        }
        const docPage = await base44.entities.InvestmentDocument.filter(
          { investment_id: record.id },
          { sort: "-created_date", limit: 20 }
        );
        if (!active) return;
        setForm({
          ...DEFAULT_FORM,
          ...Object.fromEntries(
            Object.keys(DEFAULT_FORM).map((key) => [key, toText(record[key])])
          ),
          is_confidential: Boolean(record.is_confidential),
          photos: record.photos || [],
          documents: (docPage?.items || []).map((doc) => ({
            id: doc.id,
            name: doc.name,
            file_uri: doc.file_uri,
            doc_type: doc.doc_type,
          })),
          agreeTerms: true,
        });
        setInvestmentId(record.id);
        if (record.status === "rejected" && record.moderation_reason) {
          setModerationReason(record.moderation_reason);
        }
      })
      .catch(() => {
        if (active) setLoadError("This opportunity could not be loaded, or you do not have access to it.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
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
    business_listing_id: form.business_listing_id || "",
    is_confidential: form.is_confidential,
    category: form.category,
    subcategory: form.subcategory,
    description: form.description.trim(),
    province: provinceForDistrict(form.district),
    district: form.district,
    location: form.location.trim(),
    operating_status: form.operating_status,
    years_in_operation: toNumber(form.years_in_operation),
    website: form.website.trim(),
    logo_url: form.logo_url || "",
    photos: form.photos,
    investment_required: toNumber(form.investment_required),
    min_investment: toNumber(form.min_investment),
    max_investment: toNumber(form.max_investment),
    funding_purpose: form.funding_purpose,
    funding_explanation: form.funding_explanation.trim(),
    investors_accepted: toNumber(form.investors_accepted),
    funding_deadline: form.funding_deadline || null,
    structure: form.structure,
    structure_other: form.structure_other.trim(),
    profit_share_percentage: toNumber(form.profit_share_percentage),
    profit_calculation_method: form.profit_calculation_method.trim(),
    profit_distribution_frequency: form.profit_distribution_frequency.trim(),
    investment_duration: form.investment_duration.trim(),
    loss_sharing: form.loss_sharing.trim(),
    profit_conditions: form.profit_conditions.trim(),
    ownership_percentage: toNumber(form.ownership_percentage),
    company_valuation: toNumber(form.company_valuation),
    shareholding_structure: form.shareholding_structure.trim(),
    dividend_policy: form.dividend_policy.trim(),
    exit_conditions: form.exit_conditions.trim(),
    project_budget: toNumber(form.project_budget),
    project_investor_contribution: toNumber(form.project_investor_contribution),
    project_profit_percentage: toNumber(form.project_profit_percentage),
    project_duration: form.project_duration.trim(),
    project_profit_method: form.project_profit_method.trim(),
    project_risk_arrangement: form.project_risk_arrangement.trim(),
    repayment_period: form.repayment_period.trim(),
    repayment_schedule: form.repayment_schedule.trim(),
    financing_terms: form.financing_terms.trim(),
    collateral_details: form.collateral_details.trim(),
    status,
  });

  const syncDocuments = async (id) => {
    const pending = (form.documents || []).filter((doc) => !doc.id);
    if (!pending.length) return;
    const created = await base44.entities.InvestmentDocument.bulkCreate(
      pending.map((doc) => ({
        investment_id: id,
        owner_id: user.id,
        name: doc.name,
        file_uri: doc.file_uri,
        doc_type: doc.doc_type || "other",
      }))
    );
    setForm((previous) => ({
      ...previous,
      documents: [
        ...(previous.documents || []).filter((doc) => doc.id),
        ...created.map((doc) => ({
          id: doc.id,
          name: doc.name,
          file_uri: doc.file_uri,
          doc_type: doc.doc_type,
        })),
      ],
    }));
  };

  const persist = async (status) => {
    const payload = buildPayload(status);
    let record;
    if (investmentId) {
      record = await base44.entities.InvestmentOpportunity.update(investmentId, payload);
    } else {
      record = await base44.entities.InvestmentOpportunity.create(payload);
      setInvestmentId(record.id);
    }
    await syncDocuments(record.id);
    return record;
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
      toast({ title: "Draft saved", description: "Find it again under My investment listings." });
    } catch (error) {
      console.error(error);
      toast({ title: "Draft not saved", description: "Please try again.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const next = () => {
    const stepErrors = validateInvestmentStep(step, form);
    if (Object.keys(stepErrors).length) {
      setErrors(stepErrors);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setErrors({});
    setStep((previous) => Math.min(previous + 1, INVESTMENT_STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const back = () => {
    setStep((previous) => Math.max(previous - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async () => {
    const allErrors = validateEntireInvestment(form);
    if (Object.keys(allErrors).length) {
      setErrors(allErrors);
      setStep(firstInvalidInvestmentStep(form));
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
          title="Opportunity unavailable"
          description={loadError}
          action={
            <Button asChild>
              <Link to="/dashboard/investments">Back to my opportunities</Link>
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
            Your investment opportunity is in the moderation queue. It will not appear publicly until a
            moderator approves it. You can track it under My investment listings.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Button asChild>
              <Link to="/dashboard/investments">View my opportunities</Link>
            </Button>
            {investmentId ? (
              <Button variant="outline" asChild>
                <Link to={`/investments/${investmentId}`}>Preview opportunity</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  const stepProps = { form, setField, errors };

  return (
    <div className="container-page max-w-3xl py-8 lg:py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">
            {editId ? "Edit opportunity" : "Create listing"}
          </p>
          <h1 className="mt-2 font-display text-[28px] leading-tight text-navy sm:text-[34px]">
            {editId ? "Update your investment opportunity" : "List an investment opportunity"}
          </h1>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            Five steps. Your opportunity stays private until a moderator reviews it.
          </p>
        </div>
        {investmentId ? (
          <Button variant="outline" asChild>
            <Link to={`/investments/${investmentId}`}>Preview</Link>
          </Button>
        ) : null}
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
            Step {step + 1} of {INVESTMENT_STEPS.length}
          </span>
          <span className="hidden sm:block">Drafts save at any point</span>
        </div>
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-sand-dark">
          <div
            className="h-full rounded-full bg-gold-600 transition-all duration-300"
            style={{ width: `${((step + 1) / INVESTMENT_STEPS.length) * 100}%` }}
          />
        </div>
        <div className="mt-4 hidden flex-wrap gap-1.5 sm:flex">
          {INVESTMENT_STEPS.map((item, index) => {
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
        <h2 className="font-display text-[20px] text-navy">{INVESTMENT_STEPS[step].label}</h2>
        <div className="mt-5">
          {step === 0 ? <StepBusiness {...stepProps} /> : null}
          {step === 1 ? <StepRequirements {...stepProps} /> : null}
          {step === 2 ? <StepStructure {...stepProps} /> : null}
          {step === 3 ? <StepDocuments {...stepProps} /> : null}
          {step === 4 ? <StepReview form={form} goToStep={setStep} /> : null}
        </div>

        {step === 4 ? (
          <div className="mt-5">
            <label className="flex cursor-pointer items-start gap-2.5">
              <Checkbox
                checked={form.agreeTerms}
                onCheckedChange={(checked) => setField("agreeTerms", Boolean(checked))}
                className="mt-0.5"
              />
              <span className="text-[12px] leading-relaxed text-navy/75">
                I confirm I am authorised to raise investment for this business, that the information is
                accurate, and that I will not describe any return as guaranteed.
              </span>
            </label>
            {errors.agreeTerms ? (
              <p className="mt-2 text-[11.5px] text-rose-700">{errors.agreeTerms}</p>
            ) : null}
          </div>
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

        {step < INVESTMENT_STEPS.length - 1 ? (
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
        By submitting, you confirm the information is accurate and that you are seeking investment
        lawfully. Review is not an audit, valuation or endorsement. Investment structures and public
        solicitation may require legal and regulatory review before they are activated.
      </p>
    </div>
  );
}