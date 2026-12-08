import type { AnswerKey } from "@/features/learning/grading/keys";
import type { QuestionOption, Visual } from "@/features/learning/types";

import {
  ABC,
  type Built,
  choiceKey,
  choose,
  count,
  findEn,
  findLetter,
  follow,
  groupOf,
  groupOpt,
  illustrationOf,
  initial,
  initialOf,
  type LessonSpec,
  type Level,
  makeLesson,
  matchCase,
  matchCount,
  matchPairs,
  memory,
  memoryLetters,
  moreLess,
  orderGroups,
  pattern,
  recall,
  routine,
  seen,
} from "./expansion";
import {
  glyph,
  group,
  type LessonSource,
  letter,
  num,
  opt,
  P,
  type PictureKey,
  pic,
} from "./helpers";

/**
 * RELEASE 4 — "Nâng cao" skill in every world: harder (L3–L4), 6 questions
 * per lesson, more kinds of thinking, and the new "Chọn tất cả …"
 * (multi_select) question. DRAFT content pending education review (P-4).
 * Keys are derived from the specs; content.test.ts re-checks the meaning.
 */

const ABC6 = ["a", "b", "c", "d", "e", "f"];

/** The Vietnamese alphabet in order (29 letters). */
export const VI_ALPHABET = [
  "A",
  "Ă",
  "Â",
  "B",
  "C",
  "D",
  "Đ",
  "E",
  "Ê",
  "G",
  "H",
  "I",
  "K",
  "L",
  "M",
  "N",
  "O",
  "Ô",
  "Ơ",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "Ư",
  "V",
  "X",
  "Y",
];

// ── New builders ────────────────────────────────────────────────────────

/** "Chọn tất cả …" — `answers` are indexes into `options`. */
export function multi(
  id: string,
  l: Level,
  prompt: string,
  options: QuestionOption[],
  answers: number[],
  memorize?: Visual[],
): Built {
  const opts = options.map((o, i) => ({ ...o, id: ABC6[i]! }));
  return {
    q: {
      id,
      type: "multi_select",
      difficulty: l,
      prompt,
      options: opts,
      ...(memorize
        ? { memorize: { visuals: memorize, seconds: 2 + memorize.length } }
        : {}),
      feedback: { hint: "Nhìn từng ô một. Có thể có nhiều đáp án đúng!" },
    },
    key: { type: "multi", optionIds: answers.map((i) => opts[i]!.id) },
  };
}
const pics = (keys: Array<PictureKey | [PictureKey, string]>) =>
  keys.map((k, i) =>
    Array.isArray(k) ? pic(ABC6[i]!, k[0], k[1]) : pic(ABC6[i]!, k),
  );
export const nums = (ns: number[]) => ns.map((n, i) => num(ABC6[i]!, n));
const letters = (ls: string[]) => ls.map((t, i) => letter(ABC6[i]!, t));

/** "N gồm a và mấy?" — shows "N = a + ?". */
function bond(
  id: string,
  l: Level,
  n: number,
  a: number,
  choices: number[],
): Built {
  const options = choices.map((c, i) => num(ABC[i]!, c));
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: `${n} gồm ${a} và mấy?`,
      stimulus: glyph(`${n} = ${a} + ?`, "mint"),
      options,
      config: { confirm: true },
      feedback: { hint: `Đếm từ ${a} lên đến ${n} nhé.` },
    },
    key: choiceKey(options, choices.indexOf(n - a)),
  };
}

const SIGNS = [
  { text: ">", label: "Lớn hơn" },
  { text: "<", label: "Bé hơn" },
  { text: "=", label: "Bằng" },
];
/** "Chọn dấu đúng" for "a ? b". */
export function compare(id: string, l: Level, a: number, b: number): Built {
  const options = SIGNS.map((s, i) =>
    opt(ABC[i]!, s.label, glyph(s.text, "coral")),
  );
  const want = a > b ? 0 : a < b ? 1 : 2;
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: "Chọn dấu đúng.",
      stimulus: glyph(`${a} ? ${b}`, "blue"),
      options,
      config: { confirm: true },
      feedback: { hint: "Số nào lớn hơn? Miệng dấu “>” mở về phía số lớn." },
    },
    key: choiceKey(options, want),
  };
}

/** "Số nào lớn hơn a và bé hơn b?" */
function between(
  id: string,
  l: Level,
  a: number,
  b: number,
  choices: number[],
): Built {
  const options = choices.map((c, i) => num(ABC[i]!, c));
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: `Số nào lớn hơn ${a} và bé hơn ${b}?`,
      options,
      config: { confirm: true },
    },
    key: choiceKey(
      options,
      choices.findIndex((c) => c > a && c < b),
    ),
  };
}

function orderDesc(id: string, l: Level, ns: number[]): Built {
  const items = ns.map((n, i) => num(`i${i + 1}`, n));
  return {
    q: {
      id,
      type: "ordering",
      difficulty: l,
      prompt: "Xếp các số từ lớn đến bé.",
      config: { items },
      feedback: { hint: "Số nào lớn nhất đứng đầu." },
    },
    key: {
      type: "ordering",
      order: [...items]
        .sort(
          (x, y) =>
            Number((y.visual as { text: string }).text) -
            Number((x.visual as { text: string }).text),
        )
        .map((o) => o.id),
    },
  };
}

/** "Số nào còn thiếu trong dãy?" — arithmetic run (step may be 2 or −2). */
export function missing(
  id: string,
  l: Level,
  start: number,
  step: number,
  length: number,
  gap: number,
  choices: number[],
): Built {
  const run = Array.from({ length }, (_, i) => start + i * step);
  const options = choices.map((c, i) => num(ABC[i]!, c));
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: "Số nào còn thiếu trong dãy?",
      stimulus: glyph(
        run.map((n, i) => (i === gap ? "?" : String(n))).join(" "),
        "blue",
      ),
      options,
      config: { confirm: true },
      feedback: {
        hint: step > 0 ? `Mỗi lần thêm ${step}.` : `Mỗi lần bớt ${-step}.`,
      },
    },
    key: choiceKey(options, choices.indexOf(run[gap]!)),
  };
}

/** Two-step story, e.g. "3 + 2 − 1". */
function twoStep(
  id: string,
  l: Level,
  prompt: string,
  expr: string,
  choices: number[],
): Built {
  const tokens = expr.split(" ");
  let value = Number(tokens[0]);
  for (let i = 1; i < tokens.length; i += 2)
    value += (tokens[i] === "+" ? 1 : -1) * Number(tokens[i + 1]);
  const options = choices.map((c, i) => num(ABC[i]!, c));
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt,
      stimulus: glyph(expr, "mint"),
      options,
      config: { confirm: true },
      feedback: { hint: "Làm từng bước một: thêm trước, rồi bớt." },
    },
    key: choiceKey(options, choices.indexOf(value)),
  };
}

/** Alphabet order. */
function alphaOrder(id: string, l: Level, ls: string[]): Built {
  const items = ls.map((t, i) => letter(`i${i + 1}`, t));
  return {
    q: {
      id,
      type: "ordering",
      difficulty: l,
      prompt: "Xếp các chữ theo thứ tự bảng chữ cái.",
      config: { items },
      feedback: { hint: "Hát bài bảng chữ cái thật chậm nhé." },
    },
    key: {
      type: "ordering",
      order: [...items]
        .sort(
          (x, y) =>
            VI_ALPHABET.indexOf((x.visual as { text: string }).text) -
            VI_ALPHABET.indexOf((y.visual as { text: string }).text),
        )
        .map((o) => o.id),
    },
  };
}

/** "Chữ nào đứng ngay sau/trước chữ X?" */
function letterNext(
  id: string,
  l: Level,
  target: string,
  dir: "sau" | "trước",
  choices: string[],
): Built {
  const want =
    VI_ALPHABET[VI_ALPHABET.indexOf(target) + (dir === "sau" ? 1 : -1)]!;
  const options = choices.map((c, i) => letter(ABC[i]!, c));
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: `Chữ nào đứng ngay ${dir} chữ ${target}?`,
      stimulus: glyph(target, "lavender"),
      options,
      config: { confirm: true },
    },
    key: choiceKey(options, choices.indexOf(want)),
  };
}

/** Repeating number pattern; blanks at the end. */
export function numPattern(
  id: string,
  l: Level,
  unit: number[],
  shown: number,
  blanks: number,
  palette: number[],
): Built {
  const seq = Array.from(
    { length: shown + blanks },
    (_, i) => unit[i % unit.length]!,
  );
  const pal = palette.map((n, i) => num(`p${i + 1}`, n));
  return {
    q: {
      id,
      type: "pattern",
      difficulty: l,
      prompt: blanks > 1 ? "Chọn các số còn thiếu." : "Chọn số tiếp theo.",
      config: {
        sequence: seq.map((n, i) => (i < shown ? num(`s${i + 1}`, n) : null)),
        palette: pal,
      },
      feedback: { hint: "Đọc to dãy số rồi đoán tiếp nhé." },
    },
    key: {
      type: "pattern",
      fills: seq.slice(shown).map((n) => pal[palette.indexOf(n)]!.id),
    },
  };
}

/** "Con vừa thấy mấy <noun>?" */
function seenCount(
  id: string,
  l: Level,
  item: PictureKey,
  noun: string,
  n: number,
  choices: number[],
  seconds = 4,
): Built {
  const options = choices.map((c, i) => num(ABC[i]!, c));
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: `Con vừa thấy mấy ${noun}?`,
      memorize: { visuals: [group(illustrationOf(item), n)], seconds },
      options,
      config: { confirm: true },
    },
    key: choiceKey(options, choices.indexOf(n)),
  };
}

/** "Chọn tất cả hình con vừa thấy." */
function seenAll(
  id: string,
  l: Level,
  shown: PictureKey[],
  options: PictureKey[],
): Built {
  return multi(
    id,
    l,
    "Chọn tất cả hình con vừa thấy.",
    pics(options),
    options.flatMap((k, i) => (shown.includes(k) ? [i] : [])),
    shown.map((k) => P[k][1]),
  );
}

/** Deterministic card order with no pair partners side by side. */
function deal(pairs: number, seed: number): number[] {
  const n = pairs * 2;
  for (let attempt = 0; ; attempt++) {
    let x = seed + attempt * 7919;
    const order = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      x = (x * 1103515245 + 12345) % 2147483648;
      const j = x % (i + 1);
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    if (
      order.every(
        (v, i) =>
          i === 0 || Math.floor(v / 2) !== Math.floor(order[i - 1]! / 2),
      )
    )
      return order;
  }
}

function memoryNumbers(
  id: string,
  l: Level,
  ns: number[],
  seed: number,
): Built {
  const deck = ns.flatMap((n, i) => [
    {
      id: `m${i * 2 + 1}`,
      pairKey: `k${i}`,
      label: `Số ${n}`,
      visual: glyph(String(n), "blue"),
    },
    {
      id: `m${i * 2 + 2}`,
      pairKey: `k${i}`,
      label: `Số ${n}`,
      visual: glyph(String(n), "blue"),
    },
  ]);
  return {
    q: {
      id,
      type: "memory",
      difficulty: l,
      prompt: "Tìm hai số giống nhau.",
      config: {
        cards: deal(ns.length, seed).map((i) => deck[i]!),
        columns: 4,
        peekAfterMismatches: ns.length + 2,
      },
    },
    key: { type: "memory" },
  };
}

export const EN_NUMBERS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];
const VI_NUMBERS = [
  "không",
  "một",
  "hai",
  "ba",
  "bốn",
  "năm",
  "sáu",
  "bảy",
  "tám",
  "chín",
  "mười",
];

/** "Find seven!" — the group with that many stars. */
function findCount(id: string, n: number, counts: number[]): Built {
  const word = EN_NUMBERS[n]!;
  const options = counts.map((c, i) =>
    groupOpt(ABC[i]!, "star", "ngôi sao", c),
  );
  return {
    q: {
      id,
      type: "image_choice",
      difficulty: "L3",
      prompt: `Find ${word}! Con hãy tìm “${word}”.`,
      options,
      feedback: {
        correctText: `Yes! ${word} — ${VI_NUMBERS[n]}.`,
        hint: `“${word}” là số ${VI_NUMBERS[n]}.`,
      },
    },
    key: choiceKey(options, counts.indexOf(n)),
  };
}

const CATEGORY_EN: Record<string, { en: string; vi: string; prefix: string }> =
  {
    animal: {
      en: "Find all the animals!",
      vi: "Tìm tất cả con vật.",
      prefix: "animal.",
    },
    fruit: {
      en: "Find all the fruit!",
      vi: "Tìm tất cả các quả.",
      prefix: "food.",
    },
    shape: {
      en: "Find all the shapes!",
      vi: "Tìm tất cả các hình.",
      prefix: "shape.",
    },
    colour: {
      en: "Find all the colours!",
      vi: "Tìm tất cả màu sắc.",
      prefix: "color.",
    },
  };
function findAll(
  id: string,
  cat: keyof typeof CATEGORY_EN,
  options: PictureKey[],
): Built {
  const c = CATEGORY_EN[cat]!;
  return multi(
    id,
    "L3",
    `${c.en} ${c.vi}`,
    pics(options),
    options.flatMap((k, i) =>
      illustrationOf(k).startsWith(c.prefix) ? [i] : [],
    ),
  );
}

/** Same question at a harder level (for builders that fix L1). */
const harder = (b: Built): Built => ({ ...b, q: { ...b.q, difficulty: "L3" } });

// ── Lessons ─────────────────────────────────────────────────────────────

const KEYS: Record<string, AnswerKey> = {};
const lesson = (spec: LessonSpec) => ({
  ...makeLesson(KEYS, spec),
  minutes: 8,
});

export interface AdvancedSkill {
  id: string;
  title: string;
  lessons: LessonSource[];
}

/** The "Nâng cao" skill of each world (added after its other skills). */
export const ADVANCED: Record<string, AdvancedSkill> = {
  "alphabet-forest": {
    id: "af-adv",
    title: "Chữ cái nâng cao",
    lessons: [
      lesson({
        id: "af-a1",
        title: "Tìm tất cả chữ",
        objective: "Con sẽ tìm mọi chữ giống nhau và chữ có dấu.",
        cover: glyph("Â", "lavender"),
        build: (q) => [
          multi(
            q(1),
            "L3",
            "Chọn tất cả chữ A.",
            letters(["A", "Ă", "A", "Â", "O", "A"]),
            [0, 2, 5],
          ),
          multi(
            q(2),
            "L3",
            "Chọn tất cả chữ có dấu mũ.",
            letters(["A", "Â", "E", "Ê", "O", "Ô"]),
            [1, 3, 5],
          ),
          multi(
            q(3),
            "L3",
            "Chọn tất cả chữ có râu.",
            letters(["O", "Ơ", "U", "Ư", "Ô", "A"]),
            [1, 3],
          ),
          matchCase(q(4), "L3", ["B", "Đ", "G", "H"], [2, 0, 3, 1]),
          findLetter(q(5), "L3", "Ă", ["A", "Â", "Ă"]),
          memoryLetters(q(6), "L3", ["Ă", "Â", "Ê", "Ô"], deal(4, 11), 4),
        ],
      }),
      lesson({
        id: "af-a2",
        title: "Thứ tự chữ cái",
        objective: "Con sẽ xếp chữ cái theo thứ tự bảng chữ cái.",
        cover: glyph("ABC", "lavender"),
        build: (q) => [
          alphaOrder(q(1), "L3", ["C", "A", "B"]),
          letterNext(q(2), "L3", "B", "sau", ["D", "C", "A"]),
          letterNext(q(3), "L3", "Đ", "sau", ["E", "Ê", "D"]),
          letterNext(q(4), "L4", "E", "trước", ["D", "Ê", "Đ"]),
          alphaOrder(q(5), "L4", ["D", "B", "C", "A"]),
          alphaOrder(q(6), "L4", ["E", "Đ", "Ê", "D"]),
        ],
      }),
      lesson({
        id: "af-a3",
        title: "Âm đầu nâng cao",
        objective: "Con sẽ nghe âm đầu và tìm tất cả tiếng đúng.",
        cover: P.dog[1],
        build: (q) => [
          multi(
            q(1),
            "L3",
            "Chọn tất cả tiếng bắt đầu bằng chữ C.",
            pics([
              ["fish", "cá"],
              ["dog", "chó"],
              ["orange", "cam"],
              ["chicken", "gà"],
              ["backpack", "cặp"],
              ["cat", "mèo"],
            ]),
            [0, 2, 4],
          ),
          multi(
            q(2),
            "L3",
            "Chọn tất cả tiếng bắt đầu bằng chữ B.",
            pics([
              ["ball", "bóng"],
              ["fish", "cá"],
              ["pencil", "bút"],
              ["book", "sách"],
              ["bowl", "bát"],
              ["grapes", "nho"],
            ]),
            [0, 2, 4],
          ),
          initial(
            q(3),
            "L3",
            "CH",
            [
              ["fish", "cá"],
              ["dog", "chó"],
              ["orange", "cam"],
            ],
            "Chờ… chó. “ch” khác với “c” nhé.",
          ),
          initial(
            q(4),
            "L3",
            "X",
            [
              ["fish", "cá"],
              ["soap", "xà phòng"],
              ["book", "sách"],
            ],
            "Xờ… xà phòng.",
          ),
          matchPairs(
            q(5),
            "L4",
            "Nối chữ với hình có âm đầu giống nhau.",
            [
              [letter("x", "T"), pic("y", "apple", "táo")],
              [letter("x", "M"), pic("y", "cat", "mèo")],
              [letter("x", "N"), pic("y", "grapes", "nho")],
              [letter("x", "B"), pic("y", "ball", "bóng")],
            ],
            [3, 1, 0, 2],
          ),
          initialOf(q(6), "L3", "sách", "book", ["X", "S", "C"]),
        ],
      }),
    ],
  },

  "number-kingdom": {
    id: "nk-adv",
    title: "Toán nâng cao",
    lessons: [
      lesson({
        id: "nk-a1",
        title: "Tách và gộp số",
        objective: "Con sẽ tách một số thành hai phần.",
        cover: glyph("5 = 2 + 3", "mint"),
        build: (q) => [
          bond(q(1), "L3", 5, 2, [3, 2, 4]),
          bond(q(2), "L3", 6, 4, [3, 2, 1]),
          bond(q(3), "L3", 7, 3, [4, 5, 3]),
          bond(q(4), "L4", 8, 5, [2, 4, 3]),
          multi(
            q(5),
            "L3",
            "Chọn tất cả số lớn hơn 5.",
            nums([3, 7, 5, 9, 2, 6]),
            [1, 3, 5],
          ),
          bond(q(6), "L4", 10, 6, [4, 3, 5]),
        ],
      }),
      lesson({
        id: "nk-a2",
        title: "Lớn hơn, bé hơn, bằng",
        objective: "Con sẽ so sánh hai số bằng dấu >, <, =.",
        cover: glyph(">", "coral"),
        build: (q) => [
          compare(q(1), "L3", 7, 4),
          compare(q(2), "L3", 3, 8),
          compare(q(3), "L3", 6, 6),
          between(q(4), "L3", 6, 8, [9, 7, 5]),
          multi(
            q(5),
            "L3",
            "Chọn tất cả số bé hơn 4.",
            nums([5, 1, 3, 8, 6, 2]),
            [1, 2, 5],
          ),
          orderDesc(q(6), "L4", [4, 9, 6, 7]),
        ],
      }),
      lesson({
        id: "nk-a3",
        title: "Đếm cách và bài toán hai bước",
        objective: "Con sẽ đếm cách 2 và giải bài toán hai bước.",
        cover: glyph("2 4 6", "blue"),
        build: (q) => [
          missing(q(1), "L3", 2, 2, 4, 2, [5, 6, 7]),
          missing(q(2), "L3", 1, 2, 4, 3, [6, 8, 7]),
          twoStep(
            q(3),
            "L4",
            "Có 3 quả táo, thêm 2, ăn 1. Còn lại mấy quả?",
            "3 + 2 − 1",
            [4, 5, 3],
          ),
          twoStep(
            q(4),
            "L4",
            "Có 5 con chim, bay đi 2, bay đến 1. Có mấy con?",
            "5 − 2 + 1",
            [3, 4, 5],
          ),
          count(q(5), "L3", "star", "ngôi sao", 9, [8, 9, 10]),
          missing(q(6), "L4", 10, -2, 4, 2, [6, 7, 5]),
        ],
      }),
    ],
  },

  "iq-castle": {
    id: "iq-adv",
    title: "Tư duy nâng cao",
    lessons: [
      lesson({
        id: "iq-a1",
        title: "Quy luật dài",
        objective: "Con sẽ tìm quy luật bốn bước và điền nhiều chỗ trống.",
        cover: P.green[1],
        build: (q) => [
          pattern(
            q(1),
            "L3",
            "Chọn hai màu còn thiếu.",
            ["red", "yellow", "blue", "green"],
            6,
            2,
            ["green", "red", "blue", "yellow"],
          ),
          pattern(
            q(2),
            "L3",
            "Chọn hình tiếp theo.",
            ["circle", "circle", "square", "triangle"],
            7,
            1,
            ["square", "triangle", "circle"],
          ),
          pattern(
            q(3),
            "L4",
            "Chọn ba hình còn thiếu.",
            ["star", "circle", "triangle"],
            3,
            3,
            ["triangle", "star", "square", "circle"],
          ),
          pattern(
            q(4),
            "L4",
            "Chọn hai con vật còn thiếu.",
            ["cat", "bird", "bird", "fish"],
            5,
            2,
            ["fish", "bird", "cat"],
          ),
          numPattern(q(5), "L3", [1, 2, 2], 5, 1, [1, 2, 3]),
          numPattern(q(6), "L4", [3, 1, 4], 4, 2, [4, 1, 3]),
        ],
      }),
      lesson({
        id: "iq-a2",
        title: "Phân loại nâng cao",
        objective: "Con sẽ tìm tất cả những thứ cùng một nhóm.",
        cover: P.grapes[1],
        build: (q) => [
          multi(
            q(1),
            "L3",
            "Chọn tất cả con vật.",
            pics(["cat", "apple", "fish", "book", "bird", "ball"]),
            [0, 2, 4],
          ),
          multi(
            q(2),
            "L3",
            "Chọn tất cả quả.",
            pics(["banana", "dog", "grapes", "pencil", "orange", "star"]),
            [0, 2, 4],
          ),
          multi(
            q(3),
            "L3",
            "Chọn tất cả hình có góc.",
            pics(["circle", "square", "triangle", "star"]),
            [1, 2, 3],
          ),
          multi(
            q(4),
            "L3",
            "Chọn tất cả đồ dùng học tập.",
            pics(["book", "cat", "pencil", "banana", "backpack", "ball"]),
            [0, 2, 4],
          ),
          choose(
            q(5),
            "L3",
            "Cái nào không phải là con vật?",
            ["dog", "chicken", "orange"],
            2,
          ),
          matchPairs(
            q(6),
            "L4",
            "Nối hình với số góc của hình.",
            [
              [pic("x", "triangle"), num("y", 3)],
              [pic("x", "square"), num("y", 4)],
              [pic("x", "circle"), num("y", 0)],
            ],
            [1, 2, 0],
          ),
        ],
      }),
      lesson({
        id: "iq-a3",
        title: "Suy luận hình và số",
        objective: "Con sẽ suy luận qua đặc điểm của hình và nhóm đồ vật.",
        cover: P.triangle[1],
        build: (q) => [
          choose(
            q(1),
            "L3",
            "Hình nào có 3 cạnh?",
            ["square", "circle", "triangle"],
            2,
          ),
          choose(
            q(2),
            "L3",
            "Hình nào không có góc?",
            ["triangle", "circle", "square"],
            1,
          ),
          orderGroups(q(3), "L3", "star", "ngôi sao", [6, 2, 9, 4]),
          moreLess(q(4), "L3", "nhiều", "grapes", "chùm nho", [4, 8, 6]),
          multi(
            q(5),
            "L4",
            "Chọn tất cả nhóm có 3 quả táo.",
            [3, 2, 3, 4, 3, 5].map((n, i) =>
              groupOpt(ABC6[i]!, "apple", "quả táo", n),
            ),
            [0, 2, 4],
          ),
          choose(
            q(6),
            "L3",
            "Hình nào khác các hình còn lại?",
            ["square", "square", "triangle"],
            2,
          ),
        ],
      }),
    ],
  },

  "memory-garden": {
    id: "mg-adv",
    title: "Trí nhớ siêu đẳng",
    lessons: [
      lesson({
        id: "mg-a1",
        title: "Lật thật nhiều thẻ",
        objective: "Con sẽ tìm sáu đến tám cặp thẻ giống nhau.",
        cover: P.chicken[1],
        build: (q) => [
          memory(
            q(1),
            "L3",
            "Tìm hai con vật giống nhau.",
            ["cat", "dog", "fish", "bird", "chicken", "apple"],
            deal(6, 3),
            4,
          ),
          memoryNumbers(q(2), "L3", [2, 3, 5, 6, 8, 9], 5),
          memory(
            q(3),
            "L4",
            "Tìm hai hình giống nhau.",
            [
              "cat",
              "dog",
              "fish",
              "bird",
              "chicken",
              "apple",
              "banana",
              "grapes",
            ],
            deal(8, 7),
            4,
          ),
          memoryLetters(
            q(4),
            "L4",
            ["B", "C", "D", "Đ", "G", "H"],
            deal(6, 9),
            4,
          ),
        ],
      }),
      lesson({
        id: "mg-a2",
        title: "Nhớ tất cả",
        objective: "Con sẽ nhớ nhiều hình cùng lúc.",
        cover: P.star[1],
        build: (q) => [
          seenAll(
            q(1),
            "L3",
            ["cat", "apple", "star"],
            ["dog", "cat", "apple", "banana", "star", "circle"],
          ),
          seenAll(
            q(2),
            "L3",
            ["red", "blue"],
            ["red", "green", "blue", "yellow"],
          ),
          seenAll(
            q(3),
            "L4",
            ["book", "ball", "fish", "bird"],
            ["fish", "pencil", "ball", "bird", "dog", "book"],
          ),
          recall(
            q(4),
            "L4",
            ["circle", "star", "square", "triangle", "apple", "ball"],
            [3, 0, 5, 1, 4, 2],
            7,
          ),
          seenCount(q(5), "L3", "orange", "quả cam", 7, [6, 7, 8]),
          seen(
            q(6),
            "L3",
            ["dog", "pencil", "grapes", "star"],
            ["cat", "book", "grapes", "circle"],
            5,
          ),
        ],
      }),
      lesson({
        id: "mg-a3",
        title: "Nhớ thứ tự dài",
        objective: "Con sẽ nhớ và xếp lại năm, sáu hình.",
        cover: P.purple[1],
        build: (q) => [
          recall(
            q(1),
            "L3",
            ["cat", "dog", "fish", "bird", "chicken"],
            [4, 2, 0, 3, 1],
            6,
          ),
          recall(
            q(2),
            "L3",
            ["red", "yellow", "blue", "green", "purple"],
            [2, 4, 1, 0, 3],
            6,
          ),
          recall(
            q(3),
            "L4",
            ["book", "pencil", "ball", "apple", "banana", "fish"],
            [5, 1, 3, 0, 4, 2],
            7,
          ),
          seenCount(q(4), "L3", "bird", "con chim", 6, [5, 6, 7]),
          seenAll(
            q(5),
            "L4",
            ["triangle", "orange", "chicken"],
            ["chicken", "square", "orange", "fish", "triangle", "apple"],
          ),
          memoryNumbers(q(6), "L4", [1, 4, 6, 7, 10], 13),
        ],
      }),
    ],
  },

  "english-island": {
    id: "ei-adv",
    title: "English nâng cao",
    lessons: [
      lesson({
        id: "ei-a1",
        title: "Numbers six to ten",
        objective: "Con sẽ nghe số đếm tiếng Anh từ 6 đến 10.",
        cover: group("shape.star", 6),
        build: (q) => [
          findCount(q(1), 6, [6, 8, 5]),
          findCount(q(2), 7, [9, 7, 6]),
          findCount(q(3), 8, [7, 10, 8]),
          findCount(q(4), 9, [9, 6, 10]),
          findCount(q(5), 10, [8, 10, 9]),
          findCount(q(6), 7, [7, 8, 6]),
        ],
      }),
      lesson({
        id: "ei-a2",
        title: "Find them all!",
        objective: "Con sẽ nghe tiếng Anh và chọn tất cả hình đúng.",
        cover: P.dog[1],
        build: (q) => [
          findAll(q(1), "animal", [
            "cat",
            "apple",
            "dog",
            "ball",
            "bird",
            "book",
          ]),
          findAll(q(2), "fruit", [
            "banana",
            "fish",
            "grapes",
            "pencil",
            "apple",
            "star",
          ]),
          findAll(q(3), "shape", [
            "circle",
            "cat",
            "square",
            "apple",
            "triangle",
            "ball",
          ]),
          findAll(q(4), "colour", [
            "red",
            "dog",
            "blue",
            "book",
            "yellow",
            "fish",
          ]),
          harder(
            findEn(
              q(5),
              "the chicken",
              "con gà",
              ["dog", "bird", "chicken"],
              2,
            ),
          ),
          findCount(q(6), 9, [8, 9, 7]),
        ],
      }),
      lesson({
        id: "ei-a3",
        title: "English challenge",
        objective: "Con sẽ ôn từ tiếng Anh với nhiều lựa chọn hơn.",
        cover: P.purple[1],
        build: (q) => [
          harder(
            findEn(q(1), "purple", "màu tím", ["blue", "red", "purple"], 2),
          ),
          harder(
            findEn(
              q(2),
              "the pencil",
              "bút chì",
              ["book", "pencil", "ball"],
              1,
            ),
          ),
          findCount(q(3), 8, [8, 6, 9]),
          findAll(q(4), "animal", [
            "fish",
            "orange",
            "chicken",
            "star",
            "cat",
            "grapes",
          ]),
          harder(
            findEn(
              q(5),
              "the banana",
              "quả chuối",
              ["banana", "apple", "orange"],
              0,
            ),
          ),
          findAll(q(6), "colour", [
            "green",
            "purple",
            "ball",
            "orangeColor",
            "cat",
            "book",
          ]),
        ],
      }),
    ],
  },

  "school-town": {
    id: "st-adv",
    title: "Sẵn sàng hơn",
    lessons: [
      lesson({
        id: "st-a1",
        title: "Một ngày đầy đủ",
        objective: "Con sẽ sắp xếp bốn việc trong ngày theo thứ tự.",
        cover: P.bowl[1],
        build: (q) => [
          routine(
            q(1),
            "L3",
            "Xếp việc buổi sáng theo thứ tự.",
            [
              ["bed", "Thức dậy"],
              ["toothbrush", "Đánh răng"],
              ["bowl", "Ăn sáng"],
              ["backpack", "Đi học"],
            ],
            [2, 0, 3, 1],
            "Việc đầu tiên khi thức dậy là gì?",
          ),
          routine(
            q(2),
            "L3",
            "Xếp việc buổi tối theo thứ tự.",
            [
              ["soap", "Rửa tay"],
              ["bowl", "Ăn tối"],
              ["toothbrush", "Đánh răng"],
              ["bed", "Đi ngủ"],
            ],
            [3, 1, 0, 2],
            "Trước khi ăn phải làm gì?",
          ),
          multi(
            q(3),
            "L3",
            "Chọn tất cả việc giữ vệ sinh.",
            pics([
              ["soap", "Rửa tay"],
              ["ball", "Chơi bóng"],
              ["toothbrush", "Đánh răng"],
              ["book", "Đọc sách"],
            ]),
            [0, 2],
          ),
          choose(
            q(4),
            "L3",
            "Thức dậy buổi sáng, con làm gì trước?",
            [
              ["ball", "Chơi bóng"],
              ["toothbrush", "Đánh răng"],
              ["backpack", "Đi học"],
            ],
            1,
          ),
          multi(
            q(5),
            "L3",
            "Chọn tất cả đồ dùng học tập.",
            pics(["pencil", "dog", "book", "apple", "backpack", "star"]),
            [0, 2, 4],
          ),
          choose(
            q(6),
            "L3",
            "Đèn giao thông màu gì thì phải dừng lại?",
            [
              ["green", "Màu xanh"],
              ["yellow", "Màu vàng"],
              ["red", "Màu đỏ"],
            ],
            2,
            "Đèn đỏ: dừng lại.",
          ),
        ],
      }),
      lesson({
        id: "st-a2",
        title: "Nghe kỹ, làm đúng",
        objective: "Con sẽ làm theo hướng dẫn bốn bước.",
        cover: P.pencil[1],
        build: (q) => [
          follow(
            q(1),
            "L3",
            ["banana", "apple", "grapes", "orange"],
            [2, 0, 3, 1],
          ),
          follow(q(2), "L3", ["bird", "cat", "fish", "dog"], [1, 3, 0, 2]),
          follow(
            q(3),
            "L4",
            ["star", "circle", "square", "ball"],
            [3, 1, 0, 2],
          ),
          follow(
            q(4),
            "L4",
            ["backpack", "book", "pencil", "ball"],
            [2, 0, 3, 1],
          ),
          multi(
            q(5),
            "L3",
            "Chọn tất cả hình tròn.",
            pics(["circle", "square", "circle", "triangle", "circle", "star"]),
            [0, 2, 4],
          ),
          follow(
            q(6),
            "L4",
            ["red", "yellow", "green", "purple"],
            [3, 2, 0, 1],
          ),
        ],
      }),
      lesson({
        id: "st-a3",
        title: "Đếm và chuẩn bị",
        objective: "Con sẽ đếm, so sánh và nối đồ dùng học tập.",
        cover: group("object.pencil", 3),
        build: (q) => [
          count(q(1), "L3", "book", "quyển sách", 7, [6, 7, 8]),
          groupOf(q(2), "L3", "pencil", "bút chì", 6, [5, 7, 6]),
          matchCount(
            q(3),
            "L3",
            "backpack",
            "cặp sách",
            [2, 4, 3, 1],
            [3, 0, 2, 1],
          ),
          orderGroups(q(4), "L3", "book", "quyển sách", [5, 2, 4, 1]),
          moreLess(q(5), "L3", "ít", "pencil", "bút chì", [6, 3, 5]),
          multi(
            q(6),
            "L4",
            "Chọn tất cả nhóm có 2 cặp sách.",
            [2, 3, 2, 1, 2, 4].map((n, i) =>
              groupOpt(ABC6[i]!, "backpack", "cặp sách", n),
            ),
            [0, 2, 4],
          ),
        ],
      }),
    ],
  },

  "challenge-arena": {
    id: "ca-adv",
    title: "Thử thách khó",
    lessons: [
      lesson({
        id: "ca-a1",
        title: "Thử thách khó 1",
        objective: "Tổng hợp: tách số, chữ cái, quy luật và trí nhớ.",
        cover: P.star[1],
        build: (q) => [
          bond(q(1), "L4", 9, 4, [5, 4, 6]),
          letterNext(q(2), "L4", "G", "sau", ["I", "H", "K"]),
          pattern(
            q(3),
            "L4",
            "Chọn hai hình còn thiếu.",
            ["star", "square", "square", "circle"],
            6,
            2,
            ["circle", "star", "square"],
          ),
          seenAll(
            q(4),
            "L4",
            ["fish", "pencil", "banana"],
            ["banana", "fish", "dog", "pencil", "apple", "book"],
          ),
          compare(q(5), "L3", 9, 5),
          findCount(q(6), 10, [10, 9, 8]),
        ],
      }),
      lesson({
        id: "ca-a2",
        title: "Thử thách khó 2",
        objective: "Tổng hợp: bài toán hai bước, phân loại, thứ tự.",
        cover: P.fish[1],
        build: (q) => [
          twoStep(
            q(1),
            "L4",
            "Có 4 con cá, thêm 3, bơi đi 2. Còn lại mấy con?",
            "4 + 3 − 2",
            [5, 6, 4],
          ),
          multi(
            q(2),
            "L4",
            "Chọn tất cả số lớn hơn 6.",
            nums([7, 2, 9, 6, 10, 4]),
            [0, 2, 4],
          ),
          alphaOrder(q(3), "L4", ["Ô", "O", "Ơ", "P"]),
          orderDesc(q(4), "L4", [3, 10, 7, 5]),
          multi(
            q(5),
            "L3",
            "Chọn tất cả quả.",
            pics(["grapes", "ball", "orange", "fish", "apple", "pencil"]),
            [0, 2, 4],
          ),
          missing(q(6), "L4", 3, 2, 4, 3, [8, 9, 7]),
        ],
      }),
      lesson({
        id: "ca-a3",
        title: "Thử thách khó 3",
        objective: "Thử thách lớn nhất của little.",
        cover: P.ball[1],
        build: (q) => [
          recall(
            q(1),
            "L4",
            ["apple", "cat", "star", "book", "red"],
            [4, 1, 3, 0, 2],
            6,
          ),
          compare(q(2), "L4", 8, 8),
          between(q(3), "L4", 4, 6, [6, 3, 5]),
          follow(
            q(4),
            "L4",
            ["chicken", "orange", "triangle", "pencil"],
            [1, 3, 2, 0],
          ),
          numPattern(q(5), "L4", [2, 5, 5], 4, 2, [5, 2, 6]),
          memory(
            q(6),
            "L4",
            "Tìm hai hình giống nhau.",
            ["circle", "triangle", "square", "star", "ball", "book"],
            deal(6, 21),
            4,
          ),
        ],
      }),
    ],
  },
};

export const ADVANCED_KEYS: Readonly<Record<string, AnswerKey>> = KEYS;
