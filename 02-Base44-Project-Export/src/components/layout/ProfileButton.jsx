import React from "react";
import { Link } from "react-router-dom";
import { User } from "lucide-react";

export default function ProfileButton() {
  return (
    <Link
      to="/profile"
      aria-label="My profile"
      className="press flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-white text-navy transition hover:border-navy/25"
    >
      <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
    </Link>
  );
}