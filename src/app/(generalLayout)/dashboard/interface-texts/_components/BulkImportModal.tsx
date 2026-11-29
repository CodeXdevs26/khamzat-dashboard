"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useBulkUiStringsMutation } from "@/redux/api/uiStringsApi";
import { uiStringBulkSchema } from "@/validations/uiStrings.validation";

interface BulkImportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Parsed =
  | { ok: true; items: unknown[] }
  | { ok: false; message: string }
  | null;

const parseInput = (text: string): Parsed => {
  if (!text.trim()) return null;
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, message: "This is not valid JSON." };
  }
  const result = uiStringBulkSchema.safeParse(json);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue.path.length ? ` (item ${issue.path.join(".")})` : "";
    return { ok: false, message: `${issue.message}${path}` };
  }
  return { ok: true, items: result.data };
};

const BulkImportModal = ({ open, onOpenChange }: BulkImportModalProps) => {
  const [text, setText] = useState("");
  const [bulk, { isLoading }] = useBulkUiStringsMutation();
  const parsed = useMemo(() => parseInput(text), [text]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      setText(await file.text());
    } catch {
      toast.error("Could not read the file");
    }
  };

  const handleSubmit = async () => {
    if (!parsed?.ok) return;
    try {
      const res = await bulk(parsed.items).unwrap();
      const { created, updated } = res.data;
      toast.success(`${created} created, ${updated} updated`);
      setText("");
      onOpenChange(false);
    } catch (err) {
      const message = (err as { data?: { message?: string } })?.data?.message;
      toast.error(message || "Bulk import failed");
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setText("");
        onOpenChange(next);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[92vh] max-w-[720px] overflow-y-auto rounded-[22px] border-border bg-card px-8 py-8 sm:px-10"
      >
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-[30px] font-bold text-white">
            Bulk import
          </DialogTitle>
          <DialogDescription className="mt-1 text-base text-card-foreground">
            Paste a JSON array or choose a .json file. Existing keys are
            updated.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <input
            type="file"
            accept=".json,application/json"
            onChange={(event) => {
              handleFile(event.target.files?.[0]);
              event.target.value = "";
            }}
            className="text-muted-foreground text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-2 file:text-white"
          />
          <textarea
            rows={10}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={
              '[{ "key": "home.continue", "english": "Continue", "group": "home", "description": "Main button" }]'
            }
            className="w-full rounded-2xl border border-border bg-transparent px-5 py-3 font-mono text-xs text-white outline-none placeholder:text-muted-foreground"
          />
          {parsed && (
            <p
              className={`text-sm ${parsed.ok ? "text-green-600" : "text-destructive"}`}
            >
              {parsed.ok
                ? `${parsed.items.length} item(s) ready to import`
                : parsed.message}
            </p>
          )}
          <Button
            type="button"
            disabled={!parsed?.ok || isLoading}
            onClick={handleSubmit}
            className="h-12 w-full rounded-2xl text-base"
          >
            {isLoading ? "Importing..." : "Import"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BulkImportModal;
