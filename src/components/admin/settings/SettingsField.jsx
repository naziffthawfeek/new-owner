import React from "react";

export default function SettingsField({ label, hint, htmlFor, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-[12px] font-medium text-navy">
        {label}
      </label>
      {hint ? (
        <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{hint}</p>
      ) : null}
      <div className="mt-2">{children}</div>
    </div>
  );
}