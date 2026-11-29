"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import AErrorMessage from "@/components/AErrorMessage";
import { AAlertDialog } from "@/components/modal/AAlertDialog";
import ASpinner from "@/components/ui/ASpinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import handleMutation from "@/utils/handleMutation";
import {
  useDeleteLanguageMutation,
  useGetLanguagesQuery,
} from "@/redux/api/languagesApi";
import LanguageFormModal, { LanguageItem } from "./LanguageFormModal";

const LanguagesContainer = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingLanguage, setEditingLanguage] = useState<LanguageItem | null>(
    null,
  );
  const { data, isLoading, isError, error, refetch } =
    useGetLanguagesQuery(undefined);
  const [deleteLanguage] = useDeleteLanguageMutation();
  const languages = useMemo<LanguageItem[]>(() => data?.data || [], [data]);

  const filteredLanguages = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return languages.filter((language) =>
      `${language.nameEnglish} ${language.nativeName} ${language.code}`
        .toLowerCase()
        .includes(term),
    );
  }, [languages, searchTerm]);

  const handleDelete = async (language: LanguageItem) => {
    await handleMutation(language.id, deleteLanguage, "Deleting language...");
  };

  return (
    <div className="space-y-8 pt-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" />
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Type to search"
            className="h-11 rounded-xl border-border bg-card pl-12 text-white"
          />
        </div>
        <Button
          onClick={() => setIsCreateOpen(true)}
          className="h-11 rounded-xl px-5 text-sm"
        >
          Add language
          <Plus className="size-4" />
        </Button>
      </div>

      {isLoading ? (
        <ASpinner size={120} className="min-h-[320px]" />
      ) : isError ? (
        <AErrorMessage error={error} onRetry={refetch} className="min-h-[320px]" />
      ) : filteredLanguages.length ? (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-card text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Icon</th>
                <th className="px-4 py-3 font-medium">Native name</th>
                <th className="px-4 py-3 font-medium">English name</th>
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Direction</th>
                <th className="px-4 py-3 font-medium">Used as</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLanguages.map((language) => (
                <tr key={language.id} className="border-t border-border">
                  <td className="px-4 py-3">
                    {language.icon ? (
                      <Image
                        src={language.icon}
                        alt={language.nameEnglish}
                        width={32}
                        height={32}
                        unoptimized
                        className="size-8 rounded-md object-contain"
                      />
                    ) : (
                      <div className="size-8 rounded-md bg-card" />
                    )}
                  </td>
                  <td className="px-4 py-3 text-white">{language.nativeName}</td>
                  <td className="px-4 py-3 text-white">{language.nameEnglish}</td>
                  <td className="px-4 py-3 text-muted-foreground">{language.code}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {language.direction}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {language.isTarget && (
                        <Badge className="bg-primary/20 text-primary">Target</Badge>
                      )}
                      {language.isBase && (
                        <Badge className="bg-green-600/20 text-green-600">Base</Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Edit"
                        onClick={() => setEditingLanguage(language)}
                      >
                        <Edit3 className="size-4" />
                      </Button>
                      <AAlertDialog
                        title="Delete language?"
                        description="A language that is used by a course or a tower cannot be deleted."
                        cancelText="Keep language"
                        actionText="Delete"
                        onAction={() => handleDelete(language)}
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
            <h3 className="text-2xl font-semibold text-white">No languages found</h3>
            <p className="text-card-foreground">
              Try another search or add a language.
            </p>
          </div>
        </div>
      )}

      <LanguageFormModal open={isCreateOpen} onOpenChange={setIsCreateOpen} />
      <LanguageFormModal
        open={!!editingLanguage}
        onOpenChange={(open) => {
          if (!open) setEditingLanguage(null);
        }}
        language={editingLanguage}
      />
    </div>
  );
};

export default LanguagesContainer;
