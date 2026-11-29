"use client";

import { useEffect, useState } from "react";
import AForm from "@/components/form/AForm";
import { AInput } from "@/components/form/AInput";
import { ACheckbox } from "@/components/form/ACheckbox";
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
  useCreateLanguageMutation,
  useUpdateLanguageMutation,
} from "@/redux/api/languagesApi";
import {
  languageSchema,
  LanguageFormValues,
} from "@/validations/languages.validation";
import handleMutation from "@/utils/handleMutation";

export type LanguageItem = {
  id: string;
  code: string;
  nameEnglish: string;
  nativeName: string;
  icon?: string;
  direction: "LTR" | "RTL";
  isTarget: boolean;
  isBase: boolean;
};

interface LanguageFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  language?: LanguageItem | null;
}

const directionOptions = [
  { label: "Left to right (LTR)", value: "LTR" },
  { label: "Right to left (RTL)", value: "RTL" },
];

const LanguageFormModal = ({
  open,
  onOpenChange,
  language,
}: LanguageFormModalProps) => {
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [createLanguage, { isLoading: isCreating }] =
    useCreateLanguageMutation();
  const [updateLanguage, { isLoading: isUpdating }] =
    useUpdateLanguageMutation();
  const isEdit = !!language;

  useEffect(() => {
    setIconFile(null);
  }, [open]);

  const handleSubmit = async (values: LanguageFormValues) => {
    const formData = new FormData();
    formData.append("payload", JSON.stringify(values));
    if (iconFile) formData.append("icon", iconFile);

    const onSuccess = () => onOpenChange(false);
    if (isEdit) {
      await handleMutation(
        { id: language.id, data: formData },
        updateLanguage,
        "Updating language...",
        onSuccess,
      );
    } else {
      await handleMutation(
        formData,
        createLanguage,
        "Creating language...",
        onSuccess,
      );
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
            {isEdit ? "Edit Language" : "Add Language"}
          </DialogTitle>
          <DialogDescription className="mt-1 text-base text-card-foreground">
            {isEdit
              ? "Update the language details"
              : "Add a language that can be used as a target or a base"}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4">
          <AForm<LanguageFormValues>
            key={language?.id ?? "new"}
            schema={languageSchema}
            defaultValues={{
              code: language?.code ?? "",
              nameEnglish: language?.nameEnglish ?? "",
              nativeName: language?.nativeName ?? "",
              direction: language?.direction ?? "LTR",
              isTarget: language?.isTarget ?? false,
              isBase: language?.isBase ?? false,
            }}
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <AInput
              name="code"
              label="Code"
              placeholder="e.g. ce, en, de"
              required
              className="h-12 rounded-2xl"
            />
            <AInput
              name="nameEnglish"
              label="English name"
              placeholder="e.g. Chechen"
              required
              className="h-12 rounded-2xl"
            />
            <AInput
              name="nativeName"
              label="Native name"
              placeholder="Name in the language itself"
              required
              className="h-12 rounded-2xl"
            />
            <AFormSelect
              name="direction"
              label="Text direction"
              options={directionOptions}
              required
            />
            <div className="flex flex-wrap gap-6">
              <ACheckbox name="isTarget" label="Can be learned (target)" />
              <ACheckbox name="isBase" label="Can be used as base" />
            </div>
            <AIconUpload
              label="Icon (optional)"
              currentUrl={language?.icon}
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

export default LanguageFormModal;
