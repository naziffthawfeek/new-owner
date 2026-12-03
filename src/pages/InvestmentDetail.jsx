import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  CalendarClock,
  ChevronRight,
  Coins,
  FileText,
  MapPin,
  Percent,
  TrendingUp,
  Users,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { formatLKR, formatDate, timeAgo, CATEGORIES } from "@/lib/marketplace";
import {
  INVESTMENT_RISK_DISCLOSURE,
  INVESTMENT_STATUS_META,
  documentTypeLabel,
  operatingStatusLabel,
  purposeLabel,
  structureLabel,
} from "@/lib/investments";
import CategoryIcon from "@/components/common/CategoryIcon";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
import ListingGallery from "@/components/listings/ListingGallery";
import InquiryDialog from "@/components/listings/InquiryDialog";
import ReportDialog from "@/components/listings/ReportDialog";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import InvestmentSidebar from "@/components/investments/InvestmentSidebar";
import InvestmentStructureDetails from "@/components/investments/InvestmentStructureDetails";
import InvestmentInquiryDialog from "@/components/investments/InvestmentInquiryDialog";
import InvestmentCard from "@/components/investments/InvestmentCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const money = (value) =>
  value === null || value === undefined || value === "" ? "To be discussed" : formatLKR(value);

function Fact({ label, value, icon: Icon }) {
  if (!value) return null;
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
        {Icon ? <Icon className="h-3.5 w-3.5" strokeWidth={1.6} /> : null}
        {label}
      </p>
      <p className="mt-1.5 break-words font-display text-[16px] leading-snug text-navy">{value}</p>
    </div>
  );
}

export default function InvestmentDetail() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [investment, setInvestment] = useState(null);
  const [state, setState] = useState("loading");
  const [related, setRelated] = useState([]);
  const [ownerProfile, setOwnerProfile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [messageOpen, setMessageOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setState("loading");

    base44.entities.InvestmentOpportunity.get(id)
      .then(async (record) => {
        if (!active) return;
        if (!record) {
          setState("unavailable");
          return;
        }
        setInvestment(record);
        setState("ready");
        const [relatedPage, profilePage] = await Promise.all([
          base44.entities.InvestmentOpportunity.filter(
            { status: "published", category: record.category },
            { sort: "-published_date", limit: 4 }
          ),
          base44.entities.PublicProfile.filter({ created_by_id: record.created_by_id }, { limit: 1 }),
        ]);
        if (!active) return;
        setRelated((relatedPage?.items || []).filter((item) => item.id !== id).slice(0, 3));
        setOwnerProfile(profilePage?.items?.[0] || null);
      })
      .catch((error) => {
        console.error(error);
        if (!active) return;
        setState((previous) => (previous === "ready" ? "ready" : "unavailable"));
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (state !== "unavailable") return undefined;
    const meta = document.createElement("meta");
    meta.name = "prerender-status-code";
    meta.content = "404";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [state]);

  const isOwner = isAuthenticated && investment && user?.id === investment.created_by_id;
  const canSeeDocuments = isOwner || user?.role === "admin";

  useEffect(() => {
    if (!investment || !canSeeDocuments) {
      setDocuments([]);
      return;
    }
    base44.entities.InvestmentDocument.filter(
      { investment_id: investment.id },
      { sort: "-created_date", limit: 20 }
    )
      .then((page) => setDocuments(page?.items || []))
      .catch((error) => console.error(error));
  }, [investment?.id, canSeeDocuments]);

  const openDocument = async (doc) => {
    try {
      const result = await base44.integrations.Core.CreateFileSignedUrl({
        file_uri: doc.file_uri,
        expires_in: 300,
      });
      if (result?.signed_url) window.open(result.signed_url, "_blank", "noopener");
    } catch (error) {
      console.error(error);
    }
  };

  if (state === "loading") {
    return (
      <div className="container-page py-10">
        <Skeleton className="h-4 w-52" />
        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            <Skeleton className="aspect-[16/10] w-full rounded-lg" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-40 w-full rounded-lg" />
          </div>
          <Skeleton className="h-80 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (state === "unavailable" || !investment) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={AlertTriangle}
          title="This opportunity is not available"
          description="It may have been removed, paused, funded or not yet approved. Browse other investment opportunities to keep exploring."
          action={
            <Button asChild>
              <Link to="/explore?type=investment">Browse investment opportunities</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const category = CATEGORIES.find((item) => item.name === investment.category);

  return (
    <div className="container-page py-6 lg:py-10">
      <nav className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted-foreground" aria-label="Breadcrumb">
        <Link to="/explore?type=investment" className="hover:text-navy">Investment opportunities</Link>
        <ChevronRight className="h-3 w-3" />
        <Link
          to={`/explore?type=investment&category=${encodeURIComponent(investment.category)}`}
          className="hover:text-navy"
        >
          {investment.category}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="truncate text-navy/70">{investment.title}</span>
      </nav>

      {investment.status !== "published" ? (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-[12.5px] text-amber-900">
          <StatusBadge meta={INVESTMENT_STATUS_META[investment.status]} />
          <span>
            {isOwner
              ? "This is a preview of your opportunity. It is only visible to you until it is published."
              : "This opportunity is not publicly visible."}
          </span>
          {isOwner ? (
            <Link to="/dashboard/investments" className="font-medium underline underline-offset-4">
              Manage opportunity
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5 grid gap-8 md:grid-cols-[minmax(0,1fr)_280px] md:items-start md:gap-8 lg:gap-12 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <ListingGallery listing={investment} />

          <div className="mt-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-50 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-gold-600">
                <TrendingUp className="h-3 w-3" /> Investment opportunity
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-gold-600">
                <CategoryIcon category={investment.category} className="h-3.5 w-3.5" />
                {category?.name || investment.category}
              </span>
              {investment.subcategory ? (
                <span className="text-[11px] text-muted-foreground">· {investment.subcategory}</span>
              ) : null}
            </div>

            <h1 className="mt-3 break-words font-display text-[26px] leading-tight text-navy sm:text-[34px]">
              {investment.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.6} />
                {investment.location ? `${investment.location}, ` : ""}
                {investment.district} District, {investment.province} Province
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.6} />
                Published {timeAgo(investment.published_date || investment.created_date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" strokeWidth={1.6} />
                Ref {investment.id.slice(0, 8).toUpperCase()}
              </span>
            </div>
          </div>

          <section className="mt-8">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Fact
                label="Funding required"
                value={money(investment.investment_required)}
                icon={Coins}
              />
              <Fact label="Minimum investment" value={money(investment.min_investment)} />
              <Fact
                label="Maximum per investor"
                value={investment.max_investment ? money(investment.max_investment) : "No cap"}
              />
              <Fact label="Investment structure" value={structureLabel(investment.structure)} icon={Percent} />
              <Fact
                label="Funding purpose"
                value={purposeLabel(investment.funding_purpose)}
              />
              <Fact
                label="Preferred deadline"
                value={investment.funding_deadline ? formatDate(investment.funding_deadline) : "Open"}
                icon={CalendarClock}
              />
            </div>
          </section>

          <section className="mt-9 border-t border-border pt-8">
            <h2 className="font-display text-[20px] text-navy">Why funding is needed</h2>
            <p className="mt-3 whitespace-pre-line break-words text-[14px] leading-[1.75] text-navy/75">
              {investment.funding_explanation || "The owner has not added a detailed explanation yet."}
            </p>
            {investment.investors_accepted ? (
              <p className="mt-4 inline-flex items-center gap-2 rounded-md border border-border bg-sand/50 px-3 py-2 text-[12px] text-navy/75">
                <Users className="h-3.5 w-3.5" strokeWidth={1.6} />
                Accepting up to {investment.investors_accepted} investor
                {investment.investors_accepted === 1 ? "" : "s"}
              </p>
            ) : null}
          </section>

          <section className="mt-9 border-t border-border pt-8">
            <h2 className="font-display text-[20px] text-navy">About the business</h2>
            <div className="mt-3 space-y-3 break-words text-[14px] leading-[1.75] text-navy/75">
              {investment.description?.split("\n").filter(Boolean).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-border bg-card p-3.5">
                <dt className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Operating status</dt>
                <dd className="mt-1 text-[13px] text-navy">
                  {operatingStatusLabel(investment.operating_status) || "Not stated"}
                </dd>
              </div>
              <div className="rounded-md border border-border bg-card p-3.5">
                <dt className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Years in operation</dt>
                <dd className="mt-1 text-[13px] text-navy">
                  {investment.years_in_operation ? `${investment.years_in_operation} years` : "Not stated"}
                </dd>
              </div>
              {investment.website ? (
                <div className="rounded-md border border-border bg-card p-3.5">
                  <dt className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Website</dt>
                  <dd className="mt-1 truncate text-[13px] text-navy">{investment.website}</dd>
                </div>
              ) : null}
              {investment.business_name && !investment.is_confidential ? (
                <div className="rounded-md border border-border bg-card p-3.5">
                  <dt className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Business</dt>
                  <dd className="mt-1 truncate text-[13px] text-navy">{investment.business_name}</dd>
                </div>
              ) : null}
            </dl>
          </section>

          <InvestmentStructureDetails investment={investment} />

          <section className="mt-9 border-t border-border pt-8">
            <h2 className="font-display text-[20px] text-navy">Supporting information</h2>
            {canSeeDocuments && documents.length ? (
              <ul className="mt-3 space-y-2">
                {documents.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-navy">{doc.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {documentTypeLabel(doc.doc_type) || "Document"} · stored privately
                      </p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => openDocument(doc)}>
                      Open securely
                    </Button>
                  </li>
                ))}
              </ul>
            ) : canSeeDocuments ? (
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                No supporting documents have been uploaded for this opportunity.
              </p>
            ) : (
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                Supporting documents such as registration records and financial statements are held
                privately. They are never published on the listing. Ask the owner to share them through
                your conversation, and verify everything independently.
              </p>
            )}
            {investment.photos?.length ? (
              <p className="mt-3 text-[11.5px] text-muted-foreground">
                {investment.photos.length} business photograph
                {investment.photos.length === 1 ? "" : "s"} published with this opportunity.
              </p>
            ) : null}
          </section>

          {ownerProfile ? (
            <section className="mt-9 border-t border-border pt-8">
              <h2 className="font-display text-[20px] text-navy">Business owner</h2>
              <Link
                to={`/u/${ownerProfile.username}`}
                className="mt-3 flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition hover:border-navy/25"
              >
                <ProfileAvatar src={ownerProfile.avatar_url} name={ownerProfile.display_name} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-navy">
                    {ownerProfile.display_name}
                  </p>
                  <p className="truncate text-[11.5px] text-muted-foreground">
                    @{ownerProfile.username}
                    {ownerProfile.location ? ` · ${ownerProfile.location}` : ""}
                  </p>
                </div>
              </Link>
            </section>
          ) : null}

          <section className="mt-9 rounded-lg border border-amber-200 bg-amber-50/60 p-5">
            <h2 className="flex items-center gap-2 font-display text-[18px] text-navy">
              <AlertTriangle className="h-4 w-4 text-amber-600" /> Investment risk disclosure
            </h2>
            <ul className="mt-3 space-y-2 text-[12.5px] leading-relaxed text-amber-950/85">
              {INVESTMENT_RISK_DISCLOSURE.map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-600" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <InvestmentSidebar
          investment={investment}
          isOwner={isOwner}
          onInquiry={() => setInquiryOpen(true)}
          onMessage={() => setMessageOpen(true)}
          onReport={() => setReportOpen(true)}
        />
      </div>

      {related.length ? (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="font-display text-[22px] text-navy">Similar opportunities</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <InvestmentCard key={item.id} investment={item} />
            ))}
          </div>
        </section>
      ) : null}

      <InvestmentInquiryDialog
        investment={investment}
        open={inquiryOpen}
        onOpenChange={setInquiryOpen}
      />
      <InquiryDialog
        listing={investment}
        kind="investment"
        open={messageOpen}
        onOpenChange={setMessageOpen}
      />
      <ReportDialog
        listing={investment}
        kind="investment"
        open={reportOpen}
        onOpenChange={setReportOpen}
      />
    </div>
  );
}