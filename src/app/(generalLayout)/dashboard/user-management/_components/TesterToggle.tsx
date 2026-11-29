"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { useUpdateTesterMutation } from "@/redux/api/userApi";
import handleMutation from "@/utils/handleMutation";

type TesterToggleProps = {
  userId: string;
  isTester: boolean;
  disabled?: boolean;
};

export function TesterToggle({ userId, isTester, disabled }: TesterToggleProps) {
  const [updateTester, { isLoading }] = useUpdateTesterMutation();

  const handleChange = (checked: boolean | "indeterminate") => {
    handleMutation(
      { userId, isTester: checked === true },
      updateTester,
      "Updating tester access...",
    );
  };

  return (
    <label className="flex cursor-pointer items-start gap-3">
      <Checkbox
        checked={isTester}
        onCheckedChange={handleChange}
        disabled={isLoading || disabled}
        className="mt-0.5"
      />
      <span className="text-sm">
        <span className="font-medium text-foreground">Tester</span>
        <span className="block text-muted-foreground">
          Can see and open draft courses.
        </span>
      </span>
    </label>
  );
}
