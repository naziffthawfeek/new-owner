import React from "react";

export default function AmbientBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -left-24 -top-32 h-[20rem] w-[20rem] rounded-full bg-gold-100/80 blur-[90px]" />
      <div className="absolute -right-28 top-1/4 h-[24rem] w-[24rem] rounded-full bg-gold-500/20 blur-[110px]" />
      <div className="absolute -bottom-32 left-[15%] h-[22rem] w-[22rem] rounded-full bg-navy/10 blur-[100px]" />
    </div>
  );
}