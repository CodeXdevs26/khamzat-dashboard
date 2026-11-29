"use client";

import { AAlertDialog } from "@/components/modal/AAlertDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";
import { Edit3, MoreHorizontal, Trash2 } from "lucide-react";

export interface QuestionItem {
  id: string;
  chapterId: string;
  lessonId: string;
  sentenceInEnglish: string | null;
  sentenceInLearningLanguage: string | null;
  hint: string | null;
  fullSentence: string | null;
  missingWord: string | null;
  audio?: string | null;
  speakerName?: string | null;
  speakerAvatar?: string | null;
  lineTranslation?: string | null;
  index: number;
  type: string;
  createdAt: string;
  updatedAt: string;
  chapter?: {
    id: string;
    name: string;
    index: number;
  };
  lesson?: {
    id: string;
    index: number;
    lessonType: string;
  };
}

interface QuestionCardProps {
  question: QuestionItem;
  onEdit: (question: QuestionItem) => void;
  onDelete: (question: QuestionItem) => void;
}

const QuestionCard = ({ question, onEdit, onDelete }: QuestionCardProps) => {
  const previewText =
    question.type === "SENTENCE"
      ? question.sentenceInEnglish || "No sentence"
      : question.fullSentence || "No dialogue sentence";

  const translationMissing =
    question.type === "DIALOGUE"
      ? !question.lineTranslation?.trim()
      : question.type === "SENTENCE"
        ? !question.hint?.trim() || !question.sentenceInEnglish?.trim()
        : false;

  return (
    <div className="rounded-3xl border border-border bg-background p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-primary">{question.type}</p>
            {translationMissing && (
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-400">
                Translation missing
              </span>
            )}
          </div>
          {question.type === "DIALOGUE" &&
            (question.speakerAvatar || question.speakerName) && (
              <div className="mt-2 flex items-center gap-2">
                {question.speakerAvatar && (
                  <Image
                    src={question.speakerAvatar}
                    alt={question.speakerName || "Speaker"}
                    width={28}
                    height={28}
                    unoptimized
                    className="size-7 rounded-full object-cover"
                  />
                )}
                {question.speakerName && (
                  <span className="text-sm text-white">
                    {question.speakerName}
                  </span>
                )}
              </div>
            )}
          <h3 className="mt-1 text-lg font-semibold text-white">
            {previewText}
          </h3>
          {question.type === "DIALOGUE" && question.lineTranslation && (
            <p className="mt-1 text-xs text-[#585858]">
              {question.lineTranslation}
            </p>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-full text-white hover:bg-white/8 hover:text-white"
            >
              <MoreHorizontal className="size-5" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-40 border-border bg-card text-white"
          >
            <DropdownMenuItem
              onClick={() => onEdit(question)}
              className="cursor-pointer"
            >
              <Edit3 className="size-4" />
              Edit
            </DropdownMenuItem>

            <AAlertDialog
              title="Delete question?"
              description="This will permanently remove the question. This action cannot be undone."
              cancelText="Keep question"
              actionText="Delete"
              onAction={() => onDelete(question)}
            >
              <DropdownMenuItem
                variant="destructive"
                className="cursor-pointer"
                onSelect={(event) => event.preventDefault()}
              >
                <Trash2 className="size-4" />
                Delete
              </DropdownMenuItem>
            </AAlertDialog>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="space-y-2 text-sm text-muted-foreground">
        <p>
          Chapter: <span className="text-white">{question.chapter?.name || "-"}</span>
        </p>
        <p>
          Lesson: <span className="text-white">{question.lesson?.lessonType || "-"}</span>
        </p>
        <p>
          Index: <span className="text-white">{question.index}</span>
        </p>
      </div>

      {question.audio ? (
        <audio
          className="mt-4 w-full"
          controls
          preload="none"
          src={question.audio}
          aria-label="Question audio"
        />
      ) : null}
    </div>
  );
};

export default QuestionCard;
