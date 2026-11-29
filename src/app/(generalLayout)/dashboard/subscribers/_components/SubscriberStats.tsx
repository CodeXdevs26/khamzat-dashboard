"use client";

import {
  AlertTriangle,
  CalendarClock,
  CalendarRange,
  Hourglass,
  RotateCcw,
  UserMinus,
  UserX,
} from "lucide-react";
import AErrorMessage from "@/components/AErrorMessage";
import StatCard from "@/components/others/StatCard";
import ASpinner from "@/components/ui/ASpinner";
import { useGetSubscriptionStatsQuery } from "@/redux/api/subscriptionsApi";

type Stats = {
  trials: number;
  activeMonthly: number;
  activeYearly: number;
  cancelledThisMonth: number;
  billingIssues: number;
  expired: number;
  refunded: number;
  byCountry: { country: string; count: number }[];
};

const SubscriberStats = () => {
  const { data, isLoading, isError, error, refetch } =
    useGetSubscriptionStatsQuery(undefined);
  const stats: Stats | undefined = data?.data;

  if (isLoading) return <ASpinner size={80} className="min-h-[200px]" />;
  if (isError || !stats)
    return (
      <AErrorMessage
        error={error}
        onRetry={refetch}
        className="min-h-[200px]"
      />
    );

  const icon = "size-7 text-primary-foreground";
  const cards = [
    { title: "Trials", value: stats.trials, icon: <Hourglass className={icon} /> },
    {
      title: "Active monthly",
      value: stats.activeMonthly,
      icon: <CalendarClock className={icon} />,
    },
    {
      title: "Active yearly",
      value: stats.activeYearly,
      icon: <CalendarRange className={icon} />,
    },
    {
      title: "Cancelled this month",
      value: stats.cancelledThisMonth,
      icon: <UserMinus className={icon} />,
    },
    {
      title: "Billing issues",
      value: stats.billingIssues,
      icon: <AlertTriangle className={icon} />,
    },
    { title: "Expired", value: stats.expired, icon: <UserX className={icon} /> },
    {
      title: "Refunded",
      value: stats.refunded,
      icon: <RotateCcw className={icon} />,
    },
  ];
  const max = Math.max(1, ...stats.byCountry.map((c) => c.count));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>
      <div className="bg-card text-card-foreground rounded-xl p-6 px-8">
        <h5 className="mb-4 text-xl font-bold">By country</h5>
        {stats.byCountry.length ? (
          <ul className="space-y-2">
            {stats.byCountry.map((row) => (
              <li key={row.country} className="flex items-center gap-3 text-sm">
                <span className="w-12 font-medium text-white">
                  {row.country}
                </span>
                <div className="bg-background h-2 flex-1 overflow-hidden rounded-full">
                  <div
                    className="bg-primary h-full rounded-full"
                    style={{ width: `${(row.count / max) * 100}%` }}
                  />
                </div>
                <span className="w-10 text-right tabular-nums">
                  {row.count}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">No country data yet.</p>
        )}
      </div>
    </div>
  );
};

export default SubscriberStats;
