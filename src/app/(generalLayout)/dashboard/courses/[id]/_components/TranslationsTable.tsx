"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Info, Search } from "lucide-react";
import AErrorMessage from "@/components/AErrorMessage";
import ASpinner from "@/components/ui/ASpinner";
import { APagination } from "@/components/ui/APagination";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useGetCourseTranslationsQuery,
  useSaveCourseTranslationsMutation,
} from "@/redux/api/translationsApi";
import { CourseItem } from "../../_components/CourseFormModal";

type TranslationRowItem = {
  key: string;
  entityType: string;
  english: string;
  translation: string;
  required: boolean;
  context: string;
};

const PAGE_SIZE = 50;

const selectClass =
  "h-11! min-w-40 rounded-xl border-border bg-transparent px-4 text-white";

type RowProps = {
  item: TranslationRowItem;
  courseId: string;
  readOnly: boolean;
};

// Hide the internal UUID: "QUESTION:<uuid>:sentence" -> "question · sentence".
// UI-string keys have no colons and are shown as-is.
const friendlyKey = (key: string) => {
  const parts = key.split(":");
  if (parts.length >= 3)
    return `${parts[0].toLowerCase()} · ${parts.slice(2).join(":")}`;
  return key;
};

const TranslationRow = ({ item, courseId, readOnly }: RowProps) => {
  const [save] = useSaveCourseTranslationsMutation();
  const [value, setValue] = useState(item.translation);
  const [savedValue, setSavedValue] = useState(item.translation);
  const [justSaved, setJustSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  const handleBlur = async () => {
    if (readOnly || value === savedValue) return;
    try {
      await save({ id: courseId, items: [{ key: item.key, value }] }).unwrap();
      setSavedValue(value);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2000);
    } catch (err) {
      const message = (err as { data?: { message?: string } })?.data?.message;
      toast.error(message || "Could not save the translation");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.key);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy the key");
    }
  };

  return (
    <tr className="border-t border-border align-top">
      <td className="text-muted-foreground max-w-[220px] px-4 py-3 text-xs">
        {item.context}
      </td>
      <td className="max-w-[200px] px-4 py-3">
        <button
          type="button"
          onClick={handleCopy}
          title="Copy key"
          className="text-muted-foreground flex items-start gap-1 text-left font-mono text-[11px] break-all hover:text-white"
        >
          {copied ? (
            <Check className="mt-0.5 size-3 shrink-0" />
          ) : (
            <Copy className="mt-0.5 size-3 shrink-0" />
          )}
          {friendlyKey(item.key)}
        </button>
      </td>
      <td className="max-w-[280px] px-4 py-3 text-white whitespace-pre-wrap">
        {item.english || <span className="text-muted-foreground">—</span>}
      </td>
      <td className="min-w-[280px] px-4 py-3">
        <textarea
          ref={area}
          rows={1}
          value={value}
          readOnly={readOnly}
          onChange={(event) => setValue(event.target.value)}
          onBlur={handleBlur}
          placeholder={item.required ? "Required" : "Optional"}
          className="w-full resize-none overflow-hidden rounded-xl border border-border bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-muted-foreground read-only:opacity-70"
        />
        <div className="mt-1 flex h-4 items-center gap-2 text-xs">
          {item.required && (
            <Badge className="bg-primary/15 text-primary">required</Badge>
          )}
          {justSaved && <span className="text-green-600">saved</span>}
        </div>
      </td>
    </tr>
  );
};

const TranslationsTable = ({
  course,
  isReadOnly,
}: {
  course: CourseItem;
  isReadOnly: boolean;
}) => {
  const [status, setStatus] = useState<"missing" | "translated" | "all">(
    "missing",
  );
  const [entityType, setEntityType] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetCourseTranslationsQuery({
      id: course.id,
      status,
      entityType:
        entityType === "all" ? undefined : (entityType as "CHAPTER" | "QUESTION"),
      search: search || undefined,
      page,
      limit: PAGE_SIZE,
    });
  const items: TranslationRowItem[] = data?.data?.items || [];
  const total: number = data?.data?.meta?.total ?? 0;

  return (
    <div className="space-y-5">
      <h3 className="text-2xl font-semibold text-white">Translations</h3>

      {isReadOnly && (
        <div className="text-card-foreground flex items-start gap-3 rounded-2xl border border-border bg-card/60 p-4 text-sm">
          <Info className="mt-0.5 size-4 shrink-0" />
          This course uses English as its base language. English is edited on
          the content itself (chapters, questions and interface texts), so this
          list is read-only.
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="relative w-full max-w-md">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search text or key"
            className="h-11 rounded-xl border-border bg-card pl-12 text-white"
          />
        </div>
        <Select
          value={status}
          onValueChange={(value) => {
            setStatus(value as typeof status);
            setPage(1);
          }}
        >
          <SelectTrigger className={selectClass}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-border bg-card text-white">
            <SelectItem value="missing">Missing</SelectItem>
            <SelectItem value="translated">Translated</SelectItem>
            <SelectItem value="all">All</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={entityType}
          onValueChange={(value) => {
            setEntityType(value);
            setPage(1);
          }}
        >
          <SelectTrigger className={selectClass}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-border bg-card text-white">
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="CHAPTER">Chapter</SelectItem>
            <SelectItem value="QUESTION">Question</SelectItem>
            <SelectItem value="UI_STRING">Interface text</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <ASpinner size={100} className="min-h-[240px]" />
      ) : isError ? (
        <AErrorMessage error={error} onRetry={refetch} className="min-h-[240px]" />
      ) : items.length ? (
        <div
          className={`overflow-x-auto rounded-2xl border border-border ${isFetching ? "opacity-70" : ""}`}
        >
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-card text-xs tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Context</th>
                <th className="px-4 py-3 font-medium">Key</th>
                <th className="px-4 py-3 font-medium">English</th>
                <th className="px-4 py-3 font-medium">Translation</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <TranslationRow
                  key={`${course.id}:${item.key}`}
                  item={item}
                  courseId={course.id}
                  readOnly={isReadOnly}
                />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex min-h-[200px] items-center justify-center rounded-[28px] border border-dashed border-border bg-card/40 text-center">
          <p className="text-card-foreground">
            {status === "missing" && !search && entityType === "all"
              ? "Nothing is missing. Every item has a translation."
              : "No items match these filters."}
          </p>
        </div>
      )}

      {total > PAGE_SIZE && (
        <APagination
          totalItems={total}
          itemsPerPage={PAGE_SIZE}
          currentPage={page}
          setCurrentPage={setPage}
          initialPage={page}
        />
      )}
    </div>
  );
};

export default TranslationsTable;
