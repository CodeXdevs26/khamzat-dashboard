"use client";

import AForm from "@/components/form/AForm";
import { AInput } from "@/components/form/AInput";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  useCreateUiStringMutation,
  useUpdateUiStringMutation,
} from "@/redux/api/uiStringsApi";
import {
  uiStringSchema,
  UiStringFormValues,
} from "@/validations/uiStrings.validation";
import handleMutation from "@/utils/handleMutation";

export type UiStringItem = {
  id: string;
  key: string;
  english: string;
  group?: string | null;
  description?: string | null;
};

interface UiStringFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item?: UiStringItem | null;
}

const UiStringFormModal = ({
  open,
  onOpenChange,
  item,
}: UiStringFormModalProps) => {
  const [createUiString, { isLoading: isCreating }] =
    useCreateUiStringMutation();
  const [updateUiString, { isLoading: isUpdating }] =
    useUpdateUiStringMutation();
  const isEdit = !!item;

  const handleSubmit = async (values: UiStringFormValues) => {
    const onSuccess = () => onOpenChange(false);
    const payload = {
      key: values.key,
      english: values.english,
      group: values.group || null,
      description: values.description || null,
    };
    if (isEdit) {
      await handleMutation(
        { id: item.id, data: payload },
        updateUiString,
        "Updating interface text...",
        onSuccess,
      );
    } else {
      await handleMutation(
        payload,
        createUiString,
        "Creating interface text...",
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
            {isEdit ? "Edit Interface Text" : "New Interface Text"}
          </DialogTitle>
          <DialogDescription className="mt-1 text-base text-card-foreground">
            The English text is shown when a course has no translation for it.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4">
          <AForm<UiStringFormValues>
            key={item?.id ?? (open ? "new" : "closed")}
            schema={uiStringSchema}
            defaultValues={{
              key: item?.key ?? "",
              english: item?.english ?? "",
              group: item?.group ?? "",
              description: item?.description ?? "",
            }}
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <AInput
              name="key"
              label="Key"
              placeholder="e.g. home.continue"
              required
              className="h-12 rounded-2xl"
            />
            <FormField
              name="english"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">
                    English text <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <textarea
                      rows={3}
                      placeholder="English text"
                      className="w-full rounded-2xl border border-border bg-transparent px-5 py-3 text-white outline-none placeholder:text-muted-foreground"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <AInput
              name="group"
              label="Group"
              placeholder="e.g. home, push"
              className="h-12 rounded-2xl"
            />
            <AInput
              name="description"
              label="Description"
              placeholder="Where this text appears (helps translators)"
              className="h-12 rounded-2xl"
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

export default UiStringFormModal;
