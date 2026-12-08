import type { AnswerKey } from "@/features/learning/grading/keys";

import {
  compare,
  EN_NUMBERS,
  missing,
  multi,
  numPattern,
  nums,
} from "./advanced";
import {
  ABC,
  type Built,
  choiceKey,
  extreme,
  groupOpt,
  type LessonSpec,
  type Level,
  makeLesson,
  neighbour,
  pattern,
} from "./expansion";
import { glyph, type LessonSource, num, P, type PictureKey } from "./helpers";

/**
 * RELEASE 5 — "Luyện theo phiếu": the printed-worksheet kinds collected in
 * docs/WORKSHEET_REFERENCES.md, rebuilt with our own numbers and pictures
 * (nothing is copied from the sheets). One extra skill in Vương Quốc Số
 * (two), Lâu Đài IQ and Đảo Tiếng Anh, placed before each "Nâng cao" skill.
 * DRAFT content pending education review (P-4). Keys are derived from the
 * specs; content.test.ts re-checks the meaning.
 */

// ── Builders ────────────────────────────────────────────────────────────

const isEven = (n: number) => n % 2 === 0;

function only<T>(list: T[], fits: (x: T) => boolean, id: string): number {
  const hits = list.flatMap((x, i) => (fits(x) ? [i] : []));
  if (hits.length !== 1) throw new Error(`${id}: ${hits.length} right options`);
  return hits[0]!;
}

/** "Số nào lớn/bé hơn?" — two number cards. */
function pick2(
  id: string,
  l: Level,
  which: "lớn" | "bé",
  a: number,
  b: number,
): Built {
  if (a === b) throw new Error(`${id}: equal numbers`);
  const options = [a, b].map((n, i) => num(ABC[i]!, n));
  const want = which === "lớn" ? Math.max(a, b) : Math.min(a, b);
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: `Số nào ${which} hơn?`,
      options,
      config: { confirm: true },
      feedback: {
        hint:
          which === "lớn"
            ? "Khi đếm, số nào đến sau thì lớn hơn."
            : "Khi đếm, số nào đến trước thì bé hơn.",
      },
    },
    key: choiceKey(options, [a, b].indexOf(want)),
  };
}

/** "Số nào ở giữa a và a+2?" with the gap shown as "a ? a+2". */
function middle(id: string, l: Level, a: number, choices: number[]): Built {
  const options = choices.map((c, i) => num(ABC[i]!, c));
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: `Số nào ở giữa ${a} và ${a + 2}?`,
      stimulus: glyph(`${a} ? ${a + 2}`, "blue"),
      options,
      config: { confirm: true },
      feedback: { hint: `Đếm từ ${a}: số tiếp theo là số ở giữa.` },
    },
    key: choiceKey(options, choices.indexOf(a + 1)),
  };
}

const EVEN_HINT = "Số chẵn có chữ số cuối là 0, 2, 4, 6 hoặc 8.";

/** "Số nào là số chẵn?" — exactly one even number. */
function evenOf(id: string, l: Level, ns: number[]): Built {
  const options = ns.map((n, i) => num(ABC[i]!, n));
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: "Số nào là số chẵn?",
      options,
      config: { confirm: true },
      feedback: { hint: EVEN_HINT },
    },
    key: choiceKey(options, only(ns, isEven, id)),
  };
}

/** "Nhóm nào xếp thành từng đôi vừa hết?" — the picture way into even numbers. */
function pairsGroup(
  id: string,
  l: Level,
  item: PictureKey,
  noun: string,
  counts: number[],
): Built {
  const options = counts.map((c, i) => groupOpt(ABC[i]!, item, noun, c));
  return {
    q: {
      id,
      type: "image_choice",
      difficulty: l,
      prompt: "Nhóm nào xếp thành từng đôi vừa hết?",
      options,
      feedback: { hint: "Ghép hai cái một. Nhóm nào không thừa cái nào?" },
    },
    key: choiceKey(options, only(counts, isEven, id)),
  };
}

/** "Chọn tất cả số chẵn/lẻ." */
function parityAll(
  id: string,
  l: Level,
  which: "chẵn" | "lẻ",
  ns: number[],
): Built {
  const b = multi(
    id,
    l,
    `Chọn tất cả số ${which}.`,
    nums(ns),
    ns.flatMap((n, i) => (isEven(n) === (which === "chẵn") ? [i] : [])),
  );
  return { ...b, q: { ...b.q, feedback: { hint: EVEN_HINT } } };
}

/** Evaluates "a + b − c" left to right; every step must stay ≥ 0. */
export function evaluate(expr: string): number {
  const t = expr.split(" ");
  let v = Number(t[0]);
  for (let i = 1; i < t.length; i += 2) {
    v += (t[i] === "+" ? 1 : -1) * Number(t[i + 1]);
    if (v < 0 || !Number.isInteger(v)) throw new Error(`${expr}: below 0`);
  }
  return v;
}

/** "Phép tính này bằng mấy?" with "expr = ?" shown. */
function calc(id: string, l: Level, expr: string, choices: number[]): Built {
  const v = evaluate(expr);
  const options = choices.map((c, i) => num(ABC[i]!, c));
  const steps = expr.split(" ").length;
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: "Phép tính này bằng mấy?",
      stimulus: glyph(`${expr} = ?`, "mint"),
      options,
      config: { confirm: true },
      feedback: {
        hint:
          steps > 3
            ? "Tính từ trái sang phải, từng bước một."
            : expr.includes("+")
              ? "Đếm thêm từ số đầu tiên nhé."
              : "Đếm lùi từ số đầu tiên nhé.",
      },
    },
    key: choiceKey(
      options,
      only(choices, (c) => c === v, id),
    ),
  };
}

// English: the prompt says it in English first, then in Vietnamese.

const en = (n: number) => EN_NUMBERS[n]!;
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

function enCompare(
  id: string,
  l: Level,
  which: "bigger" | "smaller",
  a: number,
  b: number,
): Built {
  const options = [a, b].map((n, i) => num(ABC[i]!, n));
  const [w, o] =
    (which === "bigger") === a > b ? ([a, b] as const) : ([b, a] as const);
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: `Which is ${which}? Số nào ${which === "bigger" ? "lớn" : "bé"} hơn?`,
      options,
      config: { confirm: true },
      feedback: {
        correctText: `Yes! ${cap(en(w))} is ${which} than ${en(o)}.`,
        hint: `${a} là “${en(a)}”, ${b} là “${en(b)}”.`,
      },
    },
    key: choiceKey(options, [a, b].indexOf(w)),
  };
}

function enExtreme(
  id: string,
  l: Level,
  which: "biggest" | "smallest",
  ns: number[],
): Built {
  const options = ns.map((n, i) => num(ABC[i]!, n));
  const want = which === "biggest" ? Math.max(...ns) : Math.min(...ns);
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: `Which is the ${which}? Số nào ${which === "biggest" ? "lớn" : "bé"} nhất?`,
      options,
      config: { confirm: true },
      feedback: { correctText: `Yes! ${cap(en(want))} is the ${which}.` },
    },
    key: choiceKey(options, ns.indexOf(want)),
  };
}

function enNext(
  id: string,
  l: Level,
  n: number,
  dir: "after" | "before",
  choices: number[],
): Built {
  const want = dir === "after" ? n + 1 : n - 1;
  const options = choices.map((c, i) => num(ABC[i]!, c));
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: `What comes ${dir} ${en(n)}? Số nào đứng ${dir === "after" ? "sau" : "trước"} ${n}?`,
      stimulus: glyph(String(n), "blue"),
      options,
      config: { confirm: true },
      feedback: {
        correctText: `Yes! ${cap(en(want))} comes ${dir} ${en(n)}.`,
        hint: `“${en(n)}” là số ${n}.`,
      },
    },
    key: choiceKey(options, choices.indexOf(want)),
  };
}

function enBetween(id: string, l: Level, a: number, choices: number[]): Built {
  const options = choices.map((c, i) => num(ABC[i]!, c));
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: `What is between ${en(a)} and ${en(a + 2)}? Số ở giữa?`,
      stimulus: glyph(`${a} ? ${a + 2}`, "blue"),
      options,
      config: { confirm: true },
      feedback: {
        correctText: `Yes! ${cap(en(a + 1))} is between ${en(a)} and ${en(a + 2)}.`,
      },
    },
    key: choiceKey(options, choices.indexOf(a + 1)),
  };
}

function enEven(id: string, l: Level, ns: number[]): Built {
  const options = ns.map((n, i) => num(ABC[i]!, n));
  const i = only(ns, isEven, id);
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: "Which number is even? Số nào là số chẵn?",
      options,
      config: { confirm: true },
      feedback: {
        correctText: `Yes! ${cap(en(ns[i]!))} is even.`,
        hint: "Even — số chẵn: 0, 2, 4, 6, 8, 10.",
      },
    },
    key: choiceKey(options, i),
  };
}

function enCalc(id: string, l: Level, expr: string, choices: number[]): Built {
  const [a, op, b] = expr.split(" ") as [string, "+" | "−", string];
  const v = evaluate(expr);
  const word = op === "+" ? "plus" : "take away";
  const options = choices.map((c, i) => num(ABC[i]!, c));
  return {
    q: {
      id,
      type: "single_choice",
      difficulty: l,
      prompt: `What is ${en(+a)} ${word} ${en(+b)}? Bằng mấy?`,
      stimulus: glyph(`${expr} = ?`, "mint"),
      options,
      config: { confirm: true },
      feedback: {
        correctText: `Yes! ${cap(en(+a))} ${word} ${en(+b)} is ${en(v)}.`,
        hint: `“${word}” là ${op === "+" ? "cộng" : "trừ"}.`,
      },
    },
    key: choiceKey(
      options,
      only(choices, (c) => c === v, id),
    ),
  };
}

// ── Lessons ─────────────────────────────────────────────────────────────

const KEYS: Record<string, AnswerKey> = {};
const lesson = (spec: LessonSpec) => ({
  ...makeLesson(KEYS, spec),
  minutes: 7,
});

export interface WorksheetSkill {
  id: string;
  title: string;
  lessons: LessonSource[];
}

/** Worksheet skills per world id, inserted before the "Nâng cao" skill. */
export const WORKSHEETS: Record<string, WorksheetSkill[]> = {
  "number-kingdom": [
    {
      id: "nk-ss",
      title: "So sánh và thứ tự số",
      lessons: [
        lesson({
          id: "nk-w1",
          title: "Số nào lớn hơn?",
          objective: "Con sẽ chọn số lớn hơn, bé hơn và lớn nhất.",
          cover: glyph("9", "blue"),
          build: (q) => [
            pick2(q(1), "L2", "lớn", 3, 8),
            pick2(q(2), "L2", "bé", 7, 4),
            pick2(q(3), "L2", "lớn", 9, 6),
            pick2(q(4), "L2", "bé", 10, 5),
            extreme(q(5), "L2", "lớn", [4, 7, 9, 3]),
            extreme(q(6), "L3", "bé", [6, 5, 8, 2]),
          ],
        }),
        lesson({
          id: "nk-w2",
          title: "Lớn nhất, bé nhất",
          objective: "Con sẽ tìm số lớn nhất, bé nhất trong các số đến 25.",
          cover: glyph("18", "blue"),
          build: (q) => [
            extreme(q(1), "L3", "lớn", [12, 17, 18, 14]),
            extreme(q(2), "L3", "bé", [13, 11, 15]),
            extreme(q(3), "L3", "lớn", [16, 19, 11, 17]),
            extreme(q(4), "L3", "bé", [19, 17, 16]),
            extreme(q(5), "L4", "lớn", [23, 25, 24, 21]),
            multi(
              q(6),
              "L4",
              "Chọn tất cả số lớn hơn 15.",
              nums([12, 17, 15, 19, 11, 16]),
              [1, 3, 5],
            ),
          ],
        }),
        lesson({
          id: "nk-w3",
          title: "Dấu lớn, bé, bằng",
          objective: "Con sẽ chọn dấu >, < hoặc = giữa hai số.",
          cover: glyph(">", "coral"),
          build: (q) => [
            compare(q(1), "L2", 3, 5),
            compare(q(2), "L2", 4, 4),
            compare(q(3), "L2", 7, 2),
            compare(q(4), "L3", 0, 4),
            compare(q(5), "L3", 15, 16),
            compare(q(6), "L3", 19, 17),
          ],
        }),
        lesson({
          id: "nk-w4",
          title: "Trước, sau, ở giữa",
          objective: "Con sẽ tìm số liền trước, liền sau và số ở giữa.",
          cover: glyph("5 ? 7", "blue"),
          build: (q) => [
            neighbour(q(1), "L2", 3, "sau", [4, 2, 5]),
            neighbour(q(2), "L2", 8, "trước", [9, 7, 6]),
            middle(q(3), "L2", 5, [6, 4, 7]),
            neighbour(q(4), "L3", 14, "trước", [15, 13, 12]),
            neighbour(q(5), "L4", 19, "sau", [18, 10, 20]),
            middle(q(6), "L4", 29, [31, 30, 28]),
          ],
        }),
        lesson({
          id: "nk-w5",
          title: "Số chẵn, số lẻ",
          objective: "Con sẽ làm quen số chẵn: xếp đôi vừa hết.",
          cover: glyph("2 4 6", "blue"),
          build: (q) => [
            pairsGroup(q(1), "L2", "apple", "quả táo", [3, 4, 5]),
            pairsGroup(q(2), "L2", "star", "ngôi sao", [7, 5, 6]),
            evenOf(q(3), "L3", [7, 6]),
            parityAll(q(4), "L3", "chẵn", [2, 7, 4, 9, 6, 1]),
            evenOf(q(5), "L4", [13, 16]),
            parityAll(q(6), "L4", "lẻ", [3, 8, 5, 10, 7, 2]),
          ],
        }),
      ],
    },
    {
      id: "nk-pt",
      title: "Cộng trừ theo phiếu",
      lessons: [
        lesson({
          id: "nk-w6",
          title: "Phép cộng trong 10",
          objective: "Con sẽ cộng hai số, kết quả không quá 10.",
          cover: glyph("3 + 5", "mint"),
          build: (q) => [
            calc(q(1), "L2", "3 + 5", [8, 7, 9]),
            calc(q(2), "L2", "4 + 4", [9, 8, 6]),
            calc(q(3), "L2", "6 + 0", [0, 7, 6]),
            calc(q(4), "L3", "2 + 7", [9, 8, 5]),
            calc(q(5), "L3", "1 + 9", [8, 10, 9]),
            calc(q(6), "L3", "5 + 5", [10, 11, 9]),
          ],
        }),
        lesson({
          id: "nk-w7",
          title: "Phép trừ trong 10",
          objective: "Con sẽ trừ trong phạm vi 10, kể cả trừ 0.",
          cover: glyph("9 − 4", "mint"),
          build: (q) => [
            calc(q(1), "L2", "9 − 4", [5, 4, 6]),
            calc(q(2), "L2", "6 − 2", [8, 4, 3]),
            calc(q(3), "L3", "7 − 7", [1, 7, 0]),
            calc(q(4), "L3", "8 − 0", [8, 0, 7]),
            calc(q(5), "L3", "10 − 6", [5, 16, 4]),
            calc(q(6), "L3", "10 − 8", [2, 3, 1]),
          ],
        }),
        lesson({
          id: "nk-w8",
          title: "Cộng trừ hai bước",
          objective: "Con sẽ tính hai bước liền nhau, số đến 20.",
          cover: glyph("4 + 4 − 2", "mint"),
          build: (q) => [
            calc(q(1), "L3", "4 + 4 − 2", [6, 7, 10]),
            calc(q(2), "L3", "9 − 3 − 2", [5, 4, 6]),
            calc(q(3), "L3", "5 − 1 + 3", [9, 6, 7]),
            calc(q(4), "L4", "9 + 5 − 6", [8, 14, 7]),
            calc(q(5), "L4", "14 − 3 − 9", [3, 2, 11]),
            calc(q(6), "L4", "18 − 6 − 2", [12, 11, 10]),
          ],
        }),
      ],
    },
  ],

  "iq-castle": [
    {
      id: "iq-ql",
      title: "Quy luật theo phiếu",
      lessons: [
        lesson({
          id: "iq-w1",
          title: "Hình gì tiếp theo?",
          objective: "Con sẽ tìm quy luật hình và điền hai hình tiếp.",
          cover: P.triangle[1],
          build: (q) => {
            const shapes: PictureKey[] = [
              "circle",
              "square",
              "triangle",
              "star",
            ];
            const p = (n: number, l: Level, unit: PictureKey[]) =>
              pattern(q(n), l, "Chọn hai hình tiếp theo.", unit, 6, 2, shapes);
            return [
              p(1, "L2", ["circle", "square"]),
              p(2, "L2", ["circle", "square", "star"]),
              p(3, "L3", ["triangle", "triangle", "circle"]),
              p(4, "L3", ["square", "circle", "circle"]),
              p(5, "L3", ["star", "star", "circle", "circle"]),
              p(6, "L4", ["square", "triangle", "triangle", "square"]),
            ];
          },
        }),
        lesson({
          id: "iq-w2",
          title: "Tô màu theo mẫu",
          objective: "Con sẽ nhìn mẫu màu và điền nhiều ô liền.",
          cover: P.green[1],
          build: (q) => {
            const colours: PictureKey[] = ["red", "blue", "yellow", "green"];
            const p = (
              n: number,
              l: Level,
              unit: PictureKey[],
              shown: number,
              blanks: number,
            ) =>
              pattern(
                q(n),
                l,
                "Chọn các màu còn thiếu.",
                unit,
                shown,
                blanks,
                colours,
              );
            return [
              p(1, "L2", ["red", "blue"], 3, 3),
              p(2, "L3", ["red", "yellow", "green"], 4, 3),
              p(3, "L3", ["green", "green", "blue", "blue"], 5, 3),
              p(4, "L3", ["blue", "green", "yellow"], 4, 4),
              p(5, "L4", ["yellow", "green", "green", "yellow"], 5, 3),
              p(6, "L4", ["red", "red", "blue"], 5, 4),
            ];
          },
        }),
        lesson({
          id: "iq-w3",
          title: "Quy luật số",
          objective: "Con sẽ tìm số còn thiếu: đếm cách 2, đếm lùi.",
          cover: glyph("2 4 6", "blue"),
          build: (q) => [
            missing(q(1), "L3", 2, 2, 5, 3, [8, 7, 9]),
            missing(q(2), "L3", 1, 2, 5, 2, [4, 5, 6]),
            missing(q(3), "L3", 10, -1, 5, 4, [6, 5, 11]),
            numPattern(q(4), "L3", [1, 2], 4, 2, [1, 2, 3]),
            missing(q(5), "L4", 5, 5, 5, 3, [16, 20, 30]),
            numPattern(q(6), "L4", [3, 1, 2], 6, 2, [1, 2, 3]),
          ],
        }),
      ],
    },
  ],

  "english-island": [
    {
      id: "ei-mt",
      title: "Maths in English",
      lessons: [
        lesson({
          id: "ei-w1",
          title: "Bigger or smaller?",
          objective:
            "Con sẽ so sánh số và nghe bigger, smaller bằng tiếng Anh.",
          cover: glyph("8", "blue"),
          build: (q) => [
            enCompare(q(1), "L2", "bigger", 3, 8),
            enCompare(q(2), "L2", "smaller", 7, 4),
            enCompare(q(3), "L2", "bigger", 9, 6),
            enCompare(q(4), "L3", "smaller", 10, 2),
            enExtreme(q(5), "L3", "biggest", [4, 7, 9, 3]),
            enExtreme(q(6), "L3", "smallest", [6, 5, 8, 2]),
          ],
        }),
        lesson({
          id: "ei-w2",
          title: "Before, after, between",
          objective: "Con sẽ nghe after, before, between và tìm số.",
          cover: glyph("3 ? 5", "blue"),
          build: (q) => [
            enNext(q(1), "L2", 5, "after", [6, 4, 7]),
            enNext(q(2), "L2", 8, "before", [9, 6, 7]),
            enBetween(q(3), "L2", 3, [4, 5, 2]),
            enNext(q(4), "L3", 9, "after", [8, 10, 6]),
            enNext(q(5), "L3", 4, "before", [3, 5, 2]),
            enBetween(q(6), "L3", 6, [8, 5, 7]),
          ],
        }),
        lesson({
          id: "ei-w3",
          title: "Even, plus, take away",
          objective: "Con sẽ nghe even, plus, take away bằng tiếng Anh.",
          cover: glyph("2 + 3", "mint"),
          build: (q) => [
            enEven(q(1), "L2", [7, 6]),
            enEven(q(2), "L2", [4, 3]),
            enCalc(q(3), "L2", "2 + 3", [5, 4, 6]),
            enCalc(q(4), "L3", "4 + 5", [8, 9, 10]),
            enCalc(q(5), "L3", "9 − 4", [6, 4, 5]),
            pattern(
              q(6),
              "L2",
              "What comes next? Hình nào tiếp theo?",
              ["star", "circle"],
              6,
              2,
              ["star", "circle", "square"],
            ),
          ],
        }),
      ],
    },
  ],
};

export const WORKSHEET_KEYS: Readonly<Record<string, AnswerKey>> = KEYS;
