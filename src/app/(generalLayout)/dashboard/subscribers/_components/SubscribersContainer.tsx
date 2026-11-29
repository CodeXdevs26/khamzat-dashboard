"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Info, Search } from "lucide-react";
import AErrorMessage from "@/components/AErrorMessage";
import { APagination } from "@/components/ui/APagination";
import ASpinner from "@/components/ui/ASpinner";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetAppSettingsQuery } from "@/redux/api/appSettingsApi";
import { useGetSubscriptionsQuery } from "@/redux/api/subscriptionsApi";
import SubscriberStats from "./SubscriberStats";

const PAGE_SIZE = 20;
const ALL = "all";

const STATUSES: Record<string, { label: string; className: string }> = {
  TRIAL: { label: "Trial", className: "bg-sky-500/15 text-sky-400" },
  ACTIVE: { label: "Active", className: "bg-emerald-500/15 text-emerald-400" },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-amber-500/15 text-amber-400",
  },
  GRACE_PERIOD: {
    label: "Grace period",
    className: "bg-orange-500/15 text-orange-400",
  },
  BILLING_ISSUE: {
    label: "Billing issue",
    className: "bg-red-500/15 text-red-400",
  },
  EXPIRED: { label: "Expired", className: "bg-zinc-500/20 text-zinc-300" },
  REFUNDED: {
    label: "Refunded",
    className: "bg-purple-500/15 text-purple-400",
  },
  PAUSED: { label: "Paused", className: "bg-slate-500/20 text-slate-300" },
};
const STATUS_OPTIONS = Object.fromEntries(
  Object.entries(STATUSES).map(([key, value]) => [key, value.label]),
);
const PLANS: Record<string, string> = { MONTHLY: "Monthly", YEARLY: "Yearly" };
const STORES: Record<string, string> = {
  APP_STORE: "App Store",
  PLAY_STORE: "Play Store",
  PROMOTIONAL: "Promotional",
  OTHER: "Other",
};

type SubscriptionItem = {
  id: string;
  status: string;
  plan: string | null;
  store: string | null;
  storeCountry: string | null;
  trialEndsAt: string | null;
  expiresAt: string | null;
  willRenew: boolean;
  environment: "PRODUCTION" | "SANDBOX";
  auth?: { email: string; profile?: { name?: string | null } | null } | null;
};

const fmt = (value: string | null) =>
  value ? format(new Date(value), "dd MMM yyyy") : "—";

const FilterSelect = ({
  value,
  onChange,
  allLabel,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  allLabel: string;
  options: Record<string, string>;
}) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger className="h-12! min-w-40 rounded-xl border-border bg-transparent px-4 text-white">
      <SelectValue />
    </SelectTrigger>
    <SelectContent className="border-border bg-card text-white">
      <SelectItem value={ALL}>{allLabel}</SelectItem>
      {Object.entries(options).map(([key, label]) => (
        <SelectItem key={key} value={key}>
          {label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

const SubscribersContainer = () => {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(ALL);
  const [plan, setPlan] = useState(ALL);
  const [store, setStore] = useState(ALL);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data: settingsData } = useGetAppSettingsQuery(undefined);
  const paywallOff = settingsData?.data?.paywallEnabled === false;

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetSubscriptionsQuery({
      status: status === ALL ? undefined : status,
      plan: plan === ALL ? undefined : plan,
      store: store === ALL ? undefined : store,
      search: search || undefined,
      page,
      limit: PAGE_SIZE,
    });
  const items: SubscriptionItem[] = data?.data?.subscriptions || [];
  const total: number = data?.data?.meta?.total ?? 0;

  const onFilter = (setter: (v: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="space-y-6 pt-8">
      {paywallOff && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm text-white">
          <Info className="size-5 shrink-0 text-primary-foreground" />
          <span>
            The paywall is currently off. All users have full access.{" "}
            <Link
              href="/dashboard/app-settings"
              className="text-primary-foreground underline"
            >
              Open App Settings
            </Link>
          </span>
        </div>
      )}

      <SubscriberStats />

      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
        <FilterSelect
          value={status}
          onChange={onFilter(setStatus)}
          allLabel="All statuses"
          options={STATUS_OPTIONS}
        />
        <FilterSelect
          value={plan}
          onChange={onFilter(setPlan)}
          allLabel="All plans"
          options={PLANS}
        />
        <FilterSelect
          value={store}
          onChange={onFilter(setStore)}
          allLabel="All stores"
          options={STORES}
        />
        <div className="relative w-full min-w-64 sm:w-72">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search name or email"
            className="h-12 rounded-xl border-border bg-card pl-12 text-white"
          />
        </div>
      </div>

      {isLoading ? (
        <ASpinner size={120} className="min-h-[320px]" />
      ) : isError ? (
        <AErrorMessage
          error={error}
          onRetry={refetch}
          className="min-h-[320px]"
        />
      ) : items.length ? (
        <>
          <div
            className={`overflow-x-auto rounded-2xl border border-border ${isFetching ? "opacity-70" : ""}`}
          >
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-card text-xs tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Store</th>
                  <th className="px-4 py-3 font-medium">Country</th>
                  <th className="px-4 py-3 font-medium">Trial ends</th>
                  <th className="px-4 py-3 font-medium">Expires / renews</th>
                  <th className="px-4 py-3 font-medium">Auto-renew</th>
                  <th className="px-4 py-3 font-medium">Environment</th>
                </tr>
              </thead>
              <tbody>
                {items.map((sub) => {
                  const badge = STATUSES[sub.status];
                  return (
                    <tr
                      key={sub.id}
                      className="border-t border-border align-middle text-white"
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold">
                          {sub.auth?.profile?.name || "—"}
                        </div>
                        <div className="text-muted-foreground text-xs">
                          {sub.auth?.email}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs ${badge?.className ?? ""}`}
                        >
                          {badge?.label ?? sub.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {sub.plan ? PLANS[sub.plan] : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {sub.store ? STORES[sub.store] : "—"}
                      </td>
                      <td className="px-4 py-3">{sub.storeCountry || "—"}</td>
                      <td className="px-4 py-3">{fmt(sub.trialEndsAt)}</td>
                      <td className="px-4 py-3">{fmt(sub.expiresAt)}</td>
                      <td className="px-4 py-3">
                        {sub.willRenew ? "Yes" : "No"}
                      </td>
                      <td className="px-4 py-3">
                        {sub.environment === "SANDBOX" ? (
                          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-400">
                            Sandbox
                          </span>
                        ) : (
                          <span className="text-muted-foreground">
                            Production
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {total > PAGE_SIZE && (
            <APagination
              initialPage={page}
              totalItems={total}
              itemsPerPage={PAGE_SIZE}
              currentPage={page}
              setCurrentPage={setPage}
            />
          )}
        </>
      ) : (
        <div className="flex min-h-[320px] items-center justify-center rounded-[28px] border border-dashed border-border bg-card/40 text-center">
          <div className="space-y-2">
            <h3 className="text-2xl font-semibold text-white">
              No subscribers yet.
            </h3>
            <p className="text-card-foreground">
              Subscriptions appear here after the first store purchase.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscribersContainer;
