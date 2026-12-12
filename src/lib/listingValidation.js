export const LISTING_STEPS = [
  { key: "basics", label: "Basics" },
  { key: "description", label: "Description" },
  { key: "financials", label: "Price" },
  { key: "operations", label: "Operations" },
  { key: "photos", label: "Photos" },
  { key: "review", label: "Review" },
];

const isBlank = (value) => value === undefined || value === null || String(value).trim() === "";

/** @param {number} step @param {Record<string, unknown>} form @returns {Record<string,string>} */
export function validateListingStep(step, form) {
  /** @type {Record<string,string>} */
  const errors = {};

  if (step === 0) {
    if (isBlank(form.title) || String(form.title).trim().length < 8) {
      errors.title = "Use a descriptive title of at least 8 characters.";
    }
    if (!form.category) errors.category = "Choose the category that fits best.";
    if (!form.district) errors.district = "Choose the district where the business operates.";
    if (!form.is_confidential && isBlank(form.business_name)) {
      errors.business_name = "Add the business name, or mark the listing confidential.";
    }
  }

  if (step === 1) {
    if (isBlank(form.description) || String(form.description).trim().length < 80) {
      errors.description = "Describe the business in at least 80 characters (about three sentences).";
    }
    if (isBlank(form.years_in_operation)) {
      errors.years_in_operation = "Enter how many years the business has operated.";
    } else if (Number(form.years_in_operation) < 0) {
      errors.years_in_operation = "Years in operation cannot be negative.";
    }
  }

  if (step === 2) {
    if (isBlank(form.asking_price)) {
      errors.asking_price = "Enter the asking price in LKR.";
    } else if (Number(form.asking_price) <= 0) {
      errors.asking_price = "Asking price must be greater than zero.";
    }
    if (form.financials_disclosed) {
      if (!isBlank(form.annual_revenue) && Number(form.annual_revenue) < 0) {
        errors.annual_revenue = "Revenue cannot be negative.";
      }
      if (!isBlank(form.annual_net_profit) && Number(form.annual_net_profit) < 0) {
        errors.annual_net_profit = "Profit cannot be negative. Use zero for break-even.";
      }
      if (!isBlank(form.monthly_expenses) && Number(form.monthly_expenses) < 0) {
        errors.monthly_expenses = "Expenses cannot be negative.";
      }
    }
  }

  if (step === 3) {
    if (!isBlank(form.employees_count) && Number(form.employees_count) < 0) {
      errors.employees_count = "Number of employees cannot be negative.";
    }
    if (form.inventory_included && !isBlank(form.inventory_value) && Number(form.inventory_value) < 0) {
      errors.inventory_value = "Inventory value cannot be negative.";
    }
  }

  if (step === 4) {
    if (!Array.isArray(form.photos) || form.photos.length === 0) {
      errors.photos = "Add at least one photograph of the business.";
    }
  }

  return errors;
}

/** @param {Record<string, unknown>} form @returns {Record<string,string>} */
export function validateEntireListing(form) {
  /** @type {Record<string,string>} */
  let errors = {};
  for (let step = 0; step < 5; step += 1) {
    errors = { ...errors, ...validateListingStep(step, form) };
  }
  return errors;
}

export const firstInvalidStep = (form) => {
  for (let step = 0; step < 5; step += 1) {
    if (Object.keys(validateListingStep(step, form)).length > 0) return step;
  }
  return 5;
};