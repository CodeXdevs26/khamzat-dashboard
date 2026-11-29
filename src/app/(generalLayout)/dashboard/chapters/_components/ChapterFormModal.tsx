"use client";

import { useEffect, useRef, useState } from "react";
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
import AFieldError from "@/components/form/AFieldError";
import { ChevronDown } from "lucide-react";
import TranslationFields from "@/components/TranslationFields";

export interface ChapterFormValues {
  name: string;
  levelId: string;
  index: number;
  note?: string;
}

interface ChapterFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: ChapterFormValues) => void | Promise<void>;
  defaultValues?: ChapterFormValues;
  title: string;
  description: string;
  submitLabel: string;
  levelOptions: { label: string; value: string }[];
  chapterId?: string;
}

const emptyValues: ChapterFormValues = {
  name: "",
  levelId: "",
  index: 1,
  note: "",
};

const ChapterFormModal = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues,
  title,
  description,
  submitLabel,
  levelOptions,
  chapterId,
}: ChapterFormModalProps) => {
  const [values, setValues] = useState<ChapterFormValues>(emptyValues);
  const [showTranslations, setShowTranslations] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset only when the modal opens. The parent passes a new defaultValues
  // object on every render, so reacting to it would wipe what the user typed.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) {
      setValues(defaultValues ?? emptyValues);
      setShowTranslations(false);
      setErrors({});
    }
    wasOpen.current = open;
  }, [defaultValues, open]);

  const handleFieldChange = (
    key: keyof ChapterFormValues,
    value: ChapterFormValues[keyof ChapterFormValues],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleSubmit = async () => {
    const nextErrors: Record<string, string> = {};
    if (!values.name.trim()) nextErrors.name = "Chapter name is required";
    if (!values.levelId) nextErrors.levelId = "Chapter level is required";
    if (!values.index || values.index < 1)
      nextErrors.index = "Valid chapter index is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    await onSubmit({
      ...values,
      name: values.name.trim(),
      note: values.note?.trim() || undefined,
    });
  };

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
              Chapter name <span className="text-destructive">*</span>
            </label>
            <Input
              value={values.name}
              onChange={(event) => handleFieldChange("name", event.target.value)}
              placeholder="Chapter name"
              className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
            />
            <AFieldError message={errors.name} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <label className="text-sm font-medium text-white">
                Chapter level <span className="text-destructive">*</span>
              </label>
              <Select
                value={values.levelId}
                onValueChange={(value) => handleFieldChange("levelId", value)}
              >
                <SelectTrigger className="h-12! w-full rounded-2xl border-border bg-transparent px-5 text-white">
                  <SelectValue placeholder="Chapter level" />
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
                Chapter Index <span className="text-destructive">*</span>
              </label>
              <Input
                type="number"
                value={values.index}
                onChange={(event) =>
                  handleFieldChange("index", Number(event.target.value))
                }
                placeholder="1"
                min="1"
                className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
              />
              <AFieldError message={errors.index} />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-white">
              Chapter note
            </label>
            <textarea
              value={values.note || ""}
              onChange={(event) => handleFieldChange("note", event.target.value)}
              placeholder="Optional note"
              rows={4}
              className="min-h-28 w-full rounded-2xl border border-border bg-transparent px-5 py-3 text-white outline-none placeholder:text-muted-foreground"
            />
          </div>

          {chapterId && (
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
                <TranslationFields entityType="CHAPTER" entityId={chapterId} />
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

export default ChapterFormModal;
