"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { ArrowLeft, Download, Eye, EyeOff, Upload } from "lucide-react";
import AErrorMessage from "@/components/AErrorMessage";
import ASpinner from "@/components/ui/ASpinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  useGetCourseQuery,
  useUpdateCourseStatusMutation,
} from "@/redux/api/coursesApi";
import { baseApi } from "@/redux/api/baseApi";
import handleMutation from "@/utils/handleMutation";
import { downloadFile, uploadFile } from "@/utils/file";
import { CourseItem } from "../../_components/CourseFormModal";
import TranslationsTable from "./TranslationsTable";
import ImportResultDialog, { ImportResult } from "./ImportResultDialog";

const CourseDetailContainer = ({ courseId }: { courseId: string }) => {
  const dispatch = useDispatch();
  const fileInput = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const { data, isLoading, isError, error, refetch } =
    useGetCourseQuery(courseId);
  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateCourseStatusMutation();
  const course = data?.data as CourseItem | undefined;

  if (isLoading) return <ASpinner size={120} className="min-h-[320px]" />;
  if (isError || !course)
    return (
      <AErrorMessage error={error} onRetry={refetch} className="min-h-[320px]" />
    );

  const progress = course.translationProgress ?? {
    translated: 0,
    total: 0,
    percent: 0,
  };
  const missing = progress.total - progress.translated;
  const isPublished = course.status === "PUBLISHED";
  const isEnglishBase = course.baseLanguage.code === "en";
  const canPublish = isPublished || missing <= 0;

  const handleToggleStatus = async () => {
    await handleMutation(
      { id: course.id, status: isPublished ? "DRAFT" : "PUBLISHED" },
      updateStatus,
      isPublished ? "Unpublishing course..." : "Publishing course...",
    );
  };

  const handleExport = async (status: "all" | "missing") => {
    try {
      await downloadFile(
        `/courses/${course.id}/translations/export?status=${status}`,
        `${course.targetLanguage.code}-${course.baseLanguage.code}-translations.csv`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Export failed");
    }
  };

  const handleImport = async (file: File) => {
    setIsImporting(true);
    try {
      const res = await uploadFile<{ data: ImportResult }>(
        `/courses/${course.id}/translations/import`,
        file,
      );
      setImportResult(res.data);
      dispatch(baseApi.util.invalidateTags(["translations", "courses"]));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Import failed");
    } finally {
      setIsImporting(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const publishButton = (
    <Button
      onClick={handleToggleStatus}
      disabled={!canPublish || isUpdatingStatus}
      variant={isPublished ? "outline" : "default"}
      className="h-11 rounded-xl px-5 text-sm"
    >
      {isPublished ? (
        <EyeOff className="size-4" />
      ) : (
        <Eye className="size-4" />
      )}
      {isPublished ? "Unpublish" : "Publish"}
    </Button>
  );

  return (
    <div className="space-y-8 pt-8">
      <Link
        href="/dashboard/courses"
        className="text-muted-foreground inline-flex items-center gap-2 text-sm hover:text-white"
      >
        <ArrowLeft className="size-4" />
        Back to courses
      </Link>

      <div className="space-y-5 rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-[32px] font-bold text-white">{course.title}</h2>
            <p className="text-secondary-foreground flex flex-wrap items-center gap-2">
              {course.targetLanguage.nameEnglish}
              <span className="text-muted-foreground">→</span>
              {course.baseLanguage.nameEnglish}
              <Badge
                className={
                  isPublished
                    ? "bg-green-600/20 text-green-600"
                    : "bg-muted text-muted-foreground"
                }
              >
                {isPublished ? "Published" : "Draft"}
              </Badge>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-11 rounded-xl px-5 text-sm">
                  <Download className="size-4" />
                  Export CSV
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="border-border bg-card text-white"
              >
                <DropdownMenuItem onClick={() => handleExport("all")}>
                  All items
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport("missing")}>
                  Missing only
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {!isEnglishBase && (
              <>
                <input
                  ref={fileInput}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) handleImport(file);
                  }}
                />
                <Button
                  variant="outline"
                  disabled={isImporting}
                  onClick={() => fileInput.current?.click()}
                  className="h-11 rounded-xl px-5 text-sm"
                >
                  <Upload className="size-4" />
                  {isImporting ? "Importing..." : "Import CSV"}
                </Button>
              </>
            )}

            {canPublish ? (
              publishButton
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span tabIndex={0}>{publishButton}</span>
                </TooltipTrigger>
                <TooltipContent>
                  {missing} {missing === 1 ? "item still needs" : "items still need"}{" "}
                  a translation
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full ${
                progress.percent >= 100 ? "bg-green-600" : "bg-primary"
              }`}
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <p className="text-muted-foreground text-sm">
            {progress.translated} / {progress.total} translated ({progress.percent} %)
          </p>
        </div>
      </div>

      <TranslationsTable course={course} isReadOnly={isEnglishBase} />

      <ImportResultDialog
        result={importResult}
        onClose={() => setImportResult(null)}
      />
    </div>
  );
};

export default CourseDetailContainer;
