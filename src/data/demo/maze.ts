import type { AnswerKey } from "@/features/learning/grading/keys";
import type { MazeConfig } from "@/features/learning/types";
import type { IllustrationName } from "@/illustrations/registry";

import { type Built, type Level, makeLesson } from "./expansion";
import { ill, type LessonSource } from "./helpers";

/**
 * RELEASE 6 — Mê cung (docs/WORKSHEET_REFERENCES.md §9). Each maze is a
 * "perfect" maze (exactly one way between any two cells), generated from a
 * fixed seed so the content never changes between builds. The key is that
 * one path. DRAFT content pending education review (P-4).
 */

const UP = 1;
const RIGHT = 2;
const DOWN = 4;
const LEFT = 8;
const STEPS: Array<[number, number, number, number]> = [
  [-1, 0, UP, DOWN],
  [0, 1, RIGHT, LEFT],
  [1, 0, DOWN, UP],
  [0, -1, LEFT, RIGHT],
];

/** Small deterministic PRNG (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Recursive-backtracker maze: open[r][c] is a bitmask of open sides. */
export function generateMaze(rows: number, cols: number, seed: number) {
  const rand = rng(seed);
  const open = Array.from({ length: rows }, () => Array<number>(cols).fill(0));
  const seen = Array.from({ length: rows }, () =>
    Array<boolean>(cols).fill(false),
  );
  const stack: Array<[number, number]> = [[0, 0]];
  seen[0]![0] = true;
  while (stack.length) {
    const [r, c] = stack[stack.length - 1]!;
    const next = STEPS.filter(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      return nr >= 0 && nr < rows && nc >= 0 && nc < cols && !seen[nr]![nc];
    });
    if (!next.length) {
      stack.pop();
      continue;
    }
    const [dr, dc, out, back] = next[Math.floor(rand() * next.length)]!;
    open[r]![c]! |= out;
    open[r + dr]![c + dc]! |= back;
    seen[r + dr]![c + dc] = true;
    stack.push([r + dr, c + dc]);
  }
  return open;
}

/** The one path from start to goal, as "row-col" names. */
export function solveMaze(
  open: number[][],
  start: [number, number],
  goal: [number, number],
): string[] {
  const rows = open.length;
  const cols = open[0]!.length;
  const prev = new Map<string, string | null>();
  const name = (r: number, c: number) => `${r}-${c}`;
  const queue: Array<[number, number]> = [start];
  prev.set(name(...start), null);
  while (queue.length) {
    const [r, c] = queue.shift()!;
    for (const [dr, dc, out] of STEPS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (!(open[r]![c]! & out) || prev.has(name(nr, nc))) continue;
      prev.set(name(nr, nc), name(r, c));
      queue.push([nr, nc]);
    }
  }
  const path: string[] = [];
  for (let at: string | null | undefined = name(...goal); at; at = prev.get(at))
    path.unshift(at);
  return path;
}

const PAIRS: Record<
  string,
  { start: IllustrationName; goal: IllustrationName; prompt: string }
> = {
  chick: {
    start: "story.chick",
    goal: "animal.chicken",
    prompt: "Dẫn gà con về với gà mẹ.",
  },
  cat: {
    start: "animal.cat",
    goal: "animal.fish",
    prompt: "Giúp mèo con đi tới chỗ con cá.",
  },
  dog: {
    start: "animal.dog",
    goal: "object.ball",
    prompt: "Giúp cún con tìm quả bóng.",
  },
  bird: {
    start: "animal.bird",
    goal: "food.grapes",
    prompt: "Giúp chim nhỏ bay tới chùm nho.",
  },
};

function maze(
  id: string,
  difficulty: Level,
  size: number,
  seed: number,
  who: keyof typeof PAIRS,
): Built {
  const open = generateMaze(size, size, seed);
  const start: [number, number] = [0, 0];
  const goal: [number, number] = [size - 1, size - 1];
  const pair = PAIRS[who]!;
  const config: MazeConfig = {
    rows: size,
    cols: size,
    open,
    start,
    goal,
    startItem: pair.start,
    goalItem: pair.goal,
  };
  return {
    q: {
      id,
      type: "maze",
      prompt: pair.prompt,
      difficulty,
      config,
      feedback: {
        correctText: "Tới nơi rồi! Con tìm đường giỏi quá!",
        hint: "Nhìn trước xem lối nào thông rồi mới đi nhé.",
      },
    },
    key: { type: "maze", path: solveMaze(open, start, goal) },
  };
}

const KEYS: Record<string, AnswerKey> = {};

export const MAZE_SKILL: {
  id: string;
  title: string;
  lessons: LessonSource[];
} = {
  id: "iq-mc",
  title: "Mê cung",
  lessons: [
    makeLesson(KEYS, {
      id: "iq-m1",
      title: "Mê cung nhỏ",
      objective: "Con sẽ tìm đường đi trong mê cung, không đi xuyên tường.",
      cover: ill("story.chick"),
      build: (q) => [
        maze(q(1), "L1", 3, 11, "chick"),
        maze(q(2), "L2", 3, 23, "cat"),
        maze(q(3), "L2", 4, 37, "dog"),
        maze(q(4), "L2", 4, 41, "bird"),
      ],
    }),
    makeLesson(KEYS, {
      id: "iq-m2",
      title: "Mê cung lớn",
      objective: "Con sẽ tìm đường trong mê cung nhiều ngõ cụt hơn.",
      cover: ill("animal.chicken"),
      build: (q) => [
        maze(q(1), "L3", 5, 53, "chick"),
        maze(q(2), "L3", 5, 67, "dog"),
        maze(q(3), "L4", 6, 71, "cat"),
        maze(q(4), "L4", 6, 89, "bird"),
      ],
    }),
  ],
};

export const MAZE_KEYS: Readonly<Record<string, AnswerKey>> = KEYS;
