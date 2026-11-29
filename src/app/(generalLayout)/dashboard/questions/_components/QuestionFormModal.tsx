"use client";

import { skipToken } from "@reduxjs/toolkit/query";
import { useEffect, useMemo, useRef, useState } from "react";
import AFieldError from "@/components/form/AFieldError";
import { ChevronDown } from "lucide-react";
import TranslationFields from "@/components/TranslationFields";
import { AIconUpload } from "@/components/form/AIconUpload";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useGetChaptersQuery } from "@/redux/api/chaptersApi";
import { useGetLessonsQuery } from "@/redux/api/lessonsApi";

export interface QuestionFormValues {
  levelId?: string;
  chapterId: string;
  lessonId: string;
  index: number;
  sentenceInEnglish?: string;
  sentenceInLearningLanguage?: string;
  hint?: string;
  fullSentence?: string;
  missingWord?: string;
  audio?: File;
  audioUrl?: string | null;
  speakerName?: string;
  speakerAvatar?: File;
  speakerAvatarUrl?: string | null;
  lineTranslation?: string;
}

interface QuestionFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: QuestionFormValues) => void | Promise<void>;
  defaultValues?: QuestionFormValues;
  questionId?: string;
  title: string;
  description: string;
  submitLabel: string;
  levelOptions: { label: string; value: string }[];
}

type FormOption = {
  label: string;
  value: string;
};

type ChapterApiItem = {
  id: string;
  name: string;
};

type LessonApiItem = {
  id: string;
  index: number;
  lessonType: "DIALOGUE" | "SENTENCE";
};

const emptyValues: QuestionFormValues = {
  levelId: "",
  chapterId: "",
  lessonId: "",
  index: 1,
  sentenceInEnglish: "",
  sentenceInLearningLanguage: "",
  hint: "",
  fullSentence: "",
  missingWord: "",
  audio: undefined,
  speakerName: "",
  speakerAvatar: undefined,
  lineTranslation: "",
};

// Whole-word match (Unicode-aware, mirrors the backend) used to warn when a
// dialogue's missing word is not actually present in the full sentence.
const normalizeForMatch = (value: string) =>
  ` ${value
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()} `;

const phraseInText = (text: string, phrase: string) => {
  const needle = normalizeForMatch(phrase).trim();
  if (!needle) return false;
  return normalizeForMatch(text).includes(` ${needle} `);
};

const QuestionFormModal = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues,
  questionId,
  title,
  description,
  submitLabel,
  levelOptions,
}: QuestionFormModalProps) => {
  const [values, setValues] = useState<QuestionFormValues>(emptyValues);
  const [selectedAudioUrl, setSelectedAudioUrl] = useState<string>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showTranslations, setShowTranslations] = useState(false);
  // currentData (not data): data keeps the previous level's result while the
  // new one loads, which made the effects below reset the chosen chapter.
  const { currentData: chaptersData } = useGetChaptersQuery(
    values.levelId ? { levelId: values.levelId } : skipToken,
  );
  const chapters = useMemo<ChapterApiItem[]>(
    () => chaptersData?.data || [],
    [chaptersData],
  );

  const chapterOptions = useMemo(
    () =>
      chapters.map((chapter) => ({
        label: chapter.name,
        value: chapter.id,
      })),
    [chapters],
  );

  const { currentData: lessonsData } = useGetLessonsQuery(
    values.chapterId ? { chapterId: values.chapterId } : skipToken,
  );
  const chapterLessons = useMemo<LessonApiItem[]>(
    () => (values.chapterId ? lessonsData?.data || [] : []),
    [lessonsData, values.chapterId],
  );
  const selectedLesson = chapterLessons.find(
    (lesson) => lesson.id === values.lessonId,
  );
  const selectedLessonType = selectedLesson?.lessonType as
    "DIALOGUE" | "SENTENCE" | undefined;

  // Reset only when the modal opens. The parent passes a new defaultValues
  // object on every render, so reacting to it would wipe what the user typed.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) {
      setValues(defaultValues ?? emptyValues);
      setErrors({});
    }
    wasOpen.current = open;
  }, [defaultValues, open]);

  useEffect(() => {
    if (!values.audio) {
      setSelectedAudioUrl(undefined);
      return;
    }

    const audioUrl = URL.createObjectURL(values.audio);
    setSelectedAudioUrl(audioUrl);

    return () => URL.revokeObjectURL(audioUrl);
  }, [values.audio]);

  useEffect(() => {
    // Don't pick a default level when a chapter is already set (editing),
    // otherwise the question's chapter would be replaced.
    // Check prev too: on open this runs in the same commit as the reset above,
    // so `values` is still the empty state while prev already holds the
    // question's defaults; overwriting it moved the question to level 1.
    if (!values.levelId && !values.chapterId && levelOptions.length) {
      setValues((prev) =>
        prev.levelId || prev.chapterId
          ? prev
          : { ...prev, levelId: levelOptions[0].value },
      );
    }
  }, [levelOptions, values.levelId, values.chapterId]);

  useEffect(() => {
    // Wait until chapters for the current level have loaded.
    if (!values.levelId || !chaptersData) return;

    // Only correct the state this check was based on. If the modal was just
    // reset to new defaults in the same commit, prev differs: leave it alone.
    const fixChapter = (chapterId: string) =>
      setValues((prev) =>
        prev.levelId !== values.levelId || prev.chapterId !== values.chapterId
          ? prev
          : { ...prev, chapterId, lessonId: "" },
      );

    if (!chapterOptions.length) {
      if (values.chapterId || values.lessonId) fixChapter("");
      return;
    }

    const hasSelectedChapter = chapterOptions.some(
      (chapter: FormOption) => chapter.value === values.chapterId,
    );

    if (!hasSelectedChapter) fixChapter(chapterOptions[0].value);
  }, [
    chaptersData,
    chapterOptions,
    values.chapterId,
    values.lessonId,
    values.levelId,
  ]);

  const filteredLessonOptions = useMemo(() => {
    return chapterLessons.map((lesson) => ({
      label: `${lesson.lessonType} ${lesson.index}`,
      value: lesson.id,
    }));
  }, [chapterLessons]);

  useEffect(() => {
    // Same guard as the chapter effect: skip if prev was reset meanwhile.
    const fixLesson = (lessonId: string) =>
      setValues((prev) =>
        prev.chapterId !== values.chapterId || prev.lessonId !== values.lessonId
          ? prev
          : { ...prev, lessonId },
      );

    if (!values.chapterId) {
      if (values.lessonId) fixLesson("");
      return;
    }

    // Wait until lessons for the current chapter have loaded.
    if (!lessonsData) return;

    if (!filteredLessonOptions.length) {
      if (values.lessonId) fixLesson("");
      return;
    }

    const hasSelectedLesson = filteredLessonOptions.some(
      (lesson: FormOption) => lesson.value === values.lessonId,
    );

    if (!hasSelectedLesson) fixLesson(filteredLessonOptions[0].value);
  }, [lessonsData, filteredLessonOptions, values.chapterId, values.lessonId]);

  const handleFieldChange = (
    key: keyof QuestionFormValues,
    value: QuestionFormValues[keyof QuestionFormValues],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleChapterChange = (value: string) => {
    setValues((prev) => ({
      ...prev,
      chapterId: value,
      lessonId: "",
    }));
    setErrors((prev) => ({ ...prev, chapterId: "" }));
  };

  const handleLevelChange = (value: string) => {
    setValues((prev) => ({
      ...prev,
      levelId: value,
      chapterId: "",
      lessonId: "",
    }));
    setErrors((prev) => ({ ...prev, levelId: "" }));
  };

  const handleSubmit = async () => {
    const nextErrors: Record<string, string> = {};
    if (!values.levelId) nextErrors.levelId = "Level is required";
    if (!values.chapterId) nextErrors.chapterId = "Chapter is required";
    if (!values.lessonId) nextErrors.lessonId = "Lesson is required";
    if (!values.index || values.index < 1)
      nextErrors.index = "Valid index is required";

    if (selectedLessonType === "SENTENCE") {
      if (!values.sentenceInEnglish?.trim())
        nextErrors.sentenceInEnglish = "English sentence is required";
      if (!values.sentenceInLearningLanguage?.trim())
        nextErrors.sentenceInLearningLanguage =
          "Learning language sentence is required";
      if (!values.hint?.trim()) nextErrors.hint = "Hint is required";
    }

    if (selectedLessonType === "DIALOGUE") {
      if (!values.fullSentence?.trim())
        nextErrors.fullSentence = "Full sentence is required";
      if (!values.missingWord?.trim())
        nextErrors.missingWord = "Missing word is required";
      // mirror the backend rule so the author sees it before saving
      if (
        values.fullSentence?.trim() &&
        values.missingWord?.trim() &&
        !phraseInText(values.fullSentence, values.missingWord)
      )
        nextErrors.missingWord =
          "The missing word must appear in the full sentence";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    await onSubmit({
      ...values,
      sentenceInEnglish: values.sentenceInEnglish?.trim() || undefined,
      sentenceInLearningLanguage:
        values.sentenceInLearningLanguage?.trim() || undefined,
      hint: values.hint?.trim() || undefined,
      fullSentence: values.fullSentence?.trim() || undefined,
      missingWord: values.missingWord?.trim() || undefined,
      // empty strings are sent on purpose: they clear the value on update
      speakerName:
        selectedLessonType === "DIALOGUE"
          ? (values.speakerName ?? "").trim()
          : undefined,
      lineTranslation:
        selectedLessonType === "DIALOGUE"
          ? (values.lineTranslation ?? "").trim()
          : undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[92vh] max-w-[720px] overflow-y-auto rounded-[22px] border-border bg-card px-8 py-8 sm:px-10"
      >
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-[30px] font-bold text-white">
            {title}
          </DialogTitle>
          <DialogDescription className="mt-1 text-base text-card-foreground">
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <label className="text-sm font-medium text-white">
                Index <span className="text-destructive">*</span>
              </label>
              <Input
                type="number"
                min="1"
                value={values.index}
                onChange={(event) =>
                  handleFieldChange("index", Number(event.target.value))
                }
                className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
              />
              <AFieldError message={errors.index} />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-white">
                Lesson Type
              </label>
              <div className="flex h-12 items-center rounded-2xl border border-border bg-transparent px-5 text-sm text-white">
                {selectedLessonType || "Select lesson first"}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <label className="text-sm font-medium text-white">
                Level <span className="text-destructive">*</span>
              </label>
              <Select value={values.levelId} onValueChange={handleLevelChange}>
                <SelectTrigger className="h-12! w-full rounded-2xl border-border bg-transparent px-5 text-white">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent className="border-border bg-card text-white">
                  {levelOptions.map((level: FormOption) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <AFieldError message={errors.levelId} />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium text-white">
                Chapter <span className="text-destructive">*</span>
              </label>
              <Select
                value={values.chapterId}
                onValueChange={handleChapterChange}
              >
                <SelectTrigger className="h-12! w-full rounded-2xl border-border bg-transparent px-5 text-white">
                  <SelectValue placeholder="Select chapter" />
                </SelectTrigger>
                <SelectContent className="border-border bg-card text-white">
                  {chapterOptions.length ? (
                    chapterOptions.map((chapter: FormOption) => (
                      <SelectItem key={chapter.value} value={chapter.value}>
                        {chapter.label}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-sm text-card-foreground">
                      No chapters found
                    </div>
                  )}
                </SelectContent>
              </Select>
              <AFieldError message={errors.chapterId} />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-white">
              Lesson <span className="text-destructive">*</span>
            </label>
            <Select
              value={values.lessonId}
              onValueChange={(value) => handleFieldChange("lessonId", value)}
            >
              <SelectTrigger className="h-12! w-full rounded-2xl border-border bg-transparent px-5 text-white">
                <SelectValue placeholder="Select lesson" />
              </SelectTrigger>
              <SelectContent className="border-border bg-card text-white">
                {filteredLessonOptions.length ? (
                  filteredLessonOptions.map((lesson: FormOption) => (
                    <SelectItem key={lesson.value} value={lesson.value}>
                      {lesson.label}
                    </SelectItem>
                  ))
                ) : (
                  <div className="px-3 py-2 text-sm text-card-foreground">
                    No lessons found
                  </div>
                )}
              </SelectContent>
            </Select>
            <AFieldError message={errors.lessonId} />
          </div>

          {selectedLessonType === "SENTENCE" ? (
            <>
              <div className="space-y-3">
                <label className="text-sm font-medium text-white">
                  Sentence in English <span className="text-destructive">*</span>
                </label>
                <Input
                  value={values.sentenceInEnglish || ""}
                  onChange={(event) =>
                    handleFieldChange("sentenceInEnglish", event.target.value)
                  }
                  className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
                />
                <AFieldError message={errors.sentenceInEnglish} />
              </div>
              <div className="space-y-3">
                <label className="text-sm font-medium text-white">
                  Sentence in Learning Language{" "}
                  <span className="text-destructive">*</span>
                </label>
                <Input
                  value={values.sentenceInLearningLanguage || ""}
                  onChange={(event) =>
                    handleFieldChange(
                      "sentenceInLearningLanguage",
                      event.target.value,
                    )
                  }
                  className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
                />
                <AFieldError message={errors.sentenceInLearningLanguage} />
              </div>
              <div className="space-y-3">
                <label className="text-sm font-medium text-white">
                  Hint <span className="text-destructive">*</span>
                </label>
                <Input
                  value={values.hint || ""}
                  onChange={(event) =>
                    handleFieldChange("hint", event.target.value)
                  }
                  className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
                />
                <AFieldError message={errors.hint} />
              </div>
            </>
          ) : selectedLessonType === "DIALOGUE" ? (
            <>
              <div className="space-y-3">
                <label className="text-sm font-medium text-white">
                  Full Sentence <span className="text-destructive">*</span>
                </label>
                <Input
                  value={values.fullSentence || ""}
                  onChange={(event) =>
                    handleFieldChange("fullSentence", event.target.value)
                  }
                  className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
                />
                <AFieldError message={errors.fullSentence} />
              </div>
              <div className="space-y-3">
                <label className="text-sm font-medium text-white">
                  Missing Word <span className="text-destructive">*</span>
                </label>
                <Input
                  value={values.missingWord || ""}
                  onChange={(event) =>
                    handleFieldChange("missingWord", event.target.value)
                  }
                  className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
                />
                <AFieldError message={errors.missingWord} />
              </div>
              <div className="space-y-3">
                <label className="text-sm font-medium text-white">
                  Speaker name
                </label>
                <Input
                  value={values.speakerName || ""}
                  onChange={(event) =>
                    handleFieldChange("speakerName", event.target.value)
                  }
                  className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
                />
              </div>
              <AIconUpload
                label="Speaker avatar"
                currentUrl={values.speakerAvatarUrl || undefined}
                resetKey={open}
                onChange={(file) =>
                  handleFieldChange("speakerAvatar", file ?? undefined)
                }
              />
              <div className="space-y-3">
                <label className="text-sm font-medium text-white">
                  Line translation (English)
                </label>
                <textarea
                  rows={3}
                  value={values.lineTranslation || ""}
                  onChange={(event) =>
                    handleFieldChange("lineTranslation", event.target.value)
                  }
                  className="min-h-20 w-full rounded-2xl border border-border bg-transparent px-5 py-3 text-white outline-none placeholder:text-muted-foreground"
                />
                <p className="text-muted-foreground text-xs">
                  Meaning of the whole line. Never insert the missing word.
                </p>
              </div>
            </>
          ) : null}

          <div className="space-y-3">
            <label className="text-sm font-medium text-white">Audio</label>
            <Input
              key={open ? "open" : "closed"}
              type="file"
              accept="audio/*"
              onChange={(event) =>
                handleFieldChange("audio", event.target.files?.[0])
              }
              className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
            />
            {selectedAudioUrl || values.audioUrl ? (
              <audio
                className="w-full"
                controls
                preload="none"
                src={selectedAudioUrl || values.audioUrl || undefined}
                aria-label="Question audio"
              />
            ) : null}
          </div>

          {questionId && selectedLessonType && (
            <div className="space-y-3 rounded-2xl border border-border p-4">
              <button
                type="button"
                onClick={() => setShowTranslations((prev) => !prev)}
                className="flex w-full items-center justify-between text-sm font-medium text-white"
              >
                Translations
                <ChevronDown
                  className={`size-4 transition-transform ${showTranslations ? "rotate-180" : ""}`}
                />
              </button>
              {showTranslations && (
                <TranslationFields
                  entityType="QUESTION"
                  entityId={questionId}
                />
              )}
            </div>
          )}

          <Button
            type="button"
            onClick={handleSubmit}
            className="h-12 w-full rounded-2xl text-base"
          >
            {submitLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QuestionFormModal;
