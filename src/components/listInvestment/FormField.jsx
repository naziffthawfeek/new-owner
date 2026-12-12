import React from "react";

export function ErrorText({ children }) {
  if (!children) return null;
  return <p className="mt-1.5 text-[11.5px] text-rose-700">{children}</p>;
}

/**
 * @param {{
 *   label: React.ReactNode,
 *   htmlFor?: string,
 *   hint?: React.ReactNode,
 *   error?: React.ReactNode,
 *   required?: boolean,
 *   children: React.ReactNode
 * }} props
 */
export default function FormField({ label, htmlFor, hint, error, required, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-[12.5px] font-medium text-navy">
        {label}
        {required ? <span className="text-rose-600"> *</span> : null}
      </label>
      {hint ? (
        <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{hint}</p>
      ) : null}
      <div className="mt-2">{children}</div>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}