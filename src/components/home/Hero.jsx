import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowRight, ShieldCheck } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useCategories } from "@/hooks/useCategories";

export default function Hero({ listingCount }) {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const categories = useCategories();

  const submit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (category) params.set("category", category);
    navigate(`/explore${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <section className="relative overflow-hidden bg-navy text-sand">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(900px 420px at 12% -10%, rgba(194,165,102,0.18), transparent 65%)",
        }}
        aria-hidden="true"
      />
      <div className="container-page relative grid gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.18em] text-gold-500">
            <ShieldCheck className="h-3 w-3" strokeWidth={1.8} />
            Sri Lanka's business acquisition marketplace
          </p>

          <h1 className="mt-6 font-display text-[34px] leading-[1.08] text-sand sm:text-[46px] lg:text-[54px]">
            Find the right business.
            <br />
            <span className="text-gold-500">Write its next chapter.</span>
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-sand/70">
            Explore established, operating businesses for sale across every district — from cafés in
            Colombo to manufacturing plants in Gampaha. Review seller-provided details and speak with
            owners privately.
          </p>

          <form
            onSubmit={submit}
            className="mt-8 flex flex-col gap-2 rounded-lg bg-white p-2 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.55)] sm:flex-row sm:items-center"
            role="search"
          >
            <div className="flex flex-1 items-center gap-2 px-3">
              <Search className="h-4 w-4 shrink-0 text-navy/40" strokeWidth={1.8} />
              <label htmlFor="hero-search" className="sr-only">
                Search businesses
              </label>
              <input
                id="hero-search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Bakery, supermarket, software company…"
                className="w-full border-0 bg-transparent py-2.5 text-[14px] text-navy placeholder:text-navy/40 focus:outline-none"
              />
            </div>
            <div className="hidden h-7 w-px bg-border sm:block" />
            <label htmlFor="hero-category" className="sr-only">
              Category
            </label>
            <select
              id="hero-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="rounded-md border-0 bg-transparent px-3 py-2.5 text-[13.5px] text-navy/80 focus:outline-none sm:w-[190px]"
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-navy px-5 py-3 text-[13.5px] font-medium text-sand transition hover:bg-navy-800"
            >
              Search
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 text-[12px] text-sand/55">
            <span>
              <strong className="font-semibold text-sand">{listingCount ?? "—"}</strong> published listings
            </span>
            <span>All 25 districts</span>
            <span>Reviewed before publication</span>
          </div>
        </div>

        <div className="relative hidden lg:block">
          <div className="absolute -left-3 -top-3 h-full w-full rounded-lg border border-gold-500/40" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-lg">
            <Image
              src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80"
              alt="Interior of a café business listed for sale"
              className="h-[420px] w-full object-cover"
            />
          </div>
          <div className="absolute bottom-6 left-6 right-6 rounded-md border border-white/10 bg-navy-950/90 p-4 backdrop-blur">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold-500">
              Why New Owner
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-sand/80">
              A focused marketplace for operating enterprises — not general classifieds. Listings are
              structured around the details buyers actually assess.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}