import React from "react";
import { Link } from "react-router-dom";

export default function PrivacyConsent({ id = "privacy-consent", checked, onChange }) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border bg-sand/50 p-3 text-[12px] leading-relaxed text-navy/75"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-navy"
      />
      <span>
        I have read and accept the{" "}
        <Link
          to="/privacy"
          target="_blank"
          rel="noreferrer"
          onClick={(event) => event.stopPropagation()}
          className="font-medium text-navy underline underline-offset-4"
        >
          Privacy Policy
        </Link>
        , including how my information is used.
      </span>
    </label>
  );
}