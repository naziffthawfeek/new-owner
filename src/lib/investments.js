import { countActiveFilters } from "@/lib/marketplace";

export const FUNDING_PURPOSES = [
  { value: "expansion", label: "Business expansion" },
  { value: "new_branch", label: "Opening a new branch" },
  { value: "equipment", label: "Purchasing equipment" },
  { value: "inventory", label: "Increasing inventory" },
  { value: "operations", label: "Improving operations" },
  { value: "marketing", label: "Marketing and growth" },
  { value: "technology", label: "Technology upgrades" },
  { value: "project", label: "Project development" },
  { value: "other", label: "Other purpose" },
];

export const INVESTMENT_STRUCTURES = [
  {
    value: "profit_sharing",
    label: "Profit sharing",
    blurb: "Investors receive an agreed share of the profits the business generates.",
  },
  {
    value: "equity",
    label: "Equity / ownership",
    blurb: "Investors receive an ownership stake in the business.",
  },
  {
    value: "project",
    label: "Project based",
    blurb: "Funding is tied to one project and the returns that project produces.",
  },
  {
    value: "financing",
    label: "Financing / repayment",
    blurb: "The amount is repaid over an agreed period on agreed terms.",
  },
  {
    value: "other",
    label: "Other arrangement",
    blurb: "Describe a different structure in your own words.",
  },
];

export const OPERATING_STATUSES = [
  { value: "operating", label: "Operating and generating revenue" },
  { value: "expanding", label: "Operating and expanding" },
  { value: "new_project", label: "New project or venture" },
  { value: "seasonal", label: "Seasonal operation" },
];

export const DOCUMENT_TYPES = [
  { value: "registration", label: "Business registration" },
  { value: "financials", label: "Financial statements" },
  { value: "performance", label: "Performance report" },
  { value: "photos", label: "Business photographs" },
  { value: "other", label: "Other supporting document" },
];

export const INTEREST_OPTIONS = [
  "Ready to invest",
  "Interested, need more information",
  "Comparing opportunities",
];

export const CONTACT_PREFERENCES = [
  { value: "platform", label: "Keep everything on New Owner" },
  { value: "email", label: "Share my email with the owner" },
  { value: "phone", label: "Share my phone number with the owner" },
];

const labelFrom = (list) => (value) => list.find((item) => item.value === value)?.label || "";

export const purposeLabel = labelFrom(FUNDING_PURPOSES);
export const structureLabel = labelFrom(INVESTMENT_STRUCTURES);
export const operatingStatusLabel = labelFrom(OPERATING_STATUSES);
export const documentTypeLabel = labelFrom(DOCUMENT_TYPES);

export const INVESTMENT_STATUS_META = {
  draft: { label: "Draft", className: "border-slate-200 bg-slate-100 text-slate-700" },
  pending: { label: "Pending review", className: "border-amber-200 bg-amber-50 text-amber-900" },
  published: { label: "Open for investment", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  rejected: { label: "Changes requested", className: "border-rose-200 bg-rose-50 text-rose-800" },
  suspended: { label: "Suspended", className: "border-rose-200 bg-rose-50 text-rose-900" },
  paused: { label: "Paused", className: "border-slate-200 bg-slate-50 text-slate-600" },
  funding_completed: { label: "Funding completed", className: "border-blue-200 bg-blue-50 text-blue-800" },
  removed: { label: "Removed", className: "border-slate-200 bg-slate-50 text-slate-500" },
};

export const INVESTMENT_INQUIRY_STATUS_META = {
  pending: { label: "Pending", className: "border-amber-200 bg-amber-50 text-amber-900" },
  viewed: { label: "Viewed", className: "border-sky-200 bg-sky-50 text-sky-900" },
  in_discussion: { label: "In discussion", className: "border-indigo-200 bg-indigo-50 text-indigo-900" },
  accepted: { label: "Accepted", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  declined: { label: "Declined", className: "border-rose-200 bg-rose-50 text-rose-800" },
  closed: { label: "Closed", className: "border-slate-200 bg-slate-50 text-slate-600" },
};

export const INVESTMENT_SORT_OPTIONS = [
  { value: "newest", label: "Recently added", sort: "-published_date" },
  { value: "amount_asc", label: "Investment amount: low to high", sort: "investment_required" },
  { value: "amount_desc", label: "Investment amount: high to low", sort: "-investment_required" },
];

export const EMPTY_INVESTMENT_FILTERS = {
  keyword: "",
  category: "",
  province: "",
  district: "",
  structure: "",
  purpose: "",
  minAmount: "",
  maxAmount: "",
  minInvestment: "",
};

export function buildInvestmentFilter(filters) {
  const query = { status: "published" };

  if (filters.keyword && filters.keyword.trim()) {
    const kw = filters.keyword.trim();
    query.$or = [
      { title: { $regex: kw, $options: "i" } },
      { business_name: { $regex: kw, $options: "i" } },
      { description: { $regex: kw, $options: "i" } },
      { location: { $regex: kw, $options: "i" } },
      { category: { $regex: kw, $options: "i" } },
      { funding_explanation: { $regex: kw, $options: "i" } },
    ];
  }

  if (filters.category) query.category = filters.category;
  if (filters.province) query.province = filters.province;
  if (filters.district) query.district = filters.district;
  if (filters.structure) query.structure = filters.structure;
  if (filters.purpose) query.funding_purpose = filters.purpose;

  const amount = {};
  if (filters.minAmount !== "" && filters.minAmount != null) amount.$gte = Number(filters.minAmount);
  if (filters.maxAmount !== "" && filters.maxAmount != null) amount.$lte = Number(filters.maxAmount);
  if (Object.keys(amount).length) query.investment_required = amount;

  if (filters.minInvestment !== "" && filters.minInvestment != null) {
    query.min_investment = { $lte: Number(filters.minInvestment) };
  }

  return query;
}

export const investmentSortFor = (value) =>
  INVESTMENT_SORT_OPTIONS.find((option) => option.value === value)?.sort || "-published_date";

export const countInvestmentFilters = countActiveFilters;

export const INVESTMENT_STEPS = [
  { key: "business", label: "Business" },
  { key: "requirements", label: "Funding" },
  { key: "structure", label: "Structure" },
  { key: "documents", label: "Documents" },
  { key: "review", label: "Review" },
];

const isBlank = (value) => value === undefined || value === null || String(value).trim() === "";

const positive = (value) => !isBlank(value) && Number(value) > 0;

/** @param {number} step @param {Record<string, unknown>} form @returns {Record<string,string>} */
export function validateInvestmentStep(step, form) {
  /** @type {Record<string,string>} */
  const errors = {};

  if (step === 0) {
    if (isBlank(form.title) || String(form.title).trim().length < 8) {
      errors.title = "Use a descriptive title of at least 8 characters.";
    }
    if (!form.category) errors.category = "Choose the industry that fits best.";
    if (!form.district) errors.district = "Choose the district where the business operates.";
    if (isBlank(form.description) || String(form.description).trim().length < 80) {
      errors.description = "Describe the business in at least 80 characters.";
    }
    if (isBlank(form.years_in_operation)) {
      errors.years_in_operation = "Enter how many years the business has operated.";
    } else if (Number(form.years_in_operation) < 0) {
      errors.years_in_operation = "Years in operation cannot be negative.";
    }
    if (!Array.isArray(form.photos) || form.photos.length === 0) {
      errors.photos = "Add at least one photograph of the business.";
    }
  }

  if (step === 1) {
    if (!positive(form.investment_required)) {
      errors.investment_required = "Enter the total amount you need to raise in LKR.";
    }
    if (!positive(form.min_investment)) {
      errors.min_investment = "Enter the smallest amount you will accept from one investor.";
    } else if (positive(form.investment_required) && Number(form.min_investment) > Number(form.investment_required)) {
      errors.min_investment = "The minimum cannot be higher than the total you need.";
    }
    if (!isBlank(form.max_investment)) {
      if (!positive(form.max_investment)) {
        errors.max_investment = "Enter a maximum amount above zero, or leave it empty.";
      } else if (positive(form.min_investment) && Number(form.max_investment) < Number(form.min_investment)) {
        errors.max_investment = "The maximum must be at least the minimum.";
      } else if (positive(form.investment_required) && Number(form.max_investment) > Number(form.investment_required)) {
        errors.max_investment = "The maximum cannot exceed the total you need.";
      }
    }
    if (!form.funding_purpose) errors.funding_purpose = "Choose what the funding is for.";
    if (isBlank(form.funding_explanation) || String(form.funding_explanation).trim().length < 40) {
      errors.funding_explanation = "Explain why the funding is needed (at least 40 characters).";
    }
    if (!isBlank(form.investors_accepted) && Number(form.investors_accepted) < 1) {
      errors.investors_accepted = "Enter at least one investor.";
    }
    if (!isBlank(form.funding_deadline)) {
      const deadline = new Date(String(form.funding_deadline));
      if (Number.isNaN(deadline.getTime())) {
        errors.funding_deadline = "Enter a valid date.";
      }
    }
  }

  if (step === 2) {
    if (!form.structure) {
      errors.structure = "Choose the investment arrangement you are offering.";
    } else if (form.structure === "profit_sharing") {
      if (!positive(form.profit_share_percentage) || Number(form.profit_share_percentage) > 100) {
        errors.profit_share_percentage = "Enter the proposed investor share between 0 and 100 percent.";
      }
      if (isBlank(form.profit_calculation_method)) {
        errors.profit_calculation_method = "Explain how profit will be calculated.";
      }
      if (isBlank(form.profit_distribution_frequency)) {
        errors.profit_distribution_frequency = "Say how often profit will be shared.";
      }
      if (isBlank(form.investment_duration)) {
        errors.investment_duration = "Enter the investment duration.";
      }
      if (isBlank(form.loss_sharing)) {
        errors.loss_sharing = "Describe how losses would be handled.";
      }
    } else if (form.structure === "equity") {
      if (!positive(form.ownership_percentage) || Number(form.ownership_percentage) > 100) {
        errors.ownership_percentage = "Enter the ownership offered between 0 and 100 percent.";
      }
      if (isBlank(form.shareholding_structure)) {
        errors.shareholding_structure = "Describe the shareholding structure after the investment.";
      }
      if (isBlank(form.exit_conditions)) {
        errors.exit_conditions = "Describe how an investor could exit.";
      }
    } else if (form.structure === "project") {
      if (!positive(form.project_budget)) errors.project_budget = "Enter the project budget.";
      if (!positive(form.project_investor_contribution)) {
        errors.project_investor_contribution = "Enter how much the investor contributes.";
      }
      if (!positive(form.project_profit_percentage) || Number(form.project_profit_percentage) > 100) {
        errors.project_profit_percentage = "Enter the proposed project profit share.";
      }
      if (isBlank(form.project_duration)) errors.project_duration = "Enter the project duration.";
      if (isBlank(form.project_profit_method)) {
        errors.project_profit_method = "Explain how project profit will be calculated.";
      }
    } else if (form.structure === "financing") {
      if (isBlank(form.repayment_period)) errors.repayment_period = "Enter the repayment period.";
      if (isBlank(form.repayment_schedule)) errors.repayment_schedule = "Describe the repayment schedule.";
      if (isBlank(form.financing_terms)) errors.financing_terms = "Describe the proposed financing terms.";
    } else if (form.structure === "other") {
      if (isBlank(form.structure_other) || String(form.structure_other).trim().length < 20) {
        errors.structure_other = "Describe the arrangement in at least 20 characters.";
      }
    }
  }

  return errors;
}

/** @param {Record<string, unknown>} form @returns {Record<string,string>} */
export function validateEntireInvestment(form) {
  /** @type {Record<string,string>} */
  let errors = {};
  for (let step = 0; step < 4; step += 1) {
    errors = { ...errors, ...validateInvestmentStep(step, form) };
  }
  return errors;
}

export const firstInvalidInvestmentStep = (form) => {
  for (let step = 0; step < 4; step += 1) {
    if (Object.keys(validateInvestmentStep(step, form)).length > 0) return step;
  }
  return 4;
};

export function structureSummary(item) {
  if (!item) return "";
  if (item.structure === "profit_sharing") {
    return item.profit_share_percentage
      ? `${item.profit_share_percentage}% profit share proposed`
      : "Profit sharing proposed";
  }
  if (item.structure === "equity") {
    return item.ownership_percentage
      ? `${item.ownership_percentage}% ownership offered`
      : "Equity investment";
  }
  if (item.structure === "project") {
    return item.project_profit_percentage
      ? `${item.project_profit_percentage}% project profit share`
      : "Project based investment";
  }
  if (item.structure === "financing") {
    return item.repayment_period ? `Repaid over ${item.repayment_period}` : "Repayment arrangement";
  }
  return "Custom arrangement";
}

export const INVESTMENT_RISK_DISCLOSURE = [
  "All investment information on this page is provided by the listing owner. New Owner does not audit, verify or endorse it.",
  "Proposed returns, profit shares and repayment terms are proposals only. They are not guarantees, projections or promises of any outcome.",
  "Any historical business performance shown is separate from the proposed investment terms and does not predict future results.",
  "You may lose part or all of the amount you invest. Always take independent legal, financial and tax advice before committing funds.",
  "New Owner is a discovery and introduction platform. It does not hold, transfer or manage investment funds and is not a party to any agreement.",
];