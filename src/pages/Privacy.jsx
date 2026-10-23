import React from "react";
import LegalPage from "@/components/common/LegalPage";

const sections = [
  {
    heading: "Information we collect",
    paragraphs: [
      "When you create an account we collect your email address and the display name, username and contact preferences you choose to provide. If you list a business, we store the listing details you submit, including optional financial information and photographs.",
    ],
    bullets: [
      "Account data: email, display name, username, optional phone number, profile photo and bio.",
      "Listing data: business details, asking price, optional financials, location at district level, and photographs you upload.",
      "Verification data: business registration information and evidence documents you submit for review.",
      "Activity data: saved businesses, inquiries and messages you send, and notifications created for you.",
    ],
  },
  {
    heading: "How we use your information",
    paragraphs: [
      "We use your information to operate the marketplace: to authenticate you, publish listings you submit for review, deliver inquiries to the right recipient, and allow moderators to review listings, reports and verification requests.",
      "We do not sell personal information, and we do not use your private contact details for third-party marketing.",
    ],
  },
  {
    heading: "What other people can see",
    paragraphs: [
      "Published listings are visible to anyone, including visitors who are not signed in. Confidential listings hide the business name. Contact details are never included in public listing data.",
      "Inquiries and messages are visible only to the two participants in that conversation. Saved businesses are visible only to the account that saved them. Verification evidence and private documents are visible only to you and to authorised moderators.",
    ],
  },
  {
    heading: "Access controls",
    paragraphs: [
      "Access to records is enforced at the database layer, not only by hiding buttons in the interface. A signed-in user can only read and edit records they own or participate in, and administrative operations are limited to accounts with the administrator role.",
    ],
  },
  {
    heading: "Data retention and deletion",
    paragraphs: [
      "Listing data is retained while your listing exists. You can request removal of a listing from your dashboard. Account deletion requests can be sent to the contact address below; records required for moderation or legal purposes may be retained for a limited period.",
    ],
  },
  {
    heading: "Cookies and sessions",
    paragraphs: [
      "We use the minimum browser storage required to keep you signed in and to remember your session. We do not run advertising trackers on listing pages.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      "For privacy questions or requests about your data, contact hello@newowner.lk. We aim to respond within ten working days.",
    ],
  },
];

export default function Privacy() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated="October 2026"
      intro="This policy explains what New Owner collects, why we collect it, and who can see it. It applies to the marketplace, your account, and every listing you create."
      sections={sections}
    />
  );
}