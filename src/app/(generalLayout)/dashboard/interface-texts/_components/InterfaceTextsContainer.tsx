"use client";

import { useEffect, useMemo, useState } from "react";
import { Edit3, FileJson, Plus, Search, Trash2 } from "lucide-react";
import AErrorMessage from "@/components/AErrorMessage";
import { AAlertDialog } from "@/components/modal/AAlertDialog";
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
import {
  useDeleteUiStringMutation,
  useGetUiStringsQuery,
} from "@/redux/api/uiStringsApi";
import handleMutation from "@/utils/handleMutation";
import BulkImportModal from "./BulkImportModal";
import UiStringFormModal, { UiStringItem } from "./UiStringFormModal";

const PAGE_SIZE = 50;

const InterfaceTextsContainer = () => {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [editing, setEditing] = useState<UiStringItem | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetUiStringsQuery({
      search: search || undefined,
      group: group === "all" ? undefined : group,
      page,
      limit: PAGE_SIZE,
    });
  // the groups come from the full catalogue (unfiltered)
  const { data: catalogue } = useGetUiStringsQuery({ limit: 500 });
  const [deleteUiString] = useDeleteUiStringMutation();

  const items: UiStringItem[] = data?.data?.items || [];
  const total: number = data?.data?.meta?.total ?? 0;
  const groups = useMemo(
    () =>
      Array.from(
        new Set(
          ((catalogue?.data?.items as UiStringItem[] | undefined) || [])
            .map((item) => item.group)
            .filter((value): value is string => !!value),
        ),
      ).sort(),
    [catalogue],
  );

  const handleDelete = async (item: UiStringItem) => {
    await handleMutation(item.id, deleteUiString, "Deleting interface text...");
  };

  return (
    <div className="space-y-8 pt-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative w-full min-w-72">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search key, text or description"
              className="h-12 rounded-xl border-border bg-card pl-12 text-white"
            />
          </div>
          <Select
            value={group}
            onValueChange={(value) => {
              setGroup(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="h-12! min-w-40 rounded-xl border-border bg-transparent px-4 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-border bg-card text-white">
              <SelectItem value="all">All groups</SelectItem>
              {groups.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-wrap gap-4">
          <Button
            variant="outline"
            onClick={() => setIsBulkOpen(true)}
            className="h-11 rounded-xl px-5 text-sm"
          >
            <FileJson className="size-4" />
            Bulk import
          </Button>
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="h-11 rounded-xl px-5 text-sm"
          >
            <Plus className="size-4" />
            New text
          </Button>
        </div>
      </div>

      {isLoading ? (
        <ASpinner size={120} className="min-h-[320px]" />
      ) : isError ? (
        <AErrorMessage error={error} onRetry={refetch} className="min-h-[320px]" />
      ) : items.length ? (
        <div
          className={`overflow-x-auto rounded-2xl border border-border ${isFetching ? "opacity-70" : ""}`}
        >
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-card text-xs tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-medium">Key</th>
                <th className="px-4 py-3 font-medium">Group</th>
                <th className="px-4 py-3 font-medium">English</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-t border-border align-top">
                  <td className="px-4 py-3 font-mono text-xs break-all text-white">
                    {item.key}
                  </td>
                  <td className="text-muted-foreground px-4 py-3">
                    {item.group || "—"}
                  </td>
                  <td className="max-w-[320px] px-4 py-3 whitespace-pre-wrap text-white">
                    {item.english}
                  </td>
                  <td className="text-muted-foreground max-w-[260px] px-4 py-3">
                    {item.description || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Edit"
                        onClick={() => setEditing(item)}
                      >
                        <Edit3 className="size-4" />
                      </Button>
                      <AAlertDialog
                        title="Delete interface text?"
                        description="Its translations in every course are deleted too."
                        cancelText="Keep it"
                        actionText="Delete"
                        onAction={() => handleDelete(item)}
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
      ) : (
        <div className="flex min-h-[320px] items-center justify-center rounded-[28px] border border-dashed border-border bg-card/40 text-center">
          <div className="space-y-2">
            <h3 className="text-2xl font-semibold text-white">
              No interface texts found
            </h3>
            <p className="text-card-foreground">
              Create one or use Bulk import to add the app&apos;s text catalogue.
            </p>
          </div>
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

      <UiStringFormModal open={isCreateOpen} onOpenChange={setIsCreateOpen} />
      <UiStringFormModal
        open={!!editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        item={editing}
      />
      <BulkImportModal open={isBulkOpen} onOpenChange={setIsBulkOpen} />
    </div>
  );
};

export default InterfaceTextsContainer;
