import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Control, FieldValues, Path } from "react-hook-form";

interface AFormSelectProps<TFieldValues extends FieldValues = FieldValues> {
  control?: Control<TFieldValues>;
  name: Path<TFieldValues>;
  label: string;
  options: { label: string; value: string }[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
}

export const AFormSelect = <TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  options,
  placeholder,
  disabled,
  required,
}: AFormSelectProps<TFieldValues>) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel className="text-foreground">
          {label} {required && <span className="text-destructive">*</span>}
        </FormLabel>
        <Select
          value={field.value ?? ""}
          onValueChange={field.onChange}
          disabled={disabled}
        >
          <FormControl>
            <SelectTrigger className="h-12! w-full rounded-2xl border-border bg-transparent px-4 text-white">
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
          </FormControl>
          <SelectContent className="border-border bg-card text-white">
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
);
