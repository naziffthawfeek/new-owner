import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, MessageSquare, TrendingUp } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { formatDate, formatLKR } from "@/lib/marketplace";
import { INVESTMENT_INQUIRY_STATUS_META } from "@/lib/investments";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
import InvestmentCard from "@/components/investments/InvestmentCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function MyInvestmentInterests() {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const [inquiryPage, savedPage] = await Promise.all([
          base44.entities.InvestmentInquiry.filter(
            { investor_id: user.id },
            { sort: "-created_date", limit: 100 }
          ),
          base44.entities.SavedListing.filter(
            { kind: "investment" },
            { sort: "-created_date", limit: 50 }
          ),
        ]);
        const inquiryItems = inquiryPage?.items || [];
        const savedItems = savedPage?.items || [];
        let savedOpportunities = [];
        if (savedItems.length) {
          const page = await base44.entities.InvestmentOpportunity.filter(
            { id: { $in: savedItems.map((item) => item.listing_id) } },
            { limit: 50 }
          );
          savedOpportunities = page?.items || [];
        }
        if (!active) return;
        setInquiries(inquiryItems);
        setSaved(savedOpportunities);
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  if (loading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-24 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section>
        <h2 className="flex items-center gap-2 font-display text-[18px] text-navy">
          <MessageSquare className="h-4 w-4 text-gold-600" /> Inquiries I have sent
        </h2>
        <div className="mt-3 space-y-2">
          {inquiries.length ? (
            inquiries.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge meta={INVESTMENT_INQUIRY_STATUS_META[item.status]} />
                    <span className="text-[10.5px] text-muted-foreground">
                      Sent {formatDate(item.created_date)}
                    </span>
                  </div>
                  <Link
                    to={`/investments/${item.investment_id}`}
                    className="mt-1.5 block truncate text-[13.5px] font-medium text-navy hover:underline"
                  >
                    {item.investment_title}
                  </Link>
                  <p className="mt-1 text-[11.5px] text-muted-foreground">
                    Proposed {formatLKR(item.proposed_amount)} · {item.interest}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {item.chat_inquiry_id ? (
                    <Button size="sm" variant="outline" asChild className="gap-1.5">
                      <Link to={`/dashboard/inquiries/${item.chat_inquiry_id}`}>
                        <MessageSquare className="h-3.5 w-3.5" /> Open conversation
                      </Link>
                    </Button>
                  ) : null}
                  <Button size="sm" variant="ghost" asChild>
                    <Link to={`/investments/${item.investment_id}`}>View opportunity</Link>
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              icon={MessageSquare}
              title="You have not sent an investment inquiry yet"
              description="Browse investment opportunities and send an inquiry to start a conversation with a business owner."
              action={
                <Button asChild>
                  <Link to="/explore?type=investment">Browse opportunities</Link>
                </Button>
              }
            />
          )}
        </div>
      </section>

      <section>
        <h2 className="flex items-center gap-2 font-display text-[18px] text-navy">
          <Bookmark className="h-4 w-4 text-gold-600" /> Saved opportunities
        </h2>
        <div className="mt-3">
          {saved.length ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {saved.map((item) => (
                <InvestmentCard key={item.id} investment={item} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="No saved opportunities"
              description="Save opportunities you want to revisit while you compare terms."
            />
          )}
        </div>
      </section>
    </div>
  );
}