"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import AFieldError from "@/components/form/AFieldError";
import TranslationFields from "@/components/TranslationFields";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetLessonsQuery } from "@/redux/api/lessonsApi";

export interface WordItem {
  id: string;
  text: string;
  translation: string;
  audio?: string | null;
  targetLanguageId: string;
  levels: { id: string; name: string; index: number }[];
  lessonIds: string[];
  missingLanguages?: string[];
}

export interface WordFormValues {
  text: string;
  translation: string;
  levelIds: string[];
  lessonId: string | null;
  audio?: File;
}

type LessonApiItem = {
  id: string;
  index: number;
  lessonType: string;
  chapter?: { name: string; index: number; levelId: string };
};

interface WordFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: WordFormValues) => void | Promise<void>;
  levels: { id: string; name: string }[];
  targetLanguageId: string;
  word?: WordItem | null;
  title: string;
  description: string;
  submitLabel: string;
}

const NO_LESSON = "none";

const WordFormModal = ({
  open,
  onOpenChange,
  onSubmit,
  levels,
  targetLanguageId,
  word,
  title,
  description,
  submitLabel,
}: WordFormModalProps) => {
  const [text, setText] = useState("");
  const [translation, setTranslation] = useState("");
  const [levelIds, setLevelIds] = useState<string[]>([]);
  const [lessonId, setLessonId] = useState(NO_LESSON);
  const [audio, setAudio] = useState<File | undefined>();
  const [audioPreview, setAudioPreview] = useState<string>();
  const [showTranslations, setShowTranslations] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset only when the modal opens (the parent re-renders constantly).
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) {
      setText(word?.text ?? "");
      setTranslation(word?.translation ?? "");
      setLevelIds(word?.levels.map((level) => level.id) ?? []);
      setLessonId(word?.lessonIds[0] ?? NO_LESSON);
      setAudio(undefined);
      setShowTranslations(false);
      setErrors({});
    }
    wasOpen.current = open;
  }, [open, word]);

  useEffect(() => {
    if (!audio) {
      setAudioPreview(undefined);
      return;
    }
    const url = URL.createObjectURL(audio);
    setAudioPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [audio]);

  const { data: lessonsData } = useGetLessonsQuery(
    { targetLanguageId },
    { skip: !open || !targetLanguageId },
  );
  const lessonOptions = useMemo(() => {
    const lessons: LessonApiItem[] = lessonsData?.data || [];
    return lessons
      .filter(
        (lesson) =>
          lesson.chapter && levelIds.includes(lesson.chapter.levelId),
      )
      .map((lesson) => ({
        value: lesson.id,
        label: `${lesson.chapter?.name} · ${lesson.lessonType} ${lesson.index}`,
      }));
  }, [lessonsData, levelIds]);

  // drop a lesson that no longer belongs to a selected tower
  useEffect(() => {
    if (
      lessonId !== NO_LESSON &&
      lessonsData &&
      !lessonOptions.some((option) => option.value === lessonId)
    ) {
      setLessonId(NO_LESSON);
    }
  }, [lessonOptions, lessonId, lessonsData]);

  const toggleLevel = (id: string, checked: boolean) => {
    setErrors((prev) => ({ ...prev, levelIds: "" }));
    setLevelIds((prev) =>
      checked ? [...prev, id] : prev.filter((levelId) => levelId !== id),
    );
  };

  const handleSubmit = async () => {
    const nextErrors: Record<string, string> = {};
    if (!text.trim()) nextErrors.text = "Word is required";
    if (!translation.trim()) nextErrors.translation = "Translation is required";
    if (!levelIds.length) nextErrors.levelIds = "Select at least one tower";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    await onSubmit({
      text: text.trim(),
      translation: translation.trim(),
      levelIds,
      lessonId: lessonId === NO_LESSON ? null : lessonId,
      audio,
    });
  };

  const currentAudio = audioPreview || word?.audio || undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[92vh] max-w-[640px] overflow-y-auto rounded-[22px] border-border bg-card px-8 py-8 sm:px-10"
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
          <div className="space-y-3">
            <label className="text-sm font-medium text-white">
              Word <span className="text-destructive">*</span>
            </label>
            <Input
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setErrors((prev) => ({ ...prev, text: "" }));
              }}
              className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
            />
            <AFieldError message={errors.text} />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-medium text-white">
              English translation <span className="text-destructive">*</span>
            </label>
            <Input
              value={translation}
              onChange={(event) => {
                setTranslation(event.target.value);
                setErrors((prev) => ({ ...prev, translation: "" }));
              }}
              className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
            />
            <AFieldError message={errors.translation} />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-white">Audio</label>
            <Input
              key={open ? "open" : "closed"}
              type="file"
              accept="audio/*"
              onChange={(event) => setAudio(event.target.files?.[0])}
              className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
            />
            {currentAudio ? (
              <audio
                className="w-full"
                controls
                preload="none"
                src={currentAudio}
                aria-label="Word audio"
              />
            ) : null}
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-white">
              Towers <span className="text-destructive">*</span>
            </label>
            {levels.length ? (
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border p-4">
                {levels.map((level) => (
                  <label
                    key={level.id}
                    className="flex cursor-pointer items-center gap-2 text-sm text-white"
                  >
                    <Checkbox
                      checked={levelIds.includes(level.id)}
                      onCheckedChange={(checked) =>
                        toggleLevel(level.id, checked === true)
                      }
                    />
                    {level.name}
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">
                This target language has no towers yet.
              </p>
            )}
            <AFieldError message={errors.levelIds} />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-white">
              Lesson (optional)
            </label>
            <Select value={lessonId} onValueChange={setLessonId}>
              <SelectTrigger className="h-12! w-full rounded-2xl border-border bg-transparent px-5 text-white">
                <SelectValue placeholder="No lesson" />
              </SelectTrigger>
              <SelectContent className="border-border bg-card text-white">
                <SelectItem value={NO_LESSON}>No lesson</SelectItem>
                {lessonOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {word && (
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
                <TranslationFields entityType="WORD" entityId={word.id} />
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

export default WordFormModal;
