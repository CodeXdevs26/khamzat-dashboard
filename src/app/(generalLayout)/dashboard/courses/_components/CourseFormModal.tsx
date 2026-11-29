"use client";

import { useEffect, useMemo, useState } from "react";
import AForm from "@/components/form/AForm";
import { AInput } from "@/components/form/AInput";
import { AFormSelect } from "@/components/form/AFormSelect";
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
  useCreateCourseMutation,
  useUpdateCourseMutation,
} from "@/redux/api/coursesApi";
import { useGetLanguagesQuery } from "@/redux/api/languagesApi";
import { courseSchema, CourseFormValues } from "@/validations/courses.validation";
import handleMutation from "@/utils/handleMutation";

export type CourseLanguage = {
  id: string;
  code: string;
  nameEnglish: string;
  nativeName: string;
};

export type CourseItem = {
  id: string;
  title: string;
  icon?: string;
  status: "DRAFT" | "PUBLISHED";
  sortIndex: number;
  enrolledCount: number;
  translationProgress: {
    translated: number;
    total: number;
    percent: number;
  } | null;
  targetLanguage: CourseLanguage;
  baseLanguage: CourseLanguage;
};

interface CourseFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course?: CourseItem | null;
}

const toOption = (language: CourseLanguage) => ({
  label: `${language.nameEnglish} (${language.nativeName})`,
  value: language.id,
});

const CourseFormModal = ({ open, onOpenChange, course }: CourseFormModalProps) => {
  const [iconFile, setIconFile] = useState<File | null>(null);
  const { data: targetData } = useGetLanguagesQuery({ isTarget: true });
  const { data: baseData } = useGetLanguagesQuery({ isBase: true });
  const [createCourse, { isLoading: isCreating }] = useCreateCourseMutation();
  const [updateCourse, { isLoading: isUpdating }] = useUpdateCourseMutation();
  const isEdit = !!course;

  const targetOptions = useMemo(
    () => ((targetData?.data as CourseLanguage[] | undefined) || []).map(toOption),
    [targetData],
  );
  const baseOptions = useMemo(
    () => ((baseData?.data as CourseLanguage[] | undefined) || []).map(toOption),
    [baseData],
  );

  useEffect(() => {
    setIconFile(null);
  }, [open]);

  const handleSubmit = async (values: CourseFormValues) => {
    const formData = new FormData();
    if (iconFile) formData.append("icon", iconFile);
    const onSuccess = () => onOpenChange(false);

    if (isEdit) {
      // the language pair cannot be changed after creation
      formData.append(
        "payload",
        JSON.stringify({ title: values.title, sortIndex: values.sortIndex }),
      );
      await handleMutation(
        { id: course.id, data: formData },
        updateCourse,
        "Updating course...",
        onSuccess,
      );
    } else {
      formData.append("payload", JSON.stringify(values));
      await handleMutation(formData, createCourse, "Creating course...", onSuccess);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[92vh] max-w-[640px] overflow-y-auto rounded-[22px] border-border bg-card px-8 py-8 sm:px-10"
      >
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-[30px] font-bold text-white">
            {isEdit ? "Edit Course" : "New Course"}
          </DialogTitle>
          <DialogDescription className="mt-1 text-base text-card-foreground">
            {isEdit
              ? "Update the course title, icon and order"
              : "Pair a target language with the base language it is taught in"}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4">
          <AForm<CourseFormValues>
            key={course?.id ?? "new"}
            schema={courseSchema}
            defaultValues={{
              targetLanguageId: course?.targetLanguage.id ?? "",
              baseLanguageId: course?.baseLanguage.id ?? "",
              title: course?.title ?? "",
              sortIndex: course?.sortIndex ?? 0,
            }}
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <AFormSelect
              name="targetLanguageId"
              label="Target language (learned)"
              placeholder="Select target language"
              options={
                isEdit && course ? [toOption(course.targetLanguage)] : targetOptions
              }
              disabled={isEdit}
              required
            />
            <AFormSelect
              name="baseLanguageId"
              label="Base language (explained in)"
              placeholder="Select base language"
              options={
                isEdit && course ? [toOption(course.baseLanguage)] : baseOptions
              }
              disabled={isEdit}
              required
            />
            <div className="space-y-1">
              <AInput
                name="title"
                label="Title"
                placeholder="Course title"
                required
                className="h-12 rounded-2xl"
              />
              <p className="text-muted-foreground text-xs">
                Course name in the base language, e.g. Tschetschenisch
              </p>
            </div>
            <AInput
              name="sortIndex"
              label="Sort index"
              type="number"
              placeholder="0"
              className="h-12 rounded-2xl"
            />
            <AIconUpload
              label="Icon (optional)"
              currentUrl={course?.icon}
              resetKey={open}
              onChange={setIconFile}
            />
            <Button
              type="submit"
              disabled={isCreating || isUpdating}
              className="h-12 w-full rounded-2xl text-base"
            >
              {isEdit
                ? isUpdating
                  ? "Updating..."
                  : "Update"
                : isCreating
                  ? "Submitting..."
                  : "Submit"}
            </Button>
          </AForm>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CourseFormModal;
