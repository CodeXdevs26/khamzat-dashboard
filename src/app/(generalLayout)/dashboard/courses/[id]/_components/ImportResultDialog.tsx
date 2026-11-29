"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type ImportResult = {
  updated: number;
  skipped: number;
  errors: { row: number; key: string; message: string }[];
};

const ImportResultDialog = ({
  result,
  onClose,
}: {
  result: ImportResult | null;
  onClose: () => void;
}) => (
  <Dialog open={!!result} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="max-h-[92vh] max-w-[720px] overflow-y-auto rounded-[22px] border-border bg-card px-8 py-8">
      <DialogHeader className="items-center text-center">
        <DialogTitle className="text-[26px] font-bold text-white">
          Import finished
        </DialogTitle>
        <DialogDescription className="text-card-foreground">
          {result?.updated ?? 0} updated, {result?.skipped ?? 0} skipped,{" "}
          {result?.errors.length ?? 0} with errors
        </DialogDescription>
      </DialogHeader>
      {!!result?.errors.length && (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground text-xs uppercase">
              <tr>
                <th className="px-3 py-2">Row</th>
                <th className="px-3 py-2">Key</th>
                <th className="px-3 py-2">Message</th>
              </tr>
            </thead>
            <tbody>
              {result.errors.map((err, index) => (
                <tr key={`${err.row}-${index}`} className="border-t border-border">
                  <td className="px-3 py-2 text-white">{err.row}</td>
                  <td className="text-muted-foreground px-3 py-2 font-mono text-xs break-all">
                    {err.key || "—"}
                  </td>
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

export default ImportResultDialog;
