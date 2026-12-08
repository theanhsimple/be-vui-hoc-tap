"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

import { LittleButton } from "@/components/ui/LittleButton";
import { LittleIllustration } from "@/components/ui/LittleIllustration";
import type { LearningQuestion, MazeConfig } from "@/features/learning/types";
import { useAudio } from "@/lib/audio";
import { cn } from "@/lib/cn";

import type { ActivityProps } from "./types";

type MazeQuestion = Extract<LearningQuestion, { type: "maze" }>;

const UP = 1;
const RIGHT = 2;
const DOWN = 4;
const LEFT = 8;

export const cellName = (r: number, c: number) => `${r}-${c}`;

/** True when cells a and b are neighbours with no wall between them. */
export function canStep(
  cfg: MazeConfig,
  a: [number, number],
  b: [number, number],
): boolean {
  const [r, c] = a;
  const [r2, c2] = b;
  const open = cfg.open[r]?.[c] ?? 0;
  if (r2 === r - 1 && c2 === c) return (open & UP) !== 0;
  if (r2 === r + 1 && c2 === c) return (open & DOWN) !== 0;
  if (r2 === r && c2 === c + 1) return (open & RIGHT) !== 0;
  if (r2 === r && c2 === c - 1) return (open & LEFT) !== 0;
  return false;
}

/**
 * Mê cung: tap the next cell to walk the start picture towards the goal;
 * tap a cell already on the path to walk back to it. Walls cannot be
 * crossed, so reaching the goal sends the (only) path.
 */
export function MazeActivity({
  question,
  status,
  attempt,
  locked,
  onSubmit,
}: ActivityProps<MazeQuestion>) {
  const cfg = question.config;
  const { playSfx } = useAudio();
  const [path, setPath] = useState<Array<[number, number]>>([cfg.start]);
  const [bump, setBump] = useState<string | null>(null);
  const [sentAt, setSentAt] = useState<number | null>(null);
  const sent = sentAt === attempt;
  const finished = status === "correct" || status === "reveal";
  const here = path[path.length - 1]!;
  const onPath = new Map(path.map(([r, c], i) => [cellName(r, c), i]));

  // A wrong answer (should not happen: walls force the one path) lets the
  // child walk again from the start.
  const [seenAttempt, setSeenAttempt] = useState(attempt);
  if (seenAttempt !== attempt) {
    setSeenAttempt(attempt);
    setPath([cfg.start]);
  }

  useEffect(() => {
    if (!bump) return;
    const t = setTimeout(() => setBump(null), 400);
    return () => clearTimeout(t);
  }, [bump]);

  const tap = (r: number, c: number) => {
    if (locked || finished || sent) return;
    const name = cellName(r, c);
    const at = onPath.get(name);
    if (at !== undefined) {
      if (at < path.length - 1) {
        playSfx("tap");
        setPath(path.slice(0, at + 1));
      }
      return;
    }
    if (!canStep(cfg, here, [r, c])) {
      setBump(name);
      return;
    }
    playSfx("tap");
    const next = [...path, [r, c] as [number, number]];
    setPath(next);
    if (r === cfg.goal[0] && c === cfg.goal[1]) {
      setSentAt(attempt);
      onSubmit({
        type: "maze",
        path: next.map(([pr, pc]) => cellName(pr, pc)),
      });
    }
  };

  const wall = (on: boolean) => (on ? "var(--ink)" : "transparent");

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <p className="text-body font-semibold text-ink-muted" aria-live="polite">
        {finished
          ? ""
          : path.length === 1
            ? "Chạm vào ô bên cạnh để đi. Không đi xuyên tường nhé!"
            : "Chạm lại ô đã đi để quay lại."}
      </p>
      <div
        role="grid"
        aria-label={`Mê cung ${cfg.rows} hàng, ${cfg.cols} cột`}
        className="grid w-[min(100%,calc(100dvh-300px),560px)] min-w-[240px] rounded-lg border-4 border-ink bg-surface"
        style={{
          gridTemplateColumns: `repeat(${cfg.cols}, minmax(0, 1fr))`,
        }}
      >
        {cfg.open.map((row, r) =>
          row.map((open, c) => {
            const name = cellName(r, c);
            const isHere = here[0] === r && here[1] === c;
            const isGoal = cfg.goal[0] === r && cfg.goal[1] === c;
            const step = onPath.get(name);
            const next = !finished && canStep(cfg, here, [r, c]);
            return (
              <button
                key={name}
                type="button"
                role="gridcell"
                aria-label={
                  isHere
                    ? `Ô ${r + 1}-${c + 1}, đang ở đây`
                    : isGoal
                      ? `Ô ${r + 1}-${c + 1}, đích`
                      : `Ô ${r + 1}-${c + 1}`
                }
                data-cell={name}
                data-path={step !== undefined || undefined}
                onClick={() => tap(r, c)}
                disabled={locked || finished}
                className={cn(
                  "relative aspect-square min-h-0 min-w-0 transition-colors",
                  step !== undefined
                    ? "bg-yellow-50"
                    : next
                      ? "bg-mint-50"
                      : "bg-transparent",
                  bump === name && "animate-pulse bg-coral-50",
                )}
                style={{
                  // Each cell draws its own side of an inner wall, so a
                  // shared wall shows as one thick line (outer walls are
                  // the grid's border).
                  borderStyle: "solid",
                  borderWidth: 2,
                  borderTopColor: wall(!(open & UP) && r > 0),
                  borderRightColor: wall(!(open & RIGHT) && c < cfg.cols - 1),
                  borderBottomColor: wall(!(open & DOWN) && r < cfg.rows - 1),
                  borderLeftColor: wall(!(open & LEFT) && c > 0),
                }}
              >
                {isGoal && !isHere && (
                  <span className="absolute inset-[8%]">
                    <LittleIllustration name={cfg.goalItem} decorative />
                  </span>
                )}
                {isHere && (
                  <span className="absolute inset-[4%]">
                    <LittleIllustration name={cfg.startItem} decorative />
                  </span>
                )}
                {step !== undefined && !isHere && (
                  <span className="absolute inset-[38%] rounded-pill bg-yellow-strong" />
                )}
              </button>
            );
          }),
        )}
      </div>
      {!finished && path.length > 1 && (
        <LittleButton
          variant="ghost"
          iconStart={<RotateCcw />}
          disabled={locked}
          onClick={() => setPath([cfg.start])}
        >
          Đi lại từ đầu
        </LittleButton>
      )}
    </div>
  );
}
