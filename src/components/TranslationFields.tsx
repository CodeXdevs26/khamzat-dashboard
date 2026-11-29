"use client";

import { useEffect, useMemo, useState } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import AErrorMessage from "@/components/AErrorMessage";
import ASpinner from "@/components/ui/ASpinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  useGetEntityTranslationsQuery,
  useSaveEntityTranslationsMutation,
} from "@/redux/api/translationsApi";
import handleMutation from "@/utils/handleMutation";

type EntityField = {
  field: string;
  english: string;
  required: boolean;
  translations: Record<string, string>;
};

type BaseLanguage = { id: string; code: string; nativeName: string };

type EntityTranslations = {
  fields: EntityField[];
  baseLanguages: BaseLanguage[];
};

interface TranslationFieldsProps {
  entityType: "CHAPTER" | "QUESTION" | "WORD" | "UI_STRING";
  entityId?: string;
}

const draftKey = (field: string, code: string) => `${field}\u0000${code}`;

const toDrafts = (data?: EntityTranslations) => {
  const drafts: Record<string, string> = {};
  data?.fields.forEach((field) =>
    data.baseLanguages.forEach((language) => {
      drafts[draftKey(field.field, language.code)] =
        field.translations[language.code] ?? "";
    }),
  );
  return drafts;
};

const TranslationFields = ({ entityType, entityId }: TranslationFieldsProps) => {
  const { data, isLoading, isError, error, refetch } =
    useGetEntityTranslationsQuery(
      entityId ? { entityType, entityId } : skipToken,
    );
  const [saveTranslations, { isLoading: isSaving }] =
    useSaveEntityTranslationsMutation();
  const entity = data?.data as EntityTranslations | undefined;
  const original = useMemo(() => toDrafts(entity), [entity]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    setDrafts(original);
  }, [original]);

  if (!entityId) {
    return (
      <p className="text-muted-foreground text-sm">
        Save the item first to add translations.
      </p>
    );
  }
  if (isLoading) return <ASpinner size={48} className="min-h-24" />;
  if (isError)
    return (
      <AErrorMessage error={error} onRetry={refetch} className="min-h-24" />
    );
  if (!entity) return null;
  if (!entity.baseLanguages.length)
    return (
      <p className="text-muted-foreground text-sm">
        No non-English base language has a course for this content yet.
      </p>
    );

  const changes = Object.keys(drafts).filter(
    (key) => drafts[key] !== original[key],
  );

  const handleSave = async () => {
    const translations = changes.map((key) => {
      const [field, languageCode] = key.split("\u0000");
      return { field, languageCode, value: drafts[key] };
    });
    await handleMutation(
      { entityType, entityId, translations },
      saveTranslations,
      "Saving translations...",
    );
  };

  return (
    <div className="space-y-5">
      {entity.fields.map((field) => (
        <div key={field.field} className="space-y-3">
          <div>
            <p className="text-sm font-medium text-white capitalize">
              {field.field}
              {field.required && (
                <span className="text-destructive ml-1">*</span>
              )}
            </p>
            <p className="text-muted-foreground mt-1 rounded-xl border border-dashed border-border px-3 py-2 text-sm whitespace-pre-wrap">
              {field.english || "—"}
            </p>
          </div>
          {entity.baseLanguages.map((language) => (
            <div key={language.id} className="space-y-1">
              <label className="flex items-center gap-2 text-xs text-white">
                {language.nativeName}
                <Badge className="bg-muted text-muted-foreground uppercase">
                  {language.code}
                </Badge>
              </label>
              <textarea
                rows={2}
                value={drafts[draftKey(field.field, language.code)] ?? ""}
                onChange={(event) =>
                  setDrafts((prev) => ({
                    ...prev,
                    [draftKey(field.field, language.code)]: event.target.value,
                  }))
                }
                className="min-h-16 w-full rounded-2xl border border-border bg-transparent px-4 py-2 text-sm text-white outline-none placeholder:text-muted-foreground"
              />
            </div>
          ))}
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        disabled={!changes.length || isSaving}
        onClick={handleSave}
        className="h-11 w-full rounded-2xl"
      >
        {isSaving ? "Saving..." : "Save translations"}
      </Button>
    </div>
  );
};

export default TranslationFields;
