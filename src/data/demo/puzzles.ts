import type { AnswerKey } from "@/features/learning/grading/keys";
import type {
  QuestionOption,
  ScaleSpec,
  Visual,
} from "@/features/learning/types";
import type { IllustrationName } from "@/illustrations/registry";

import {
  ABC,
  type Built,
  choiceKey,
  groupOpt,
  illustrationOf,
  type LessonSpec,
  type Level,
  makeLesson,
} from "./expansion";
import {
  ill,
  type LessonSource,
  opt,
  P,
  type PictureKey,
  pic,
} from "./helpers";
import { MAZE_KEYS, MAZE_SKILL } from "./maze";

/**
 * RELEASE 6 — the worksheet kinds that needed new art (docs/
 * WORKSHEET_REFERENCES.md §6–8): balance scales, spot the difference and
 * four-picture stories. Mazes are a question type of their own (maze.ts).
 * DRAFT content pending education review (P-4). Keys are derived from the
 * specs; content.test.ts re-checks the meaning (scales by brute force over
 * every weight assignment that fits the pictures).
 */

const OPT_IDS = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];

// ── Balance scales ──────────────────────────────────────────────────────

/** A pan: one kind of thing `n` times, or a mixed list. */
type Pan = [PictureKey, number] | PictureKey[];
type Weights = Partial<Record<PictureKey, number>>;

const panKeys = (p: Pan): PictureKey[] =>
  typeof p[1] === "number"
    ? Array.from({ length: p[1] }, () => p[0] as PictureKey)
    : (p as PictureKey[]);
const weigh = (p: Pan, w: Weights) =>
  panKeys(p).reduce((sum, k) => {
    const v = w[k];
    if (v === undefined) throw new Error(`no weight for ${k}`);
    return sum + v;
  }, 0);

/** Draws a scale; the tilt comes from the (hidden) weights. */
function scale(left: Pan, right: Pan | null, w: Weights): ScaleSpec {
  const l = weigh(left, w);
  const r = right === null ? l : weigh(right, w);
  return {
    left: panKeys(left).map(illustrationOf),
    right: right === null ? null : panKeys(right).map(illustrationOf),
    tilt: l > r ? "left" : l < r ? "right" : "level",
  };
}
const scales = (...s: ScaleSpec[]): Visual => ({ kind: "scale", scales: s });

/** "Bên nào nặng/nhẹ hơn?" — options are the two sides. */
function heavier(
  id: string,
  l: Level,
  which: "nặng" | "nhẹ",
  left: [PictureKey, number],
  right: [PictureKey, number],
  w: Weights,
  noun: Partial<Record<PictureKey, string>> = {},
): Built {
  const sc = scale(left, right, w);
  if (sc.tilt === "level") throw new Error(`${id}: level scale`);
  const options = [left, right].map((p, i) =>
    p[1] === 1
      ? pic(ABC[i]!, p[0])
      : groupOpt(ABC[i]!, p[0], noun[p[0]] ?? P[p[0]][0].toLowerCase(), p[1]),
  );
  const lower = sc.tilt === "left" ? 0 : 1;
  return {
    q: {
      id,
      type: "image_choice",
      difficulty: l,
      prompt: `Bên nào ${which} hơn?`,
      stimulus: scales(sc),
      options,
      feedback: {
        hint: "Bên nặng hơn bị kéo xuống thấp hơn.",
      },
    },
    key: choiceKey(options, which === "nặng" ? lower : 1 - lower),
  };
}

/**
 * "Đĩa trống cần mấy <noun>?" — the given scales balance; the last scale
 * asks how many `unit` balance `ask`.
 */
function fillPan(
  id: string,
  l: Level,
  given: Array<[Pan, Pan]>,
  ask: Pan,
  unit: PictureKey,
  noun: string,
  choices: number[],
  w: Weights,
): Built {
  const shown = given.map(([a, b]) => scale(a, b, w));
  if (shown.some((s) => s.tilt !== "level"))
    throw new Error(`${id}: given scales must balance`);
  const need = weigh(ask, w) / w[unit]!;
  if (!Number.isInteger(need)) throw new Error(`${id}: not whole`);
  const options = choices.map((c, i) => groupOpt(ABC[i]!, unit, noun, c));
  return {
    q: {
      id,
      type: "image_choice",
      difficulty: l,
      prompt: `Đĩa trống cần mấy ${noun}?`,
      stimulus: scales(...shown, scale(ask, null, w)),
      options,
      feedback: {
        hint:
          given.length > 1
            ? "Đổi từng bước: xem cân trên trước, rồi cân dưới."
            : "Cân trên thăng bằng: hai bên nặng bằng nhau.",
      },
    },
    key: choiceKey(options, choices.indexOf(need)),
  };
}

/** "Con nào nặng nhất?" from two tilted scales. */
function heaviest(
  id: string,
  l: Level,
  pairs: Array<[PictureKey, PictureKey]>,
  options: PictureKey[],
  w: Weights,
): Built {
  const opts = options.map((k, i) => pic(ABC[i]!, k));
  const max = Math.max(...options.map((k) => w[k]!));
  return {
    q: {
      id,
      type: "image_choice",
      difficulty: l,
      prompt: "Cái nào nặng nhất?",
      stimulus: scales(...pairs.map(([a, b]) => scale([a, 1], [b, 1], w))),
      options: opts,
      feedback: { hint: "Tìm cái luôn ở bên bị kéo xuống." },
    },
    key: choiceKey(
      opts,
      options.findIndex((k) => w[k] === max),
    ),
  };
}

// ── Spot the difference ─────────────────────────────────────────────────

const board = (cells: PictureKey[], columns: number): Visual => ({
  kind: "board",
  cells: cells.map(illustrationOf),
  columns,
});

/**
 * "Ô nào khác bảng trên?" — the options are the bottom board; `changes`
 * replaces some cells. One change → single answer, more → "Chọn tất cả".
 */
function spotDiff(
  id: string,
  l: Level,
  top: PictureKey[],
  columns: number,
  changes: Record<number, PictureKey>,
): Built {
  const bottom = top.map((k, i) => changes[i] ?? k);
  const options: QuestionOption[] = bottom.map((k, i) =>
    opt(OPT_IDS[i]!, `${P[k][0]}, ô ${i + 1}`, P[k][1]),
  );
  const changed = Object.keys(changes).map(Number);
  if (changed.some((i) => top[i] === changes[i]))
    throw new Error(`${id}: change keeps the same picture`);
  const stimulus = board(top, columns);
  const hint = "So từng ô với ô ở cùng chỗ trên bảng trên.";
  if (changed.length === 1)
    return {
      q: {
        id,
        type: "image_choice",
        difficulty: l,
        prompt: "Ô nào khác bảng trên?",
        stimulus,
        options,
        columns: columns as 2 | 3,
        feedback: { hint },
      },
      key: choiceKey(options, changed[0]!),
    };
  return {
    q: {
      id,
      type: "multi_select",
      difficulty: l,
      prompt: "Chọn tất cả ô khác bảng trên.",
      stimulus,
      options,
      columns: columns as 2 | 3,
      feedback: { hint },
    },
    key: { type: "multi", optionIds: changed.map((i) => OPT_IDS[i]!) },
  };
}

// ── Four-picture stories ────────────────────────────────────────────────

/** Story steps in their true order: [illustration, caption]. */
export const STORIES = {
  flower: [
    ["story.pot", "Chậu đất"],
    ["story.seed", "Gieo hạt"],
    ["story.sprout", "Cây nảy mầm"],
    ["story.flower", "Hoa nở"],
  ],
  sandwich: [
    ["story.bread", "Hai lát bánh mì"],
    ["story.bread-jam", "Phết mứt"],
    ["story.bread-filled", "Thêm phô mai, rau"],
    ["story.sandwich", "Bánh mì kẹp xong"],
  ],
  chick: [
    ["story.egg", "Quả trứng"],
    ["story.egg-crack", "Trứng nứt"],
    ["story.egg-hatch", "Gà con chui ra"],
    ["story.chick", "Gà con lớn"],
  ],
} as const satisfies Record<string, ReadonlyArray<[IllustrationName, string]>>;
type Story = keyof typeof STORIES;

const stepOpt = (id: string, story: Story, step: number) => {
  const [name, label] = STORIES[story][step]!;
  return opt(id, label, ill(name));
};

/** "Xếp tranh theo đúng thứ tự." — `shown` is the order the cards start in. */
function storyOrder(
  id: string,
  l: Level,
  story: Story,
  shown: number[],
): Built {
  const items = shown.map((step, i) => stepOpt(`i${i + 1}`, story, step));
  return {
    q: {
      id,
      type: "ordering",
      difficulty: l,
      prompt: "Xếp tranh theo đúng thứ tự.",
      config: { items },
      feedback: { hint: "Chuyện gì xảy ra trước tiên? Rồi tiếp theo?" },
    },
    key: {
      type: "ordering",
      order: STORIES[story].map((_, step) => items[shown.indexOf(step)]!.id),
    },
  };
}

/** "Tranh nào xảy ra đầu tiên / cuối cùng / ngay sau …?" */
function storyPick(
  id: string,
  l: Level,
  story: Story,
  ask: "đầu tiên" | "cuối cùng" | number,
  shown: number[],
): Built {
  const options = shown.map((step, i) => stepOpt(ABC[i]!, story, step));
  const want =
    ask === "đầu tiên"
      ? 0
      : ask === "cuối cùng"
        ? STORIES[story].length - 1
        : ask + 1;
  if (!shown.includes(want)) throw new Error(`${id}: answer not shown`);
  return {
    q: {
      id,
      type: "image_choice",
      difficulty: l,
      prompt:
        typeof ask === "number"
          ? `Sau “${STORIES[story][ask]![1].toLowerCase()}” là tranh nào?`
          : `Tranh nào xảy ra ${ask}?`,
      options,
      feedback: { hint: "Kể lại câu chuyện từ đầu nhé." },
    },
    key: choiceKey(options, shown.indexOf(want)),
  };
}

// ── Lessons ─────────────────────────────────────────────────────────────

const KEYS: Record<string, AnswerKey> = {};
const lesson = (spec: LessonSpec) => ({
  ...makeLesson(KEYS, spec),
  minutes: 7,
});

export interface PuzzleSkill {
  id: string;
  title: string;
  lessons: LessonSource[];
}

/** Puzzle skills per world id, inserted before the "Nâng cao" skill. */
export const PUZZLES: Record<string, PuzzleSkill[]> = {
  "iq-castle": [
    {
      id: "iq-cn",
      title: "Cái cân thần kỳ",
      lessons: [
        lesson({
          id: "iq-c1",
          title: "Bên nào nặng hơn?",
          objective: "Con sẽ nhìn cái cân và tìm bên nặng hơn, nhẹ hơn.",
          cover: P.book[1],
          build: (q) => [
            heavier(q(1), "L2", "nặng", ["book", 1], ["pencil", 1], {
              book: 3,
              pencil: 1,
            }),
            heavier(q(2), "L2", "nặng", ["bird", 1], ["dog", 1], {
              bird: 1,
              dog: 5,
            }),
            heavier(q(3), "L2", "nhẹ", ["backpack", 1], ["book", 1], {
              backpack: 4,
              book: 2,
            }),
            heavier(q(4), "L3", "nặng", ["apple", 3], ["orange", 1], {
              apple: 1,
              orange: 2,
            }),
            heavier(q(5), "L3", "nhẹ", ["cat", 1], ["fish", 2], {
              cat: 4,
              fish: 1,
            }),
            heavier(q(6), "L3", "nặng", ["dog", 1], ["cat", 2], {
              dog: 5,
              cat: 4,
            }),
          ],
        }),
        lesson({
          id: "iq-c2",
          title: "Đĩa trống cần mấy?",
          objective:
            "Con sẽ dùng cái cân thăng bằng để đổi vật này lấy vật kia.",
          cover: P.orange[1],
          build: (q) => [
            fillPan(
              q(1),
              "L2",
              [
                [
                  ["book", 1],
                  ["pencil", 3],
                ],
              ],
              ["book", 1],
              "pencil",
              "bút chì",
              [2, 3, 4],
              { book: 3, pencil: 1 },
            ),
            fillPan(
              q(2),
              "L3",
              [
                [
                  ["apple", 1],
                  ["orange", 2],
                ],
              ],
              ["apple", 2],
              "orange",
              "quả cam",
              [2, 4, 3],
              { apple: 2, orange: 1 },
            ),
            fillPan(
              q(3),
              "L3",
              [
                [
                  ["banana", 1],
                  ["apple", 2],
                ],
              ],
              ["banana", 2],
              "apple",
              "quả táo",
              [3, 2, 4],
              { banana: 2, apple: 1 },
            ),
            fillPan(
              q(4),
              "L3",
              [
                [
                  ["orange", 1],
                  ["apple", 3],
                ],
              ],
              ["orange", 2],
              "apple",
              "quả táo",
              [6, 5, 3],
              { orange: 3, apple: 1 },
            ),
            fillPan(
              q(5),
              "L4",
              [
                [
                  ["ball", 1],
                  ["apple", 2],
                ],
              ],
              ["ball", "apple"],
              "apple",
              "quả táo",
              [2, 4, 3],
              { ball: 2, apple: 1 },
            ),
          ],
        }),
        lesson({
          id: "iq-c3",
          title: "Cân bắc cầu",
          objective: "Con sẽ nhìn hai cái cân để suy ra cái thứ ba.",
          cover: P.dog[1],
          build: (q) => [
            fillPan(
              q(1),
              "L3",
              [
                [
                  ["cat", 1],
                  ["dog", 1],
                ],
                [
                  ["dog", 1],
                  ["fish", 2],
                ],
              ],
              ["cat", 1],
              "fish",
              "con cá",
              [1, 2, 3],
              { cat: 2, dog: 2, fish: 1 },
            ),
            heaviest(
              q(2),
              "L3",
              [
                ["dog", "cat"],
                ["cat", "fish"],
              ],
              ["cat", "fish", "dog"],
              { dog: 5, cat: 3, fish: 1 },
            ),
            fillPan(
              q(3),
              "L4",
              [
                [
                  ["backpack", 1],
                  ["book", 2],
                ],
                [
                  ["book", 1],
                  ["pencil", 2],
                ],
              ],
              ["backpack", 1],
              "pencil",
              "bút chì",
              [2, 4, 3],
              { backpack: 4, book: 2, pencil: 1 },
            ),
            heaviest(
              q(4),
              "L4",
              [
                ["apple", "grapes"],
                ["orange", "apple"],
              ],
              ["apple", "grapes", "orange"],
              { orange: 4, apple: 3, grapes: 2 },
            ),
            fillPan(
              q(5),
              "L4",
              [
                [
                  ["orange", 1],
                  ["banana", 1],
                ],
                [
                  ["banana", 1],
                  ["grapes", 2],
                ],
              ],
              ["orange", 2],
              "grapes",
              "chùm nho",
              [2, 4, 3],
              { orange: 2, banana: 2, grapes: 1 },
            ),
          ],
        }),
      ],
    },
    MAZE_SKILL,
  ],

  "memory-garden": [
    {
      id: "mg-dk",
      title: "Tìm điểm khác nhau",
      lessons: [
        lesson({
          id: "mg-d1",
          title: "Một điểm khác",
          objective: "Con sẽ so hai bảng hình và tìm ô khác.",
          cover: P.star[1],
          build: (q) => [
            spotDiff(q(1), "L2", ["apple", "cat", "ball", "star"], 2, {
              2: "orange",
            }),
            spotDiff(q(2), "L2", ["dog", "fish", "book", "bird"], 2, {
              1: "cat",
            }),
            spotDiff(
              q(3),
              "L2",
              ["circle", "square", "triangle", "star", "circle", "square"],
              3,
              { 3: "triangle" },
            ),
            spotDiff(
              q(4),
              "L3",
              ["red", "blue", "yellow", "green", "red", "blue"],
              3,
              { 5: "purple" },
            ),
            spotDiff(
              q(5),
              "L3",
              ["apple", "banana", "apple", "grapes", "apple", "banana"],
              3,
              { 0: "orange" },
            ),
          ],
        }),
        lesson({
          id: "mg-d2",
          title: "Nhiều điểm khác",
          objective: "Con sẽ tìm tất cả ô khác giữa hai bảng hình.",
          cover: P.cat[1],
          build: (q) => [
            spotDiff(
              q(1),
              "L3",
              ["cat", "dog", "fish", "bird", "chicken", "cat"],
              3,
              { 1: "fish", 4: "bird" },
            ),
            spotDiff(
              q(2),
              "L3",
              ["book", "pencil", "backpack", "ball", "book", "pencil"],
              3,
              { 0: "ball", 5: "book" },
            ),
            spotDiff(
              q(3),
              "L4",
              [
                "star",
                "circle",
                "square",
                "triangle",
                "star",
                "circle",
                "square",
                "triangle",
                "star",
              ],
              3,
              { 2: "circle", 4: "triangle", 7: "star" },
            ),
            spotDiff(
              q(4),
              "L4",
              [
                "apple",
                "orange",
                "banana",
                "grapes",
                "apple",
                "orange",
                "banana",
                "grapes",
                "apple",
              ],
              3,
              { 1: "apple", 6: "grapes", 8: "orange" },
            ),
          ],
        }),
      ],
    },
  ],

  "school-town": [
    {
      id: "st-tt",
      title: "Kể chuyện theo tranh",
      lessons: [
        lesson({
          id: "st-t1",
          title: "Cây hoa và bánh mì",
          objective: "Con sẽ xếp bốn bức tranh theo thứ tự câu chuyện.",
          cover: ill("story.flower"),
          build: (q) => [
            storyPick(q(1), "L2", "flower", "đầu tiên", [2, 0, 3]),
            storyOrder(q(2), "L2", "flower", [2, 0, 3, 1]),
            storyPick(q(3), "L2", "sandwich", "cuối cùng", [3, 1, 0]),
            storyOrder(q(4), "L3", "sandwich", [1, 3, 0, 2]),
            storyPick(q(5), "L3", "flower", 1, [3, 2, 0]),
          ],
        }),
        lesson({
          id: "st-t2",
          title: "Gà con ra đời",
          objective: "Con sẽ kể lại chuyện gà con nở bằng cách xếp tranh.",
          cover: ill("story.egg-hatch"),
          build: (q) => [
            storyPick(q(1), "L2", "chick", "đầu tiên", [1, 3, 0]),
            storyPick(q(2), "L3", "chick", 1, [0, 2, 3]),
            storyOrder(q(3), "L3", "chick", [3, 1, 2, 0]),
            storyPick(q(4), "L3", "sandwich", 1, [2, 3, 0]),
            storyOrder(q(5), "L4", "flower", [3, 1, 0, 2]),
            storyOrder(q(6), "L4", "sandwich", [2, 0, 3, 1]),
          ],
        }),
      ],
    },
  ],
};

export const PUZZLE_KEYS: Readonly<Record<string, AnswerKey>> = {
  ...KEYS,
  ...MAZE_KEYS,
};
