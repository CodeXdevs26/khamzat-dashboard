"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

interface AIconUploadProps {
  label: string;
  currentUrl?: string;
  resetKey?: unknown;
  onChange: (file: File | null) => void;
}

export const AIconUpload = ({
  label,
  currentUrl,
  resetKey,
  onChange,
}: AIconUploadProps) => {
  const [previewUrl, setPreviewUrl] = useState(currentUrl || "");

  useEffect(() => {
    setPreviewUrl(currentUrl || "");
  }, [currentUrl, resetKey]);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    onChange(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : currentUrl || "");
  };

  return (
    <div className="space-y-2">
      <label className="text-foreground text-sm font-medium">{label}</label>
      <Input
        type="file"
        accept="image/jpeg,image/png,image/jpg,image/webp"
        onChange={handleChange}
        className="h-12 rounded-2xl border-border bg-transparent text-foreground"
      />
      {previewUrl ? (
        <div className="flex size-20 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background p-2">
          <Image
            src={previewUrl}
            alt="Icon preview"
            width={64}
            height={64}
            unoptimized
            className="size-full object-contain"
          />
        </div>
      ) : null}
    </div>
  );
};
