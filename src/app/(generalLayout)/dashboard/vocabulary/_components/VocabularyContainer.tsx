"use client";

import { skipToken } from "@reduxjs/toolkit/query";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Edit3,
  Play,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import AErrorMessage from "@/components/AErrorMessage";
import { AAlertDialog } from "@/components/modal/AAlertDialog";
import TargetLanguageSelect from "@/components/TargetLanguageSelect";
import { APagination } from "@/components/ui/APagination";
import ASpinner from "@/components/ui/ASpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetLevelsQuery } from "@/redux/api/levelsApi";
import {
  useCreateWordMutation,
  useDeleteWordMutation,
  useGetWordsQuery,
  useUpdateWordMutation,
} from "@/redux/api/wordsApi";
import { useAppSelector } from "@/redux/hooks/hooks";
import { selectTargetLanguageId } from "@/redux/slice/contentScopeSlice";
import { downloadFile } from "@/utils/file";
import handleMutation from "@/utils/handleMutation";
import WordFormModal, { WordFormValues, WordItem } from "./WordFormModal";
import {
  WordImportDialog,
  WordImportResult,
  WordImportResultDialog,
} from "./WordImportDialogs";

const PAGE_SIZE = 20;
const ALL_TOWERS = "all";

const buildWordFormData = (
  values: WordFormValues,
  targetLanguageId?: string,
) => {
  const formData = new FormData();
  formData.append(
    "payload",
    JSON.stringify({
      ...(targetLanguageId ? { targetLanguageId } : {}),
      text: values.text,
      translation: values.translation,
      levelIds: values.levelIds,
      // create omits it when empty; update uses null to unlink the lesson
      ...(values.lessonId || targetLanguageId === undefined
        ? { lessonId: values.lessonId }
        : {}),
    }),
  );
  if (values.audio) formData.append("audio", values.audio);
  return formData;
};

const VocabularyContainer = () => {
  const targetLanguageId = useAppSelector(selectTargetLanguageId);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [levelId, setLevelId] = useState(ALL_TOWERS);
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editing, setEditing] = useState<WordItem | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importResult, setImportResult] = useState<WordImportResult | null>(
    null,
  );
  const [isExporting, setIsExporting] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data: levelsData } = useGetLevelsQuery(targetLanguageId || skipToken);
  const levels = useMemo<{ id: string; name: string }[]>(
    () => levelsData?.data || [],
    [levelsData],
  );

  // reset the tower filter when the target language changes
  useEffect(() => {
    setLevelId(ALL_TOWERS);
    setPage(1);
  }, [targetLanguageId]);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetWordsQuery(
      targetLanguageId
        ? {
            targetLanguageId,
            levelId: levelId === ALL_TOWERS ? undefined : levelId,
            search: search || undefined,
            page,
            limit: PAGE_SIZE,
          }
        : skipToken,
    );
  const items: WordItem[] = data?.data?.items || [];
  const total: number = data?.data?.meta?.total ?? 0;

  const [createWord] = useCreateWordMutation();
  const [updateWord] = useUpdateWordMutation();
  const [deleteWord] = useDeleteWordMutation();

  const handleCreate = async (values: WordFormValues) => {
    await handleMutation(
      buildWordFormData(values, targetLanguageId),
      createWord,
      "Creating word...",
      () => setIsCreateOpen(false),
    );
  };

  const handleUpdate = async (values: WordFormValues) => {
    if (!editing) return;
    await handleMutation(
      { id: editing.id, data: buildWordFormData(values) },
      updateWord,
      "Updating word...",
      () => setEditing(null),
    );
  };

  const handleDelete = async (word: WordItem) => {
    await handleMutation(word.id, deleteWord, "Deleting word...");
  };

  const handleExport = async () => {
    if (!targetLanguageId) return;
    setIsExporting(true);
    try {
      const params = new URLSearchParams({ targetLanguageId });
      if (levelId !== ALL_TOWERS) params.set("levelId", levelId);
      await downloadFile(`/words/export?${params.toString()}`, "words.csv");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  const playAudio = (url: string) => {
    audioRef.current?.pause();
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.play().catch(() => toast.error("Could not play this audio"));
  };

  useEffect(() => () => audioRef.current?.pause(), []);

  return (
    <>
      <div className="space-y-6 pt-8">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <TargetLanguageSelect />
            <Select
              value={levelId}
              onValueChange={(value) => {
                setLevelId(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-12! min-w-40 rounded-xl border-border bg-transparent px-4 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-border bg-card text-white">
                <SelectItem value={ALL_TOWERS}>All towers</SelectItem>
                {levels.map((level) => (
                  <SelectItem key={level.id} value={level.id}>
                    {level.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="relative w-full min-w-64 sm:w-72">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search words"
                className="h-12 rounded-xl border-border bg-card pl-12 text-white"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              disabled={!targetLanguageId}
              onClick={() => setIsImportOpen(true)}
              className="h-11 rounded-xl px-5 text-sm"
            >
              <Upload className="size-4" />
              Import CSV
            </Button>
            <Button
              variant="outline"
              disabled={!targetLanguageId || isExporting}
              onClick={handleExport}
              className="h-11 rounded-xl px-5 text-sm"
            >
              <Download className="size-4" />
              {isExporting ? "Exporting..." : "Export CSV"}
            </Button>
            <Button
              disabled={!targetLanguageId}
              onClick={() => setIsCreateOpen(true)}
              className="h-11 rounded-xl px-5 text-sm"
            >
              <Plus className="size-4" />
              New word
            </Button>
          </div>
        </div>

        {isLoading || !targetLanguageId ? (
          <ASpinner size={120} className="min-h-[320px]" />
        ) : isError ? (
          <AErrorMessage
            error={error}
            onRetry={refetch}
            className="min-h-[320px]"
          />
        ) : items.length ? (
          <>
            <div
              className={`overflow-x-auto rounded-2xl border border-border ${isFetching ? "opacity-70" : ""}`}
            >
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="bg-card text-xs tracking-wide text-muted-foreground uppercase">
                  <tr>
                    <th className="px-4 py-3 font-medium">Word</th>
                    <th className="px-4 py-3 font-medium">English</th>
                    <th className="px-4 py-3 font-medium">Audio</th>
                    <th className="px-4 py-3 font-medium">Towers</th>
                    <th className="px-4 py-3 font-medium">Translations</th>
                    <th className="px-4 py-3 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((word) => (
                    <tr
                      key={word.id}
                      className="border-t border-border align-middle"
                    >
                      <td className="px-4 py-3 text-xl font-semibold text-white">
                        {word.text}
                      </td>
                      <td className="px-4 py-3 text-white">
                        {word.translation}
                      </td>
                      <td className="px-4 py-3">
                        {word.audio ? (
                          <Button
                            size="icon"
                            variant="ghost"
                            title="Play audio"
                            onClick={() => playAudio(word.audio as string)}
                          >
                            <Play className="size-4" />
                          </Button>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {word.levels.map((level) => (
                            <span
                              key={level.id}
                              className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary"
                            >
                              {level.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {word.missingLanguages?.length ? (
                          <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-400">
                            Missing:{" "}
                            {word.missingLanguages
                              .map((code) => code.toUpperCase())
                              .join(", ")}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            title="Edit"
                            onClick={() => setEditing(word)}
                          >
                            <Edit3 className="size-4" />
                          </Button>
                          <AAlertDialog
                            title="Delete word?"
                            description="Removing a word also removes it from learners' vocabulary boxes."
                            cancelText="Keep it"
                            actionText="Delete"
                            onAction={() => handleDelete(word)}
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
                  ))}
                </tbody>
              </table>
            </div>
            {total > PAGE_SIZE && (
              <APagination
                initialPage={page}
                totalItems={total}
                itemsPerPage={PAGE_SIZE}
                currentPage={page}
                setCurrentPage={setPage}
              />
            )}
          </>
        ) : (
          <div className="flex min-h-[320px] items-center justify-center rounded-[28px] border border-dashed border-border bg-card/40 text-center">
            <div className="space-y-2">
              <h3 className="text-2xl font-semibold text-white">
                No words yet.
              </h3>
              <p className="text-card-foreground">
                Import a word list or add one.
              </p>
            </div>
          </div>
        )}
      </div>

      <WordFormModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSubmit={handleCreate}
        levels={levels}
        targetLanguageId={targetLanguageId}
        title="New word"
        description="Add a word to one or more towers"
        submitLabel="Create"
      />
      <WordFormModal
        key={editing?.id ?? "edit-word"}
        open={!!editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        onSubmit={handleUpdate}
        levels={levels}
        targetLanguageId={targetLanguageId}
        word={editing}
        title="Update word"
        description="Update the word, its towers and translations"
        submitLabel="Update"
      />
      <WordImportDialog
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        targetLanguageId={targetLanguageId}
        onResult={setImportResult}
      />
      <WordImportResultDialog
        result={importResult}
        onClose={() => setImportResult(null)}
      />
    </>
  );
};

export default VocabularyContainer;
