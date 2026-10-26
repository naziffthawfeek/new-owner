import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowRight, ShieldCheck } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useCategories } from "@/hooks/useCategories";

export default function Hero({ listingCount }) {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [showVisual, setShowVisual] = useState(false);
  const categories = useCategories();

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setShowVisual(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const submit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (category) params.set("category", category);
    navigate(`/explore${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <section className="relative isolate overflow-hidden bg-navy text-sand">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(700px 360px at 12% -10%, rgba(194,165,102,0.22), transparent 65%), radial-gradient(620px 340px at 92% 112%, rgba(42,78,109,0.6), transparent 72%)",
        }}
        aria-hidden="true"
      />
      <div className="container-page relative grid gap-8 py-10 sm:gap-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
        <div className="animate-fade-up">
          <p className="glass-dark inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-full px-3 py-1.5 text-[9.5px] font-medium uppercase leading-tight tracking-[0.12em] text-gold-500 sm:text-[10.5px] sm:tracking-[0.16em]">
            <ShieldCheck className="h-3 w-3 shrink-0" strokeWidth={1.8} />
            <span className="min-w-0">Sri Lanka's business acquisition marketplace</span>
          </p>

          <h1 className="mt-5 font-display text-[30px] leading-[1.1] text-sand sm:mt-6 sm:text-[44px] lg:text-[54px]">
            Find the right business.
            <br />
            <span className="text-gold-500">Write its next chapter.</span>
          </h1>

          <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-sand/70 sm:mt-5 sm:text-[15px]">
            Explore established, operating businesses for sale across every district — from cafés in
            Colombo to manufacturing plants in Gampaha. Review seller-provided details and speak with
            owners privately.
          </p>

          <form
            onSubmit={submit}
            role="search"
            className="glass-dark mt-6 flex flex-col gap-2 rounded-2xl p-2 sm:mt-8 sm:flex-row sm:items-center sm:rounded-xl"
          >
            <div className="flex flex-1 items-center gap-2 px-3">
              <Search className="h-4 w-4 shrink-0 text-sand/50" strokeWidth={1.8} />
              <label htmlFor="hero-search" className="sr-only">
                Search businesses
              </label>
              <input
                id="hero-search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Bakery, supermarket, software company…"
                className="w-full border-0 bg-transparent py-3 text-[14px] text-sand placeholder:text-sand/45 focus:outline-none sm:py-2.5"
              />
            </div>
            <div className="hidden h-7 w-px bg-white/15 sm:block" />
            <label htmlFor="hero-category" className="sr-only">
              Category
            </label>
            <select
              id="hero-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="rounded-xl border-0 bg-transparent px-3 py-3 text-[14px] text-sand/90 focus:outline-none sm:w-[190px] sm:py-2.5 sm:text-[13.5px]"
            >
              <option value="" className="text-navy">
                All categories
              </option>
              {categories.map((item) => (
                <option key={item.name} value={item.name} className="text-navy">
                  {item.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="group press inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-3.5 text-[14px] font-medium text-navy transition duration-300 hover:bg-gold-100 hover:shadow-[0_18px_40px_-18px_rgba(194,165,102,0.8)] sm:w-auto sm:py-3 sm:text-[13.5px]"
            >
              Search
              <ArrowRight className="h-3.5 w-3.5 transition duration-300 group-hover:translate-x-0.5" />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-sand/60 sm:gap-x-8 sm:text-[12px]">
            <span>
              <strong className="font-semibold text-gold-500 sm:text-sand">{listingCount ?? "—"}</strong>{" "}
              published listings
            </span>
            <span>All 25 districts</span>
            <span>Reviewed before publication</span>
          </div>

          <div className="glass-dark mt-6 rounded-2xl p-4 lg:hidden">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold-500">
              Why New Owner
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-sand/80">
              A focused marketplace for operating enterprises — not general classifieds. Listings are
              structured around the details buyers actually assess.
            </p>
          </div>
        </div>

        {showVisual ? (
          <div className="relative">
            <div
              className="absolute -left-3 -top-3 h-full w-full rounded-2xl border border-gold-500/40"
              aria-hidden="true"
            />
            <div className="group relative overflow-hidden rounded-2xl">
              <Image
                src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80"
                alt="Interior of a café business listed for sale"
                className="h-[420px] w-full object-cover transition duration-700 group-hover:scale-[1.04]"
              />
            </div>
            <div className="glass-dark absolute bottom-6 left-6 right-6 rounded-2xl p-4">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold-500">
                Why New Owner
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-sand/80">
                A focused marketplace for operating enterprises — not general classifieds. Listings are
                structured around the details buyers actually assess.
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}