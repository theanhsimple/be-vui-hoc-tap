"use client";

import { Check } from "lucide-react";
import { useState } from "react";

import { AnswerOption } from "@/components/learning/AnswerOption";
import type { AnswerState } from "@/components/learning/types";
import { LittleButton } from "@/components/ui/LittleButton";
import type { LearningQuestion } from "@/features/learning/types";
import { useAudio } from "@/lib/audio";

import { VisualView } from "../VisualView";
import type { ActivityProps } from "./types";

type MultiQuestion = Extract<LearningQuestion, { type: "multi_select" }>;

/**
 * "Chọn tất cả …": tap to select or unselect, then "Xong". Correct only when
 * every right option and nothing else is chosen. After a wrong try the
 * choices stay, so the child can fix them (which ones were wrong is not
 * shown — that would give the answer away).
 */
export function MultiSelectActivity({
  question,
  status,
  attempt,
  locked,
  reveal,
  onSubmit,
}: ActivityProps<MultiQuestion>) {
  const { playSfx } = useAudio();
  const [selected, setSelected] = useState<string[]>([]);
  const finished = status === "correct" || status === "reveal";

  const stateOf = (id: string): AnswerState => {
    if (status === "correct")
      return selected.includes(id) ? "correct" : "dimmed";
    if (status === "reveal")
      return reveal?.type === "multi" && reveal.optionIds.includes(id)
        ? "reveal"
        : "dimmed";
    return selected.includes(id) ? "selected" : "idle";
  };

  const toggle = (id: string) => {
    playSfx("tap");
    setSelected((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id],
    );
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <p className="text-body font-semibold text-ink-muted" aria-live="polite">
        {finished
          ? ""
          : selected.length === 0
            ? "Chạm để chọn, chạm lại để bỏ chọn."
            : `Con đã chọn ${selected.length}.`}
      </p>
      <div
        role="group"
        aria-label="Các lựa chọn"
        className={
          question.columns
            ? "grid gap-3 tablet:gap-5"
            : "grid grid-cols-2 gap-3 tablet:grid-cols-3 tablet:gap-5"
        }
        style={
          question.columns
            ? {
                gridTemplateColumns: `repeat(${question.columns}, minmax(0, auto))`,
              }
            : undefined
        }
      >
        {question.options.map((o) => (
          <AnswerOption
            key={o.id}
            label={o.label}
            size="md"
            state={stateOf(o.id)}
            feedbackKey={attempt}
            onSelect={locked || finished ? undefined : () => toggle(o.id)}
          >
            <VisualView visual={o.visual} />
          </AnswerOption>
        ))}
      </div>
      {!finished && (
        <LittleButton
          size="xl"
          variant="success"
          iconStart={<Check strokeWidth={3} />}
          disabled={selected.length === 0 || locked}
          onClick={() =>
            onSubmit({ type: "multi_select", optionIds: [...selected] })
          }
        >
          Xong
        </LittleButton>
      )}
    </div>
  );
}
