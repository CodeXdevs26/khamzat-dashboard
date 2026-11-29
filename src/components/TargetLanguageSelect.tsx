"use client";

import { useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks/hooks";
import { useGetLanguagesQuery } from "@/redux/api/languagesApi";
import {
  selectTargetLanguageId,
  setTargetLanguageId,
} from "@/redux/slice/contentScopeSlice";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type TargetLanguage = {
  id: string;
  nameEnglish: string;
  nativeName: string;
};

const TargetLanguageSelect = () => {
  const dispatch = useAppDispatch();
  const targetLanguageId = useAppSelector(selectTargetLanguageId);
  const { data } = useGetLanguagesQuery({ isTarget: true });
  const languages = useMemo<TargetLanguage[]>(() => data?.data || [], [data]);

  // default to the first target language, or recover from a stale persisted id
  useEffect(() => {
    if (!languages.length) return;
    if (!languages.some((language) => language.id === targetLanguageId)) {
      dispatch(setTargetLanguageId(languages[0].id));
    }
  }, [languages, targetLanguageId, dispatch]);

  const value = languages.some((language) => language.id === targetLanguageId)
    ? targetLanguageId
    : "";

  return (
    <Select
      value={value}
      onValueChange={(next) => dispatch(setTargetLanguageId(next))}
    >
      <SelectTrigger className="h-12! min-w-40 rounded-xl border-border bg-transparent px-4 text-white">
        <SelectValue placeholder="Target language" />
      </SelectTrigger>
      <SelectContent className="border-border bg-card text-white">
        {languages.map((language) => (
          <SelectItem key={language.id} value={language.id}>
            {language.nameEnglish} ({language.nativeName})
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default TargetLanguageSelect;
