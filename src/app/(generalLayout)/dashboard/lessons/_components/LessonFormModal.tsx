"use client";

import { skipToken } from "@reduxjs/toolkit/query";
import { useEffect, useMemo, useRef, useState } from "react";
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
import AFieldError from "@/components/form/AFieldError";

export interface LessonFormValues {
  levelId?: string;
  lessonType: string;
  chapterId: string;
  index: number;
}

type ChapterOption = {
  label: string;
  value: string;
};

type ChapterApiItem = {
  id: string;
  name: string;
};

interface LessonFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: LessonFormValues) => void | Promise<void>;
  defaultValues?: LessonFormValues;
  title: string;
  description: string;
  submitLabel: string;
  levelOptions: { label: string; value: string }[];
  lessonTypeOptions: string[];
}

const emptyValues: LessonFormValues = {
  levelId: "",
  lessonType: "",
  chapterId: "",
  index: 1,
};

const LessonFormModal = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues,
  title,
  description,
  submitLabel,
  levelOptions,
  lessonTypeOptions,
}: LessonFormModalProps) => {
  const [values, setValues] = useState<LessonFormValues>(emptyValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // currentData (not data): data keeps the previous level's chapters while
  // the new ones load, which made the effect below reset the chosen chapter.
  const { currentData: chaptersData } = useGetChaptersQuery(
    values.levelId ? { levelId: values.levelId } : skipToken,
  );
  const filteredChapterOptions = useMemo<ChapterOption[]>(
    () =>
      ((chaptersData?.data as ChapterApiItem[] | undefined) || []).map(
        (chapter) => ({
          label: chapter.name,
          value: chapter.id,
        }),
      ),
    [chaptersData],
  );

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
    // Check prev too: on open this runs in the same commit as the reset above,
    // so `values` is still the old state while prev already holds the
    // defaults; overwriting them moved the lesson to the first level.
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

    // Only correct the state this check was based on; skip if prev was reset.
    const fixChapter = (chapterId: string) =>
      setValues((prev) =>
        prev.levelId !== values.levelId || prev.chapterId !== values.chapterId
          ? prev
          : { ...prev, chapterId },
      );

    if (!filteredChapterOptions.length) {
      if (values.chapterId) fixChapter("");
      return;
    }

    if (
      !filteredChapterOptions.some(
        (chapter) => chapter.value === values.chapterId,
      )
    ) {
      fixChapter(filteredChapterOptions[0].value);
    }
  }, [chaptersData, filteredChapterOptions, values.chapterId, values.levelId]);

  const handleFieldChange = (
    key: keyof LessonFormValues,
    value: LessonFormValues[keyof LessonFormValues],
  ) => {
    setValues((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "levelId" ? { chapterId: "" } : {}),
    }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleSubmit = async () => {
    const nextErrors: Record<string, string> = {};
    if (!values.levelId) nextErrors.levelId = "Level is required";
    if (!values.chapterId) nextErrors.chapterId = "Chapter name is required";
    if (!values.lessonType) nextErrors.lessonType = "Lesson type is required";
    if (!values.index || values.index < 1)
      nextErrors.index = "Valid lesson index is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    await onSubmit(values);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-w-[640px] rounded-[22px] border-border bg-card px-8 py-8 sm:px-10"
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
            <label className="text-sm font-medium text-white">Level</label>
            <Select
              value={values.levelId}
              onValueChange={(value) => handleFieldChange("levelId", value)}
            >
              <SelectTrigger className="h-12! w-full rounded-2xl border-border bg-transparent px-5 text-white">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent className="border-border bg-card text-white">
                {levelOptions.map((level) => (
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
              Chapter name <span className="text-destructive">*</span>
            </label>
            <Select
              value={values.chapterId}
              onValueChange={(value) => handleFieldChange("chapterId", value)}
            >
              <SelectTrigger className="h-12! w-full rounded-2xl border-border bg-transparent px-5 text-white">
                <SelectValue placeholder="Chapter name" />
              </SelectTrigger>
              <SelectContent className="border-border bg-card text-white">
                {filteredChapterOptions.length ? (
                  filteredChapterOptions.map(
                    (chapter: { label: string; value: string }) => (
                      <SelectItem key={chapter.value} value={chapter.value}>
                        {chapter.label}
                      </SelectItem>
                    ),
                  )
                ) : (
                  <div className="px-3 py-2 text-sm text-card-foreground">
                    No chapter found
                  </div>
                )}
              </SelectContent>
            </Select>
            <AFieldError message={errors.chapterId} />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-white">
              Lesson Type <span className="text-destructive">*</span>
            </label>
            <Select
              value={values.lessonType}
              onValueChange={(value) => handleFieldChange("lessonType", value)}
            >
              <SelectTrigger className="h-12! w-full rounded-2xl border-border bg-transparent px-5 text-white">
                <SelectValue placeholder="Lesson Type" />
              </SelectTrigger>
              <SelectContent className="border-border bg-card text-white">
                {lessonTypeOptions.map((lessonType) => (
                  <SelectItem key={lessonType} value={lessonType}>
                    {lessonType}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <AFieldError message={errors.lessonType} />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-white">
              Lesson Index <span className="text-destructive">*</span>
            </label>
            <Input
              type="number"
              value={values.index}
              onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                handleFieldChange("index", Number(event.target.value))
              }
              placeholder="1"
              min="1"
              className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
            />
            <AFieldError message={errors.index} />
          </div>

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

export default LessonFormModal;
