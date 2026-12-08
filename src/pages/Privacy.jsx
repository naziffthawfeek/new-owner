import React from "react";
import LegalPage from "@/components/common/LegalPage";
import { SUPPORT_EMAIL } from "@/lib/contact";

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
    heading: "Investment opportunities and risk",
    paragraphs: [
      "Investment opportunities are listed by business owners. New Owner does not audit, verify or endorse the figures, terms or claims in an opportunity. We do not hold, transfer or manage investment funds and we are not a party to any agreement between you and a listing owner.",
      "Proposed returns, profit shares and repayment terms are proposals only. They are not guarantees, projections or promises of any outcome, and any historical business performance shown is separate from the proposed terms and does not predict future results.",
      "You may lose part or all of the amount you invest. Take independent legal, financial and tax advice before committing funds.",
    ],
    bullets: [
      "Structure and return terms are set by the listing owner and are not an offer, a guarantee or a forecast of returns.",
      "Sending an inquiry does not create an investment or any agreement.",
      "Never send money or identity documents through the platform.",
      "Report a suspicious opportunity to our moderation team from the opportunity page.",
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
    heading: "Accepting this policy",
    paragraphs: [
      "When you log in or create an account you confirm that you have read and accept this policy. We record the date, time and email address of that acceptance for our records, and administrators can review those records.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      `For privacy questions or requests about your data, contact ${SUPPORT_EMAIL}. We aim to respond within ten working days.`,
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