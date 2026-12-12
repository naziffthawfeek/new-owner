import React, { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  ArrowLeft,
  Cloud,
  Globe2,
  Loader2,
  Megaphone,
  Save,
  ShieldAlert,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import SiteHeader from "@/components/layout/SiteHeader";
import EmptyState from "@/components/common/EmptyState";
import SitePreferencesSection from "@/components/admin/settings/SitePreferencesSection";
import MarketplaceRulesSection from "@/components/admin/settings/MarketplaceRulesSection";
import AnnouncementSection from "@/components/admin/settings/AnnouncementSection";
import RolesSection from "@/components/admin/settings/RolesSection";
import SupabaseSection from "@/components/admin/settings/SupabaseSection";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** @type {{site_name:string,tagline:string,support_email:string,support_phone:string,auto_approve_listings:boolean,require_verification:boolean,featured_slots:number,max_photos:number,listing_expiry_days:number,announcement_enabled:boolean,announcement_text:string}} */
const DEFAULTS = {
  site_name: "New Owner",
  tagline: "Sri Lanka's marketplace for buying and selling businesses.",
  support_email: "",
  support_phone: "",
  auto_approve_listings: false,
  require_verification: true,
  featured_slots: 3,
  max_photos: 8,
  listing_expiry_days: 90,
  announcement_enabled: false,
  announcement_text: "",
};

const SECTIONS = [
  { key: "site", label: "Site preferences", icon: Globe2 },
  { key: "marketplace", label: "Marketplace rules", icon: SlidersHorizontal },
  { key: "announcement", label: "Announcements", icon: Megaphone },
  { key: "roles", label: "Roles & access", icon: Users },
  { key: "supabase", label: "Supabase", icon: Cloud },
];

/** @param {Record<string, unknown>|null|undefined} record */
/** @returns {{site_name:string,tagline:string,support_email:string,support_phone:string,auto_approve_listings:boolean,require_verification:boolean,featured_slots:number,max_photos:number,listing_expiry_days:number,announcement_enabled:boolean,announcement_text:string}} */
const pickValues = (record) => ({
  site_name: String(record?.site_name ?? DEFAULTS.site_name),
  tagline: String(record?.tagline ?? DEFAULTS.tagline),
  support_email: String(record?.support_email ?? DEFAULTS.support_email),
  support_phone: String(record?.support_phone ?? DEFAULTS.support_phone),
  auto_approve_listings: Boolean(record?.auto_approve_listings ?? DEFAULTS.auto_approve_listings),
  require_verification: Boolean(record?.require_verification ?? DEFAULTS.require_verification),
  featured_slots: Number(record?.featured_slots ?? DEFAULTS.featured_slots),
  max_photos: Number(record?.max_photos ?? DEFAULTS.max_photos),
  listing_expiry_days: Number(record?.listing_expiry_days ?? DEFAULTS.listing_expiry_days),
  announcement_enabled: Boolean(record?.announcement_enabled ?? DEFAULTS.announcement_enabled),
  announcement_text: String(record?.announcement_text ?? DEFAULTS.announcement_text),
});

export default function AdminSettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [section, setSection] = useState("site");
  const [values, setValues] = useState(DEFAULTS);
  const [savedValues, setSavedValues] = useState(DEFAULTS);
  const [recordId, setRecordId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!isAdmin) return undefined;
    let active = true;
    (async () => {
      try {
        const page = await base44.entities.PlatformSetting.filter({ key: "site" }, { limit: 1 });
        if (!active) return;
        const record = page?.items?.[0];
        if (record) {
          setRecordId(record.id);
          const next = pickValues(record);
          setValues(next);
          setSavedValues(next);
        }
      } catch (error) {
        console.error(error);
        if (active) toast({ title: "Could not load settings", variant: "destructive" });
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const set = (key, value) => setValues((previous) => ({ ...previous, [key]: value }));

  const dirty = JSON.stringify(values) !== JSON.stringify(savedValues);

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...values, key: "site" };
      if (recordId) {
        await base44.entities.PlatformSetting.update(recordId, payload);
      } else {
        const created = await base44.entities.PlatformSetting.create(payload);
        setRecordId(created.id);
      }
      setSavedValues(values);
      toast({ title: "Settings saved" });
    } catch (error) {
      console.error(error);
      toast({ title: "Could not save settings", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (!user) return <Navigate to="/login" replace />;

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <SiteHeader />
        <div className="container-page flex-1 py-16">
          <EmptyState
            icon={ShieldAlert}
            title="Administrator access only"
            description="This area is restricted to administrators. If you believe your account should have access, contact the marketplace team."
          />
        </div>
      </div>
    );
  }

  const active = SECTIONS.find((item) => item.key === section) || SECTIONS[0];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <div className="container-page flex-1 py-8 lg:py-12">
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground hover:text-navy"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Admin console
        </Link>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">
              Administration
            </p>
            <h1 className="mt-2 font-display text-[28px] leading-tight text-navy sm:text-[34px]">
              Admin settings
            </h1>
            <p className="mt-2 text-[13px] text-muted-foreground">
              Site-wide preferences, marketplace rules and platform configuration in one place.
            </p>
          </div>
          <Button onClick={save} disabled={!dirty || saving} className="w-full gap-2 sm:w-auto">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? "Saving" : "Save changes"}
          </Button>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <nav className="flex gap-1 overflow-x-auto border-b border-border pb-px lg:flex-col lg:overflow-visible lg:border-b-0 lg:pb-0">
            {SECTIONS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setSection(item.key)}
                className={`flex shrink-0 items-center gap-2 rounded-md px-3 py-2.5 text-[12.5px] font-medium transition lg:w-full ${
                  section === item.key
                    ? "bg-navy text-sand"
                    : "text-navy/60 hover:bg-secondary/60 hover:text-navy"
                }`}
              >
                <item.icon className="h-3.5 w-3.5" strokeWidth={1.7} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="min-w-0 rounded-lg border border-border bg-card p-5 sm:p-6">
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-2/3" />
              </div>
            ) : (
              <>
                <h2 className="font-display text-[20px] text-navy">{active.label}</h2>
                <div className="mt-5">
                  {section === "site" ? (
                    <SitePreferencesSection values={values} set={set} />
                  ) : null}
                  {section === "marketplace" ? (
                    <MarketplaceRulesSection values={values} set={set} />
                  ) : null}
                  {section === "announcement" ? (
                    <AnnouncementSection values={values} set={set} />
                  ) : null}
                  {section === "roles" ? <RolesSection /> : null}
                  {section === "supabase" ? <SupabaseSection /> : null}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}