import React from "react";
import LegalPage from "@/components/common/LegalPage";
import { SUPPORT_EMAIL } from "@/lib/contact";

const sections = [
  {
    heading: "Using New Owner",
    paragraphs: [
      "New Owner is a marketplace where owners of existing businesses in Sri Lanka can present them for sale, and where prospective buyers can discover and inquire about them. Sample listings on the home page are public. A free account is required to browse the full marketplace, save businesses, contact sellers, or publish a listing.",
      "You must provide accurate account information and keep your credentials secure. You are responsible for activity carried out through your account.",
    ],
  },
  {
    heading: "Seller responsibilities",
    paragraphs: [
      "Sellers are solely responsible for the accuracy of their listings, including business descriptions, asking prices, and any revenue, profit, expense or employee figures they choose to disclose. You must have the authority to offer the business for sale.",
    ],
    bullets: [
      "Do not publish financial figures you cannot support with records.",
      "Do not include identity documents, bank statements or private contact details in public listing fields.",
      "Update or pause your listing promptly if the business is no longer available.",
    ],
  },
  {
    heading: "Review and moderation",
    paragraphs: [
      "Every submitted listing enters a pending-review state. Moderators may approve, request changes, reject, suspend or remove a listing. Approved listings can later be suspended if they breach these terms or attract credible reports.",
      "Moderation is a policy and completeness check. It is not an audit, valuation or endorsement of a business or its figures.",
    ],
  },
  {
    heading: "Verification labels",
    paragraphs: [
      "A verification label indicates that a seller submitted business documentation and that a moderator reviewed it. It does not confirm trading performance, ownership title, debts, liabilities or regulatory compliance. Buyers must conduct their own due diligence.",
    ],
  },
  {
    heading: "No transactions through the platform",
    paragraphs: [
      "New Owner does not process payments, hold funds in escrow, or complete transactions. Any agreement, deposit, payment or transfer is made directly between buyer and seller at their own risk. We are not a party to those arrangements.",
    ],
  },
  {
    heading: "Inquiries and conduct",
    paragraphs: [
      "Inquiries must relate to the listed business. Harassment, misrepresentation, attempts to obtain another user's private data, and unsolicited marketing are prohibited. Conversations may be reviewed by moderators when a report is submitted.",
    ],
  },
  {
    heading: "Reports",
    paragraphs: [
      "Any user can report a listing or a suspicious interaction. Reports are reviewed by administrators, who may suspend listings or restrict accounts. Knowingly false reports are themselves a breach of these terms.",
    ],
  },
  {
    heading: "Limitation of liability",
    paragraphs: [
      "The marketplace is provided on an 'as is' basis. To the extent permitted by law, New Owner is not liable for losses arising from reliance on seller-provided information, from negotiations or transactions between users, or from interruptions to the service.",
    ],
  },
  {
    heading: "Changes and contact",
    paragraphs: [
      `We may update these terms as the marketplace develops; the date above reflects the current version. Questions can be sent to ${SUPPORT_EMAIL}.`,
    ],
  },
];

export default function Terms() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      updated="October 2026"
      intro="These terms govern your use of New Owner, including browsing listings, maintaining an account, and publishing a business for sale."
      sections={sections}
    />
  );
}