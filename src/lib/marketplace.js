export const CATEGORIES = [
  {
    name: "Restaurants and Cafés",
    slug: "restaurants-cafes",
    icon: "utensils",
    blurb: "Cafés, restaurants, bakeries and food service",
    subcategories: ["Restaurant", "Café", "Bakery", "Catering", "Cloud kitchen"],
  },
  {
    name: "Retail and Supermarkets",
    slug: "retail-supermarkets",
    icon: "shopping-cart",
    blurb: "Shops, supermarkets and specialty retail",
    subcategories: ["Supermarket", "Grocery", "Clothing", "Electronics", "Pharmacy"],
  },
  {
    name: "Hotels and Hospitality",
    slug: "hotels-hospitality",
    icon: "hotel",
    blurb: "Hotels, villas, guest houses and tourism",
    subcategories: ["Hotel", "Guest house", "Villa", "Homestay", "Travel agency"],
  },
  {
    name: "Manufacturing",
    slug: "manufacturing",
    icon: "factory",
    blurb: "Production, processing and light industry",
    subcategories: ["Food production", "Garments", "Furniture", "Packaging", "Light industry"],
  },
  {
    name: "Wholesale and Distribution",
    slug: "wholesale-distribution",
    icon: "truck",
    blurb: "Wholesalers, agents and distribution networks",
    subcategories: ["FMCG distribution", "Wholesale", "Import and export", "Agency"],
  },
  {
    name: "Agriculture and Farming",
    slug: "agriculture-farming",
    icon: "sprout",
    blurb: "Plantations, livestock, agri processing",
    subcategories: ["Plantation", "Livestock", "Poultry", "Agri processing", "Aquaculture"],
  },
  {
    name: "Education and Training",
    slug: "education-training",
    icon: "graduation-cap",
    blurb: "Schools, tuition centres and training",
    subcategories: ["Tuition centre", "International school", "Vocational", "Skills training"],
  },
  {
    name: "Healthcare and Wellness",
    slug: "healthcare-wellness",
    icon: "heart-pulse",
    blurb: "Clinics, labs, pharmacies and wellness",
    subcategories: ["Clinic", "Laboratory", "Pharmacy", "Physiotherapy", "Gym and fitness"],
  },
  {
    name: "Beauty and Personal Care",
    slug: "beauty-personal-care",
    icon: "scissors",
    blurb: "Salons, spas and personal care brands",
    subcategories: ["Salon", "Spa", "Barber", "Cosmetics brand", "Bridal studio"],
  },
  {
    name: "Construction and Property Services",
    slug: "construction-property",
    icon: "hard-hat",
    blurb: "Contractors, materials and property services",
    subcategories: ["Contractor", "Building materials", "Property services", "Interior fit-out"],
  },
  {
    name: "IT and Software",
    slug: "it-software",
    icon: "code",
    blurb: "Software, IT services and digital products",
    subcategories: ["Software product", "IT services", "Web agency", "Support and hardware"],
  },
  {
    name: "E-commerce and Online Businesses",
    slug: "ecommerce-online",
    icon: "shopping-bag",
    blurb: "Online stores, brands and digital businesses",
    subcategories: ["Online store", "D2C brand", "Marketplace", "Subscription business"],
  },
  {
    name: "Professional Services",
    slug: "professional-services",
    icon: "briefcase",
    blurb: "Accounting, legal, consulting and agencies",
    subcategories: ["Accounting", "Legal", "Consulting", "Marketing agency"],
  },
  {
    name: "Transport and Logistics",
    slug: "transport-logistics",
    icon: "ship",
    blurb: "Fleets, courier, freight and warehousing",
    subcategories: ["Fleet operations", "Courier", "Freight forwarding", "Warehousing"],
  },
  {
    name: "Franchises",
    slug: "franchises",
    icon: "store",
    blurb: "Established franchise outlets and networks",
    subcategories: ["Food franchise", "Retail franchise", "Service franchise"],
  },
  {
    name: "Other Businesses",
    slug: "other",
    icon: "package",
    blurb: "Other operating businesses and enterprises",
    subcategories: ["Other"],
  },
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

export const DISTRICTS = [
  { name: "Colombo", province: "Western" },
  { name: "Gampaha", province: "Western" },
  { name: "Kalutara", province: "Western" },
  { name: "Kandy", province: "Central" },
  { name: "Matale", province: "Central" },
  { name: "Nuwara Eliya", province: "Central" },
  { name: "Galle", province: "Southern" },
  { name: "Matara", province: "Southern" },
  { name: "Hambantota", province: "Southern" },
  { name: "Jaffna", province: "Northern" },
  { name: "Kilinochchi", province: "Northern" },
  { name: "Mannar", province: "Northern" },
  { name: "Mullaitivu", province: "Northern" },
  { name: "Vavuniya", province: "Northern" },
  { name: "Trincomalee", province: "Eastern" },
  { name: "Batticaloa", province: "Eastern" },
  { name: "Ampara", province: "Eastern" },
  { name: "Kurunegala", province: "North Western" },
  { name: "Puttalam", province: "North Western" },
  { name: "Anuradhapura", province: "North Central" },
  { name: "Polonnaruwa", province: "North Central" },
  { name: "Badulla", province: "Uva" },
  { name: "Monaragala", province: "Uva" },
  { name: "Ratnapura", province: "Sabaragamuwa" },
  { name: "Kegalle", province: "Sabaragamuwa" },
];

export const PROVINCES = [
  "Western",
  "Central",
  "Southern",
  "Northern",
  "Eastern",
  "North Western",
  "North Central",
  "Uva",
  "Sabaragamuwa",
];

export const provinceForDistrict = (district) =>
  DISTRICTS.find((d) => d.name === district)?.province || "";

export const districtsForProvince = (province) =>
  DISTRICTS.filter((d) => d.province === province).map((d) => d.name);

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest listings", sort: "-published_date" },
  { value: "price_asc", label: "Price: low to high", sort: "asking_price" },
  { value: "price_desc", label: "Price: high to low", sort: "-asking_price" },
];

export const EMPTY_FILTERS = {
  keyword: "",
  category: "",
  province: "",
  district: "",
  minPrice: "",
  maxPrice: "",
  minYears: "",
  profitable: false,
  verified: false,
};

export function buildListingFilter(filters) {
  const query = { status: "published" };

  if (filters.keyword && filters.keyword.trim()) {
    const kw = filters.keyword.trim();
    query.$or = [
      { title: { $regex: kw, $options: "i" } },
      { business_name: { $regex: kw, $options: "i" } },
      { description: { $regex: kw, $options: "i" } },
      { location: { $regex: kw, $options: "i" } },
      { category: { $regex: kw, $options: "i" } },
      { subcategory: { $regex: kw, $options: "i" } },
    ];
  }

  if (filters.category) query.category = filters.category;
  if (filters.province) query.province = filters.province;
  if (filters.district) query.district = filters.district;

  const price = {};
  if (filters.minPrice !== "" && filters.minPrice != null) price.$gte = Number(filters.minPrice);
  if (filters.maxPrice !== "" && filters.maxPrice != null) price.$lte = Number(filters.maxPrice);
  if (Object.keys(price).length) query.asking_price = price;

  if (filters.minYears !== "" && filters.minYears != null) {
    query.years_in_operation = { $gte: Number(filters.minYears) };
  }
  if (filters.profitable) query.annual_net_profit = { $gt: 0 };
  if (filters.verified) query.verification_status = "verified";

  return query;
}

export function sortFor(value) {
  return SORT_OPTIONS.find((s) => s.value === value)?.sort || "-published_date";
}

export function countActiveFilters(filters) {
  return Object.entries(filters).reduce((count, [key, value]) => {
    if (key === "keyword") return count;
    if (typeof value === "boolean") return value ? count + 1 : count;
    return value ? count + 1 : count;
  }, 0);
}

export const formatLKR = (value) => {
  if (value === null || value === undefined || value === "") return "Not disclosed";
  return `LKR ${new Intl.NumberFormat("en-LK", { maximumFractionDigits: 0 }).format(value)}`;
};

export const formatCompactLKR = (value) => {
  if (value === null || value === undefined || value === "") return "Price on request";
  if (value >= 1e9) return `LKR ${Number((value / 1e9).toFixed(2)).toString()}B`;
  if (value >= 1e6) return `LKR ${Number((value / 1e6).toFixed(2)).toString()}M`;
  if (value >= 1e3) return `LKR ${Number((value / 1e3).toFixed(0)).toString()}K`;
  return `LKR ${value}`;
};

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export const timeAgo = (value) => {
  if (!value) return "";
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return formatDate(value);
};

export const STATUS_META = {
  draft: { label: "Draft", className: "border-slate-200 bg-slate-100 text-slate-700" },
  pending: { label: "Pending review", className: "border-amber-200 bg-amber-50 text-amber-900" },
  published: { label: "Published", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  rejected: { label: "Changes requested", className: "border-rose-200 bg-rose-50 text-rose-800" },
  suspended: { label: "Suspended", className: "border-rose-200 bg-rose-50 text-rose-900" },
  paused: { label: "Paused", className: "border-slate-200 bg-slate-50 text-slate-600" },
  removed: { label: "Removed", className: "border-slate-200 bg-slate-50 text-slate-500" },
};

export const VERIFICATION_META = {
  unverified: { label: "Not verified", className: "border-slate-200 bg-slate-50 text-slate-600" },
  pending: { label: "Verification in review", className: "border-amber-200 bg-amber-50 text-amber-900" },
  verified: { label: "Verification reviewed", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  declined: { label: "Verification declined", className: "border-slate-200 bg-slate-50 text-slate-600" },
};

export const INQUIRY_STATUS_META = {
  new: { label: "New", className: "border-amber-200 bg-amber-50 text-amber-900" },
  responded: { label: "Responded", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  closed: { label: "Closed", className: "border-slate-200 bg-slate-50 text-slate-600" },
};

export const REPORT_REASONS = [
  "Suspected fraudulent listing",
  "Misleading financial information",
  "Business no longer available",
  "Duplicate listing",
  "Abusive or inappropriate messages",
  "Other concern",
];

export const REPORT_STATUS_META = {
  open: { label: "Open", className: "border-amber-200 bg-amber-50 text-amber-900" },
  resolved: { label: "Resolved", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  dismissed: { label: "Dismissed", className: "border-slate-200 bg-slate-50 text-slate-600" },
};

export const FINANCIAL_DISCLAIMER =
  "Financial and operational information is provided by the seller. New Owner does not audit revenue, profit or expense figures. Independently verify all information, including through your own accountant and legal adviser, before acquiring a business.";