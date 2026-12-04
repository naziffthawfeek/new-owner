export const TABLES = [
  {
    table: "business_listings",
    entity: "BusinessListing",
    columns: {
      title: "text",
      business_name: "text",
      is_confidential: "boolean",
      category: "text",
      subcategory: "text",
      description: "text",
      province: "text",
      district: "text",
      location: "text",
      asking_price: "numeric",
      price_negotiable: "boolean",
      years_in_operation: "numeric",
      reason_for_selling: "text",
      annual_revenue: "numeric",
      revenue_period: "text",
      annual_net_profit: "numeric",
      profit_period: "text",
      monthly_expenses: "numeric",
      financials_disclosed: "boolean",
      assets_included: "text",
      inventory_included: "boolean",
      inventory_value: "numeric",
      employees_count: "numeric",
      website: "text",
      registration_number: "text",
      photos: "jsonb",
      status: "text",
      verification_status: "text",
      featured: "boolean",
      is_demo: "boolean",
      admin_notes: "text",
      moderation_reason: "text",
      published_date: "timestamptz",
    },
  },
  {
    table: "investment_opportunities",
    entity: "InvestmentOpportunity",
    columns: {
      title: "text",
      business_name: "text",
      business_listing_id: "text",
      is_confidential: "boolean",
      category: "text",
      subcategory: "text",
      description: "text",
      province: "text",
      district: "text",
      location: "text",
      operating_status: "text",
      years_in_operation: "numeric",
      website: "text",
      logo_url: "text",
      photos: "jsonb",
      investment_required: "numeric",
      min_investment: "numeric",
      max_investment: "numeric",
      funding_purpose: "text",
      funding_explanation: "text",
      investors_accepted: "numeric",
      funding_deadline: "date",
      structure: "text",
      structure_other: "text",
      profit_share_percentage: "numeric",
      profit_calculation_method: "text",
      profit_distribution_frequency: "text",
      investment_duration: "text",
      loss_sharing: "text",
      profit_conditions: "text",
      ownership_percentage: "numeric",
      company_valuation: "numeric",
      shareholding_structure: "text",
      dividend_policy: "text",
      exit_conditions: "text",
      project_budget: "numeric",
      project_investor_contribution: "numeric",
      project_profit_percentage: "numeric",
      project_duration: "text",
      project_profit_method: "text",
      project_risk_arrangement: "text",
      repayment_period: "text",
      repayment_schedule: "text",
      financing_terms: "text",
      collateral_details: "text",
      status: "text",
      featured: "boolean",
      listing_tier: "text",
      admin_notes: "text",
      moderation_reason: "text",
      published_date: "timestamptz",
      funding_completed_date: "timestamptz",
    },
  },
  {
    table: "inquiries",
    entity: "Inquiry",
    columns: {
      listing_id: "text",
      listing_title: "text",
      kind: "text",
      listing_owner_id: "text",
      buyer_id: "text",
      buyer_name: "text",
      buyer_email: "text",
      subject: "text",
      message: "text",
      status: "text",
      last_activity: "timestamptz",
      last_message_preview: "text",
      owner_unread: "boolean",
      buyer_unread: "boolean",
    },
  },
  {
    table: "messages",
    entity: "Message",
    columns: {
      inquiry_id: "text",
      listing_id: "text",
      sender_id: "text",
      sender_name: "text",
      body: "text",
      buyer_id: "text",
      listing_owner_id: "text",
    },
  },
  {
    table: "investment_inquiries",
    entity: "InvestmentInquiry",
    columns: {
      investment_id: "text",
      investment_title: "text",
      owner_id: "text",
      investor_id: "text",
      investor_name: "text",
      investor_email: "text",
      proposed_amount: "numeric",
      interest: "text",
      message: "text",
      contact_preference: "text",
      contact_phone: "text",
      status: "text",
      owner_notes: "text",
      chat_inquiry_id: "text",
    },
  },
  {
    table: "investment_documents",
    entity: "InvestmentDocument",
    columns: {
      investment_id: "text",
      owner_id: "text",
      name: "text",
      file_uri: "text",
      doc_type: "text",
      notes: "text",
    },
  },
  {
    table: "saved_listings",
    entity: "SavedListing",
    columns: {
      listing_id: "text",
      listing_title: "text",
      listing_slug_hint: "text",
      user_id: "text",
      kind: "text",
    },
  },
  {
    table: "reports",
    entity: "Report",
    columns: {
      listing_id: "text",
      listing_title: "text",
      kind: "text",
      reporter_id: "text",
      reporter_email: "text",
      reason: "text",
      details: "text",
      status: "text",
      admin_notes: "text",
    },
  },
  {
    table: "notifications",
    entity: "Notification",
    columns: {
      user_id: "text",
      title: "text",
      body: "text",
      link: "text",
      type: "text",
      read: "boolean",
    },
  },
  {
    table: "policy_acceptances",
    entity: "PolicyAcceptance",
    columns: {
      user_id: "text",
      user_email: "text",
      accepted_at: "timestamptz",
      policy_version: "text",
      source: "text",
    },
  },
  {
    table: "public_profiles",
    entity: "PublicProfile",
    columns: {
      username: "text",
      username_lower: "text",
      display_name: "text",
      avatar_url: "text",
      bio: "text",
      location: "text",
      contact_preference: "text",
    },
  },
  {
    table: "verification_requests",
    entity: "VerificationRequest",
    columns: {
      listing_id: "text",
      listing_title: "text",
      user_id: "text",
      business_name: "text",
      registration_number: "text",
      contact_phone: "text",
      evidence_file_uri: "text",
      notes: "text",
      status: "text",
      admin_notes: "text",
    },
  },
  {
    table: "categories",
    entity: "Category",
    columns: {
      name: "text",
      slug: "text",
      description: "text",
      icon: "text",
      order: "numeric",
      active: "boolean",
      subcategories: "jsonb",
    },
  },
  {
    table: "platform_settings",
    entity: "PlatformSetting",
    columns: {
      key: "text",
      site_name: "text",
      tagline: "text",
      support_email: "text",
      support_phone: "text",
      auto_approve_listings: "boolean",
      require_verification: "boolean",
      featured_slots: "numeric",
      max_photos: "numeric",
      listing_expiry_days: "numeric",
      announcement_enabled: "boolean",
      announcement_text: "text",
    },
  },
];

export const COMMON_COLUMNS = {
  id: "text primary key",
  created_date: "timestamptz",
  updated_date: "timestamptz",
  created_by_id: "text",
  synced_at: "timestamptz",
};

export function buildSchemaSql() {
  return TABLES.map(({ table, columns }) => {
    const definitions = [
      ...Object.entries(COMMON_COLUMNS).map(([name, type]) => `"${name}" ${type}`),
      ...Object.entries(columns).map(([name, type]) => `"${name}" ${type}`),
    ];
    return `create table if not exists public."${table}" (${definitions.join(", ")});`;
  }).join("\n");
}

export function toRow(record, columns) {
  const row = {};
  for (const name of Object.keys(COMMON_COLUMNS)) {
    row[name] = record[name] ?? null;
  }
  row.synced_at = new Date().toISOString();
  for (const [name, type] of Object.entries(columns)) {
    const value = record[name];
    if (value === undefined || value === null || value === "") {
      row[name] = null;
      continue;
    }
    if (type === "numeric") {
      const num = Number(value);
      row[name] = Number.isFinite(num) ? num : null;
    } else if (type === "boolean") {
      row[name] = Boolean(value);
    } else {
      row[name] = value;
    }
  }
  return row;
}