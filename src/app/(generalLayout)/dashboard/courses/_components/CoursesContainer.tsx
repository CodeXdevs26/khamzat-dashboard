"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AErrorMessage from "@/components/AErrorMessage";
import { AAlertDialog } from "@/components/modal/AAlertDialog";
import ASpinner from "@/components/ui/ASpinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit3, Eye, EyeOff, Languages, Plus, Trash2 } from "lucide-react";
import handleMutation from "@/utils/handleMutation";
import {
  useDeleteCourseMutation,
  useGetCoursesQuery,
  useUpdateCourseStatusMutation,
} from "@/redux/api/coursesApi";
import LanguageFormModal from "../../languages/_components/LanguageFormModal";
import CourseFormModal, { CourseItem } from "./CourseFormModal";

const CoursesContainer = () => {
  const [isCourseOpen, setIsCourseOpen] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const { data, isLoading, isError, error, refetch } =
    useGetCoursesQuery(undefined);
  const [updateStatus] = useUpdateCourseStatusMutation();
  const [deleteCourse] = useDeleteCourseMutation();
  const courses = useMemo<CourseItem[]>(() => data?.data || [], [data]);

  const handleToggleStatus = async (course: CourseItem) => {
    const next = course.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    await handleMutation(
      { id: course.id, status: next },
      updateStatus,
      next === "PUBLISHED" ? "Publishing course..." : "Unpublishing course...",
    );
  };

  const handleDelete = async (course: CourseItem) => {
    await handleMutation(course.id, deleteCourse, "Deleting course...");
  };

  return (
    <div className="space-y-8 pt-8">
      <div className="flex flex-wrap justify-end gap-4">
        <Button
          variant="outline"
          onClick={() => setIsLanguageOpen(true)}
          className="h-11 rounded-xl px-5 text-sm"
        >
          <Plus className="size-4" />
          Add language
        </Button>
        <Button
          onClick={() => setIsCourseOpen(true)}
          className="h-11 rounded-xl px-5 text-sm"
        >
          <Plus className="size-4" />
          New course
        </Button>
      </div>

      {isLoading ? (
        <ASpinner size={120} className="min-h-[320px]" />
      ) : isError ? (
        <AErrorMessage error={error} onRetry={refetch} className="min-h-[320px]" />
      ) : courses.length ? (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-card text-xs tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Target</th>
                <th className="px-4 py-3 font-medium">Base</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Translated</th>
                <th className="px-4 py-3 font-medium">Enrolled</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => {
                const isPublished = course.status === "PUBLISHED";
                return (
                  <tr key={course.id} className="border-t border-border">
                    <td className="px-4 py-3 text-white">
                      <Link
                        href={`/dashboard/courses/${course.id}`}
                        className="hover:underline"
                      >
                        {course.targetLanguage.nameEnglish}
                      </Link>
                      <span className="block text-xs text-muted-foreground">
                        {course.title}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white">
                      {course.baseLanguage.nameEnglish}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        className={
                          isPublished
                            ? "bg-green-600/20 text-green-600"
                            : "bg-muted text-muted-foreground"
                        }
                      >
                        {isPublished ? "Published" : "Draft"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {course.translationProgress ? (
                        <div className="flex min-w-32 items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                            <div
                              className={`h-full rounded-full ${
                                course.translationProgress.percent >= 100
                                  ? "bg-green-600"
                                  : "bg-primary"
                              }`}
                              style={{
                                width: `${course.translationProgress.percent}%`,
                              }}
                            />
                          </div>
                          <span
                            className={`text-xs ${
                              course.translationProgress.percent >= 100
                                ? "text-green-600"
                                : "text-muted-foreground"
                            }`}
                          >
                            {course.translationProgress.percent}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {course.enrolledCount}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button
                          asChild
                          size="icon"
                          variant="ghost"
                          title="Edit translations"
                        >
                          <Link href={`/dashboard/courses/${course.id}`}>
                            <Languages className="size-4" />
                          </Link>
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Edit"
                          onClick={() => setEditingCourse(course)}
                        >
                          <Edit3 className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title={isPublished ? "Unpublish" : "Publish"}
                          onClick={() => handleToggleStatus(course)}
                        >
                          {isPublished ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </Button>
                        <AAlertDialog
                          title="Delete course?"
                          description="A course with enrolled learners cannot be deleted. Unpublish it instead."
                          cancelText="Keep course"
                          actionText="Delete"
                          onAction={() => handleDelete(course)}
                        >
                          <Button
                            size="icon"
                            variant="ghost"
                            title="Delete"
                            className="text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </AAlertDialog>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex min-h-[320px] items-center justify-center rounded-[28px] border border-dashed border-border bg-card/40 text-center">
          <div className="space-y-2">
            <h3 className="text-2xl font-semibold text-white">No courses yet</h3>
            <p className="text-card-foreground">Create a course to get started.</p>
          </div>
        </div>
      )}

      <LanguageFormModal open={isLanguageOpen} onOpenChange={setIsLanguageOpen} />
      <CourseFormModal open={isCourseOpen} onOpenChange={setIsCourseOpen} />
      <CourseFormModal
        open={!!editingCourse}
        onOpenChange={(open) => {
          if (!open) setEditingCourse(null);
        }}
        course={editingCourse}
      />
    </div>
  );
};

export default CoursesContainer;
