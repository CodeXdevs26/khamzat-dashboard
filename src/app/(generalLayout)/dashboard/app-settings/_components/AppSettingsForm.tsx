"use client";

import { useEffect, useState } from "react";
import AErrorMessage from "@/components/AErrorMessage";
import { AAlertDialog } from "@/components/modal/AAlertDialog";
import ASpinner from "@/components/ui/ASpinner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useGetAppSettingsQuery,
  useUpdateAppSettingsMutation,
} from "@/redux/api/appSettingsApi";
import handleMutation from "@/utils/handleMutation";

type UnlockTrigger = "TOWER" | "LESSON";

type AppSettings = {
  paywallEnabled: boolean;
  freeLevelCount: number;
  freeAccessCountries: string[];
  vocabUnlockTrigger: UnlockTrigger;
  trialReminderDaysBefore: number;
};

type FormState = {
  paywallEnabled: boolean;
  freeLevelCount: string;
  freeAccessCountries: string;
  vocabUnlockTrigger: UnlockTrigger;
  trialReminderDaysBefore: string;
};

const toFormState = (settings: AppSettings): FormState => ({
  paywallEnabled: settings.paywallEnabled,
  freeLevelCount: String(settings.freeLevelCount),
  freeAccessCountries: settings.freeAccessCountries.join(", "),
  vocabUnlockTrigger: settings.vocabUnlockTrigger,
  trialReminderDaysBefore: String(settings.trialReminderDaysBefore),
});

const AppSettingsForm = () => {
  const { data, isLoading, isError, error, refetch } =
    useGetAppSettingsQuery(undefined);
  const [updateAppSettings, { isLoading: isSaving }] =
    useUpdateAppSettingsMutation();

  const [form, setForm] = useState<FormState | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (data?.data) setForm(toFormState(data.data));
  }, [data]);

  if (isLoading) return <ASpinner size={120} className="min-h-[320px]" />;

  if (isError || !form) {
    return (
      <AErrorMessage
        error={error}
        onRetry={refetch}
        className="min-h-[320px]"
      />
    );
  }

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));

  const handleSave = () => {
    const nextErrors: Record<string, string> = {};

    const freeLevelCount = Number(form.freeLevelCount);
    if (
      form.freeLevelCount.trim() === "" ||
      !Number.isInteger(freeLevelCount) ||
      freeLevelCount < 0
    ) {
      nextErrors.freeLevelCount = "Enter a whole number, 0 or more.";
    }

    const trialReminderDaysBefore = Number(form.trialReminderDaysBefore);
    if (
      form.trialReminderDaysBefore.trim() === "" ||
      !Number.isInteger(trialReminderDaysBefore) ||
      trialReminderDaysBefore < 1 ||
      trialReminderDaysBefore > 6
    ) {
      nextErrors.trialReminderDaysBefore = "Enter a whole number from 1 to 6.";
    }

    const countries = form.freeAccessCountries
      .split(",")
      .map((code) => code.trim().toUpperCase())
      .filter(Boolean);
    if (countries.some((code) => !/^[A-Z]{2}$/.test(code))) {
      nextErrors.freeAccessCountries =
        "Use 2-letter country codes separated by commas, e.g. RU, KZ.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    handleMutation(
      {
        paywallEnabled: form.paywallEnabled,
        freeLevelCount,
        freeAccessCountries: Array.from(new Set(countries)),
        vocabUnlockTrigger: form.vocabUnlockTrigger,
        trialReminderDaysBefore,
      },
      updateAppSettings,
      "Saving app settings...",
    );
  };

  return (
    <div className="mt-8 space-y-6 rounded-3xl border border-border bg-card p-6">
      <div className="flex items-start gap-3">
        <Checkbox
          id="paywallEnabled"
          checked={form.paywallEnabled}
          onCheckedChange={(checked) => {
            if (checked === true) setConfirmOpen(true);
            else setField("paywallEnabled", false);
          }}
        />
        <div className="space-y-1">
          <Label htmlFor="paywallEnabled" className="cursor-pointer">
            Enable paywall
          </Label>
          <p className="text-sm text-secondary-foreground">
            When on, premium content is locked for users without an active
            subscription.
          </p>
        </div>
      </div>

      <AAlertDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Enable the paywall?"
        description="This locks premium content for users on app versions that include the paywall. Make sure the free level count and free access countries are set correctly."
        actionText="Enable"
        onAction={() => setField("paywallEnabled", true)}
      >
        <span className="hidden" />
      </AAlertDialog>

      <div className="space-y-2">
        <Label htmlFor="freeLevelCount">Free level count</Label>
        <Input
          id="freeLevelCount"
          type="number"
          min={0}
          value={form.freeLevelCount}
          onChange={(e) => setField("freeLevelCount", e.target.value)}
        />
        <p className="text-sm text-secondary-foreground">
          Levels up to this number stay free for everyone.
        </p>
        {errors.freeLevelCount && (
          <p className="text-sm text-destructive">{errors.freeLevelCount}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="freeAccessCountries">Free access countries</Label>
        <Input
          id="freeAccessCountries"
          placeholder="RU, KZ"
          value={form.freeAccessCountries}
          onChange={(e) =>
            setField("freeAccessCountries", e.target.value.toUpperCase())
          }
        />
        <p className="text-sm text-secondary-foreground">
          Users whose store country is listed get full access without a
          subscription.
        </p>
        {errors.freeAccessCountries && (
          <p className="text-sm text-destructive">
            {errors.freeAccessCountries}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Vocabulary unlock trigger</Label>
        <Select
          value={form.vocabUnlockTrigger}
          onValueChange={(value) =>
            setField("vocabUnlockTrigger", value as UnlockTrigger)
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="TOWER">Tower</SelectItem>
            <SelectItem value="LESSON">Lesson</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="trialReminderDaysBefore">
          Trial reminder (days before trial ends)
        </Label>
        <Input
          id="trialReminderDaysBefore"
          type="number"
          min={1}
          max={6}
          value={form.trialReminderDaysBefore}
          onChange={(e) => setField("trialReminderDaysBefore", e.target.value)}
        />
        {errors.trialReminderDaysBefore && (
          <p className="text-sm text-destructive">
            {errors.trialReminderDaysBefore}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
};

export default AppSettingsForm;
