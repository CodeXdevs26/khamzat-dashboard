"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAppDispatch } from "@/redux/hooks/hooks";
import { baseApi } from "@/redux/api/baseApi";
import { uploadFile } from "@/utils/file";

export type WordImportResult = {
  created: number;
  updated: number;
  linked: number;
  translations: number;
  errors: { row: number; message: string }[];
  ignoredLanguageCodes: string[];
};

const TEMPLATE_CSV = [
  "word,translation_en,translation_de,translation_ru,level_index,chapter_index,lesson_index,audio_url",
  "баркалла,thank you,danke,спасибо,1,,,",
  "хьо,you,du,ты,1,1,2,",
].join("\n");

const downloadTemplate = () => {
  const blob = new Blob(["﻿" + TEMPLATE_CSV], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "words-template.csv";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

export const WordImportDialog = ({
  open,
  onOpenChange,
  targetLanguageId,
  onResult,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetLanguageId: string;
  onResult: (result: WordImportResult) => void;
}) => {
  const dispatch = useAppDispatch();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleImport = async () => {
    if (!file) return toast.error("Choose a CSV file first");
    setIsUploading(true);
    try {
      const res = await uploadFile<{ data: WordImportResult }>(
        "/words/import",
        file,
        { targetLanguageId },
      );
      dispatch(baseApi.util.invalidateTags(["words"]));
      setFile(null);
      onOpenChange(false);
      onResult(res.data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Import failed");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-[640px] overflow-y-auto rounded-[22px] border-border bg-card px-8 py-8">
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-[26px] font-bold text-white">
            Import words from CSV
          </DialogTitle>
          <DialogDescription className="text-card-foreground">
            One row per word and tower. Existing words are matched by their
            text.
          </DialogDescription>
        </DialogHeader>
        <div className="text-muted-foreground space-y-2 text-sm">
          <p>
            Columns: <code className="text-white">word</code>,{" "}
            <code className="text-white">translation_en</code>,{" "}
            <code className="text-white">translation_&lt;code&gt;</code> for
            each base language, <code className="text-white">level_index</code>{" "}
            (tower), optional{" "}
            <code className="text-white">chapter_index</code> and{" "}
            <code className="text-white">lesson_index</code> (both are needed to
            link a lesson) and optional{" "}
            <code className="text-white">audio_url</code>.
          </p>
          <button
            type="button"
            onClick={downloadTemplate}
            className="text-primary inline-flex items-center gap-1 underline"
          >
            <Download className="size-4" />
            Download template
          </button>
        </div>
        <Input
          type="file"
          accept=".csv,text/csv"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="h-12 rounded-2xl border-border bg-transparent px-5 text-white"
        />
        <Button
          type="button"
          disabled={!file || isUploading}
          onClick={handleImport}
          className="h-12 w-full rounded-2xl text-base"
        >
          {isUploading ? "Importing..." : "Import"}
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export const WordImportResultDialog = ({
  result,
  onClose,
}: {
  result: WordImportResult | null;
  onClose: () => void;
}) => (
  <Dialog open={!!result} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="max-h-[92vh] max-w-[720px] overflow-y-auto rounded-[22px] border-border bg-card px-8 py-8">
      <DialogHeader className="items-center text-center">
        <DialogTitle className="text-[26px] font-bold text-white">
          Import finished
        </DialogTitle>
        <DialogDescription className="text-card-foreground">
          {result?.created ?? 0} created, {result?.updated ?? 0} updated,{" "}
          {result?.linked ?? 0} tower links added, {result?.translations ?? 0}{" "}
          translations saved, {result?.errors.length ?? 0} with errors
        </DialogDescription>
      </DialogHeader>
      {!!result?.ignoredLanguageCodes.length && (
        <p className="text-sm text-amber-400">
          Ignored language columns:{" "}
          {result.ignoredLanguageCodes.join(", ").toUpperCase()}
        </p>
      )}
      {!!result?.errors.length && (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground text-xs uppercase">
              <tr>
                <th className="px-3 py-2">Row</th>
                <th className="px-3 py-2">Message</th>
              </tr>
            </thead>
            <tbody>
              {result.errors.map((err, index) => (
                <tr key={`${err.row}-${index}`} className="border-t border-border">
                  <td className="px-3 py-2 text-white">{err.row}</td>
                  <td className="text-destructive px-3 py-2">{err.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DialogContent>
  </Dialog>
);
