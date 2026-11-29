"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import AErrorMessage from "@/components/AErrorMessage";
import ASpinner from "@/components/ui/ASpinner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "lucide-react";
import avatarImg from "@/assets/avatar.png";
import { useGetUserQuery } from "@/redux/api/userApi";
import { TesterToggle } from "./TesterToggle";

type UserCourseDetails = {
  lastAccessedAt: string;
  hiddenAt: string | null;
  course: {
    id: string;
    title: string;
    status: "DRAFT" | "PUBLISHED";
    targetLanguage: { code: string; nameEnglish: string };
    baseLanguage: { code: string; nativeName: string };
  };
  activeLevel: { name: string; index: number } | null;
  vocabulary: { toLearn: number; known: number };
};

type SubscriptionDetails = {
  status: string;
  plan: string | null;
  store: string | null;
  storeCountry: string | null;
  expiresAt: string | null;
  trialEndsAt: string | null;
  willRenew: boolean;
  hasAccess: boolean;
};

const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString() : "-";

const label = (value?: string | null) =>
  value ? value.replace(/_/g, " ").toLowerCase() : "-";

function Row({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-gray-400">{name}</span>
      <span className="text-right capitalize text-white">{children}</span>
    </div>
  );
}

type UserDetails = {
  id: string;
  email?: string;
  status?: string;
  isTester: boolean;
  userCourses?: UserCourseDetails[];
  subscription?: SubscriptionDetails | null;
  createdAt: string;
  profile?: {
    name?: string;
    image?: string;
  };
};

export function UserDetailsData() {
  const params = useParams<{ id: string }>();
  const { data, isLoading, isError, error, refetch } = useGetUserQuery(
    params.id,
  );
  const user = data?.data as UserDetails | null | undefined;

  if (isLoading) return <ASpinner size={120} className="min-h-[320px]" />;
  if (isError) {
    return (
      <AErrorMessage error={error} onRetry={refetch} className="min-h-[320px]" />
    );
  }
  if (!user) {
    return (
      <div className="flex min-h-[320px] items-center justify-center text-card-foreground">
        User not found.
      </div>
    );
  }

  return (
    <Card className="w-full max-w-2xl border-gray-700">
      <CardContent className="space-y-6 p-6 px-8">
        <div className="flex items-center gap-4">
          <Image
            src={user.profile?.image || avatarImg.src}
            alt={user.profile?.name || "User"}
            width={64}
            height={64}
            unoptimized
            className="size-16 rounded-full object-cover"
          />
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-white">
              {user.profile?.name || "Unknown User"}
            </h2>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Calendar className="h-4 w-4" />
              <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-400">
              <span>{user.email || "-"}</span>
              {user.status && (
                <Badge
                  variant={user.status === "ACTIVE" ? "default" : "outline"}
                >
                  {label(user.status)}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <TesterToggle userId={user.id} isTester={user.isTester} />

        <section className="space-y-3">
          <h3 className="text-lg font-semibold text-white">Courses</h3>
          {!user.userCourses?.length ? (
            <p className="text-sm text-gray-400">No courses yet.</p>
          ) : (
            user.userCourses.map(uc => (
              <div
                key={uc.course.id}
                className="space-y-2 rounded-lg border border-gray-700 p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-white">
                    {uc.course.title}
                  </span>
                  <Badge variant="secondary">
                    {uc.course.targetLanguage.nameEnglish} →{" "}
                    {uc.course.baseLanguage.nativeName}
                  </Badge>
                  {uc.course.status === "DRAFT" && (
                    <Badge variant="outline">Draft</Badge>
                  )}
                  {uc.hiddenAt && <Badge variant="destructive">Hidden</Badge>}
                </div>
                <Row name="Current tower">
                  {uc.activeLevel
                    ? `${uc.activeLevel.name} (#${uc.activeLevel.index})`
                    : "Not started"}
                </Row>
                <Row name="Last active">{formatDate(uc.lastAccessedAt)}</Row>
                <Row name="Vocabulary">
                  {uc.vocabulary.toLearn} to learn / {uc.vocabulary.known} known
                </Row>
              </div>
            ))
          )}
        </section>

        <section className="space-y-3">
          <h3 className="text-lg font-semibold text-white">Subscription</h3>
          {!user.subscription ? (
            <p className="text-sm text-gray-400">No subscription</p>
          ) : (
            <div className="space-y-2 rounded-lg border border-gray-700 p-4">
              <Row name="Status">
                <Badge variant="secondary">
                  {label(user.subscription.status)}
                </Badge>
              </Row>
              <Row name="Plan">{label(user.subscription.plan)}</Row>
              <Row name="Store">{label(user.subscription.store)}</Row>
              <Row name="Country">{user.subscription.storeCountry || "-"}</Row>
              {user.subscription.trialEndsAt && (
                <Row name="Trial ends">
                  {formatDate(user.subscription.trialEndsAt)}
                </Row>
              )}
              <Row name="Expires">{formatDate(user.subscription.expiresAt)}</Row>
              <Row name="Auto-renew">
                {user.subscription.willRenew ? "Yes" : "No"}
              </Row>
              <Row name="Access">
                {user.subscription.hasAccess ? "Yes" : "No"}
              </Row>
            </div>
          )}
        </section>
      </CardContent>
    </Card>
  );
}
