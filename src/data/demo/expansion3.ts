import type { AnswerKey } from "@/features/learning/grading/keys";

import {
  ABC,
  type Built,
  choiceKey,
  choose,
  count,
  extreme,
  findEn,
  findLetter,
  groupOpt,
  illustrationOf,
  initial,
  type LessonSpec,
  type Level,
  makeLesson,
  matchCase,
  matchCount,
  matchPairs,
  memory,
  memoryLetters,
  moreLess,
  neighbour,
  orderGroups,
  orderNumbers,
  pattern,
  recall,
  seen,
} from "./expansion";
import {
  glyph,
  group,
  type LessonSource,
  num,
  P,
  type PictureKey,
  pic,
} from "./helpers";

/**
 * CONTENT RELEASE 3: a third skill in five worlds (4 lessons each) and four
 * more mixed challenges. DRAFT, pending education review (P-4). Same
 * approach as expansion.ts: keys derived from the specs, meaning re-checked
 * by content.test.ts.
 */

// ── Extra builders ──────────────────────────────────────────────────────

/** "Có a <noun>, thêm b <unit>. Có tất cả mấy <unit>?" — shows "a + b". */
function add(
  id: string,
  l: Level,
  noun: string,
  unit: string,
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
      prompt: `Có ${a} ${noun}, thêm ${b} ${unit}. Có tất cả mấy ${unit}?`,
      stimulus: glyph(`${a} + ${b}`, "mint"),
      options,
      config: { confirm: true },
      feedback: { hint: `Đếm ${a} rồi đếm thêm ${b} nữa nhé.` },
    },
    key: choiceKey(options, choices.indexOf(a + b)),
  };
}

/** "Có a <noun>, <verb> b <unit>. Còn lại mấy <unit>?" — shows "a − b". */
function sub(
  id: string,
  l: Level,
  noun: string,
  verb: string,
  unit: string,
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
      prompt: `Có ${a} ${noun}, ${verb} ${b} ${unit}. Còn lại mấy ${unit}?`,
      stimulus: glyph(`${a} − ${b}`, "coral"),
      options,
      config: { confirm: true },
      feedback: { hint: `Có ${a}, bớt đi ${b}: đếm lùi nhé.` },
    },
    key: choiceKey(options, choices.indexOf(a - b)),
  };
}

/** "Số nào còn thiếu trong dãy?" — a counting run with one gap. */
function missing(
  id: string,
  l: Level,
  start: number,
  length: number,
  gap: number,
  choices: number[],
): Built {
  const run = Array.from({ length }, (_, i) => start + i);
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
      feedback: { hint: "Đếm từ số đầu tiên nhé." },
    },
    key: choiceKey(options, choices.indexOf(run[gap]!)),
  };
}

/** Repeating number pattern; blanks at the end. */
function numPattern(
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
      prompt: blanks > 1 ? "Chọn hai số còn thiếu." : "Chọn số tiếp theo.",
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

/** "Con vừa thấy mấy <noun>?" — remember a group, then pick its number. */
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
      config: { confirm: false },
    },
    key: choiceKey(options, choices.indexOf(n)),
  };
}

/** Memory board with number cards. */
function memoryNumbers(
  id: string,
  l: Level,
  nums: number[],
  order: number[],
  columns: 2 | 3 | 4,
): Built {
  const deck = nums.flatMap((n, i) => [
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
        cards: order.map((i) => deck[i]!),
        columns,
        peekAfterMismatches: nums.length + 1,
      },
    },
    key: { type: "memory" },
  };
}

const EN_NUMBERS = ["zero", "one", "two", "three", "four", "five"];
const VI_NUMBERS = ["không", "một", "hai", "ba", "bốn", "năm"];

/** "Find three!" — pick the group with that many stars. */
function findCount(id: string, n: number, counts: number[]): Built {
  const word = EN_NUMBERS[n]!;
  const options = counts.map((c, i) =>
    groupOpt(ABC[i]!, "star", "ngôi sao", c),
  );
  return {
    q: {
      id,
      type: "image_choice",
      difficulty: "L1",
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

// ── Lessons ─────────────────────────────────────────────────────────────

const KEYS: Record<string, AnswerKey> = {};
const lesson = (spec: LessonSpec) => makeLesson(KEYS, spec);

export interface NewSkill {
  id: string;
  title: string;
  lessons: LessonSource[];
}

/** New skills per world id (added after the existing skills). */
export const NEW_SKILLS: Record<string, NewSkill[]> = {
  "alphabet-forest": [
    {
      id: "af-s3",
      title: "Bảng chữ cái",
      lessons: [
        lesson({
          id: "af-l9",
          title: "Chữ G, H, I",
          objective: "Con sẽ nhận ra chữ G, H và I.",
          cover: glyph("G", "lavender"),
          build: (q) => [
            findLetter(q(1), "L1", "G", ["C", "G", "Q"]),
            findLetter(q(2), "L1", "H", ["H", "K", "N"]),
            findLetter(q(3), "L1", "I", ["L", "T", "I"]),
            matchCase(q(4), "L2", ["G", "H", "I"], [1, 2, 0]),
            memoryLetters(q(5), "L2", ["G", "H", "I"], [2, 0, 4, 1, 5, 3], 3),
          ],
        }),
        lesson({
          id: "af-l10",
          title: "Chữ K, L, N, Ê",
          objective: "Con sẽ nhận ra chữ K, L, N và Ê.",
          cover: glyph("K", "lavender"),
          build: (q) => [
            findLetter(q(1), "L1", "K", ["H", "X", "K"]),
            findLetter(q(2), "L1", "L", ["L", "I", "T"]),
            findLetter(q(3), "L2", "N", ["M", "N", "H"]),
            findLetter(q(4), "L2", "Ê", ["E", "Ơ", "Ê"]),
            matchCase(q(5), "L2", ["K", "L", "N"], [2, 0, 1]),
          ],
        }),
        lesson({
          id: "af-l11",
          title: "Chữ P, Q, R, S",
          objective: "Con sẽ nhận ra chữ P, Q, R và S.",
          cover: glyph("P", "lavender"),
          build: (q) => [
            findLetter(q(1), "L1", "P", ["B", "P", "R"]),
            findLetter(q(2), "L2", "Q", ["O", "G", "Q"]),
            findLetter(q(3), "L2", "R", ["R", "P", "K"]),
            findLetter(q(4), "L1", "S", ["X", "S", "C"]),
            matchCase(q(5), "L3", ["P", "Q", "R", "S"], [3, 0, 2, 1]),
          ],
        }),
        lesson({
          id: "af-l12",
          title: "Chữ U, V, X, Y",
          objective: "Con sẽ nhận ra chữ U, V, X và Y.",
          cover: glyph("Y", "lavender"),
          build: (q) => [
            findLetter(q(1), "L1", "U", ["U", "V", "Ư"]),
            findLetter(q(2), "L2", "V", ["Y", "V", "U"]),
            findLetter(q(3), "L1", "X", ["K", "S", "X"]),
            findLetter(q(4), "L2", "Y", ["V", "X", "Y"]),
            memoryLetters(
              q(5),
              "L3",
              ["U", "V", "X", "Y"],
              [0, 2, 4, 6, 3, 1, 7, 5],
              4,
            ),
          ],
        }),
      ],
    },
  ],

  "number-kingdom": [
    {
      id: "nk-s3",
      title: "Thêm và bớt",
      lessons: [
        lesson({
          id: "nk-l9",
          title: "Thêm một",
          objective: "Con sẽ đếm khi có thêm đồ vật.",
          cover: glyph("+", "mint"),
          build: (q) => [
            add(q(1), "L1", "quả táo", "quả", 2, 1, [3, 2, 4]),
            add(q(2), "L1", "quả bóng", "quả", 3, 1, [5, 4, 3]),
            add(q(3), "L2", "con cá", "con", 4, 1, [4, 6, 5]),
            add(q(4), "L1", "con chim", "con", 1, 1, [2, 1, 3]),
            add(q(5), "L2", "ngôi sao", "ngôi sao", 2, 2, [3, 5, 4]),
          ],
        }),
        lesson({
          id: "nk-l10",
          title: "Bớt một",
          objective: "Con sẽ đếm khi bớt đi đồ vật.",
          cover: glyph("−", "coral"),
          build: (q) => [
            sub(q(1), "L1", "quả táo", "ăn", "quả", 3, 1, [2, 3, 1]),
            sub(q(2), "L2", "con chim", "bay đi", "con", 4, 1, [4, 2, 3]),
            sub(q(3), "L2", "quả cam", "ăn", "quả", 5, 1, [4, 5, 3]),
            sub(q(4), "L1", "con cá", "bơi đi", "con", 2, 1, [2, 0, 1]),
            sub(q(5), "L3", "quả chuối", "ăn", "quả", 5, 2, [2, 4, 3]),
          ],
        }),
        lesson({
          id: "nk-l11",
          title: "Gộp hai nhóm",
          objective: "Con sẽ gộp hai nhóm và đếm tất cả.",
          cover: group("food.apple", 5),
          build: (q) => [
            add(q(1), "L2", "ngôi sao", "ngôi sao", 3, 2, [5, 6, 4]),
            add(q(2), "L2", "quả táo", "quả", 4, 3, [6, 8, 7]),
            add(q(3), "L2", "quả bóng", "quả", 5, 2, [7, 6, 8]),
            add(q(4), "L3", "con cá", "con", 6, 3, [8, 10, 9]),
            add(q(5), "L2", "con gà", "con", 2, 2, [4, 3, 5]),
          ],
        }),
        lesson({
          id: "nk-l12",
          title: "Số còn thiếu",
          objective: "Con sẽ tìm số còn thiếu trong dãy số.",
          cover: glyph("?", "blue"),
          build: (q) => [
            missing(q(1), "L1", 1, 4, 2, [3, 4, 2]),
            missing(q(2), "L2", 3, 4, 1, [5, 4, 6]),
            missing(q(3), "L2", 5, 4, 3, [7, 9, 8]),
            missing(q(4), "L2", 6, 4, 2, [8, 7, 9]),
            orderNumbers(q(5), "L2", [10, 7, 9, 8, 6]),
          ],
        }),
      ],
    },
  ],

  "iq-castle": [
    {
      id: "iq-s3",
      title: "Suy luận",
      lessons: [
        lesson({
          id: "iq-l9",
          title: "Đặc điểm của hình",
          objective: "Con sẽ nhận ra hình qua số cạnh và góc.",
          cover: P.triangle[1],
          build: (q) => [
            choose(
              q(1),
              "L1",
              "Hình nào có 3 cạnh?",
              ["square", "triangle", "circle"],
              1,
            ),
            choose(
              q(2),
              "L2",
              "Hình nào không có góc?",
              ["circle", "square", "triangle"],
              0,
            ),
            choose(
              q(3),
              "L2",
              "Hình nào có 4 cạnh bằng nhau?",
              ["triangle", "star", "square"],
              2,
            ),
            choose(
              q(4),
              "L1",
              "Hình nào có 5 cánh?",
              ["circle", "star", "triangle"],
              1,
            ),
            pattern(
              q(5),
              "L2",
              "Chọn hình tiếp theo.",
              ["triangle", "square", "circle"],
              5,
              1,
              ["triangle", "circle", "star"],
            ),
          ],
        }),
        lesson({
          id: "iq-l10",
          title: "Cùng loại",
          objective: "Con sẽ tìm thứ cùng loại và khác loại.",
          cover: P.red[1],
          build: (q) => [
            choose(
              q(1),
              "L1",
              "Cái nào không phải là màu?",
              ["red", "apple", "blue"],
              1,
            ),
            choose(
              q(2),
              "L1",
              "Cái nào không phải là quả?",
              ["orange", "banana", "ball"],
              2,
            ),
            choose(q(3), "L1", "Đâu là quả?", ["grapes", "star", "dog"], 0),
            choose(
              q(4),
              "L2",
              "Cái nào không phải là con vật?",
              ["chicken", "fish", "pencil"],
              2,
            ),
            matchPairs(
              q(5),
              "L2",
              "Nối màu với quả có màu đó.",
              [
                [pic("x", "orangeColor"), pic("y", "orange")],
                [pic("x", "purple"), pic("y", "grapes")],
                [pic("x", "yellow"), pic("y", "banana")],
              ],
              [2, 0, 1],
            ),
          ],
        }),
        lesson({
          id: "iq-l11",
          title: "Quy luật số",
          objective: "Con sẽ tìm quy luật trong dãy số.",
          cover: glyph("1 2 1", "blue"),
          build: (q) => [
            numPattern(q(1), "L1", [1, 2], 5, 1, [1, 2, 3]),
            numPattern(q(2), "L2", [3, 3, 5], 5, 1, [5, 3, 4]),
            numPattern(q(3), "L2", [1, 2, 3], 5, 1, [2, 3, 1]),
            numPattern(q(4), "L3", [4, 5], 4, 2, [5, 4, 6]),
            missing(q(5), "L2", 5, 4, 2, [6, 8, 7]),
          ],
        }),
        lesson({
          id: "iq-l12",
          title: "Thử thách tư duy",
          objective: "Con sẽ dùng nhiều cách nghĩ trong một bài.",
          cover: P.star[1],
          build: (q) => [
            orderGroups(q(1), "L2", "fish", "con cá", [4, 1, 3, 2]),
            moreLess(q(2), "L2", "nhiều", "grapes", "chùm nho", [3, 1, 5]),
            pattern(
              q(3),
              "L3",
              "Chọn hai màu còn thiếu.",
              ["purple", "green", "green"],
              4,
              2,
              ["green", "purple", "red"],
            ),
            choose(
              q(4),
              "L1",
              "Hình nào khác các hình còn lại?",
              ["circle", "circle", "star"],
              2,
            ),
            choose(
              q(5),
              "L2",
              "Hình nào có 3 cạnh?",
              ["star", "circle", "triangle"],
              2,
            ),
          ],
        }),
      ],
    },
  ],

  "memory-garden": [
    {
      id: "mg-s3",
      title: "Nhớ nhiều hơn",
      lessons: [
        lesson({
          id: "mg-l9",
          title: "Nhớ số lượng",
          objective: "Con sẽ nhìn nhanh rồi nhớ có bao nhiêu.",
          cover: group("food.apple", 3),
          build: (q) => [
            seenCount(q(1), "L1", "apple", "quả táo", 3, [2, 3, 4]),
            seenCount(q(2), "L2", "ball", "quả bóng", 4, [4, 5, 3]),
            seenCount(q(3), "L2", "fish", "con cá", 5, [6, 4, 5]),
            seenCount(q(4), "L1", "star", "ngôi sao", 2, [2, 1, 3]),
            seen(q(5), "L2", ["banana", "cat"], ["dog", "banana", "grapes"], 4),
          ],
        }),
        lesson({
          id: "mg-l10",
          title: "Nhớ màu sắc",
          objective: "Con sẽ nhớ những màu vừa thấy.",
          cover: P.purple[1],
          build: (q) => [
            seen(q(1), "L1", ["green"], ["red", "green", "blue"]),
            seen(
              q(2),
              "L2",
              ["purple", "yellow"],
              ["purple", "red", "green"],
              4,
            ),
            recall(q(3), "L2", ["blue", "red", "yellow"], [2, 0, 1]),
            memory(
              q(4),
              "L2",
              "Tìm hai màu giống nhau.",
              ["red", "blue", "yellow", "purple"],
              [0, 2, 4, 6, 3, 1, 7, 5],
              4,
            ),
          ],
        }),
        lesson({
          id: "mg-l11",
          title: "Nhớ năm hình",
          objective: "Con sẽ nhớ và xếp lại năm hình.",
          cover: P.square[1],
          build: (q) => [
            recall(
              q(1),
              "L2",
              ["circle", "star", "square", "triangle"],
              [3, 0, 2, 1],
              5,
            ),
            recall(
              q(2),
              "L3",
              ["cat", "dog", "fish", "bird", "chicken"],
              [4, 2, 0, 3, 1],
              6,
            ),
            recall(
              q(3),
              "L3",
              ["apple", "banana", "orange", "grapes", "ball"],
              [1, 3, 4, 0, 2],
              6,
            ),
            seen(
              q(4),
              "L3",
              ["book", "pencil", "ball"],
              ["backpack", "pencil", "bowl"],
              5,
            ),
            seen(
              q(5),
              "L2",
              ["chicken", "orange"],
              ["orange", "cat", "banana"],
              4,
            ),
          ],
        }),
        lesson({
          id: "mg-l12",
          title: "Lật thẻ số",
          objective: "Con sẽ tìm các cặp số giống nhau.",
          cover: glyph("7", "blue"),
          build: (q) => [
            memoryNumbers(q(1), "L1", [1, 2, 3], [0, 2, 4, 1, 5, 3], 3),
            memoryNumbers(
              q(2),
              "L2",
              [4, 5, 6, 7],
              [6, 0, 2, 4, 1, 7, 3, 5],
              4,
            ),
            memoryNumbers(
              q(3),
              "L3",
              [3, 5, 6, 8, 9, 10],
              [0, 2, 4, 6, 8, 10, 1, 3, 11, 5, 7, 9],
              4,
            ),
            memoryLetters(q(4), "L2", ["A", "Ă", "Â"], [2, 0, 4, 1, 5, 3], 3),
          ],
        }),
      ],
    },
  ],

  "english-island": [
    {
      id: "ei-s3",
      title: "Numbers & shapes — Số và hình",
      lessons: [
        lesson({
          id: "ei-l9",
          title: "One, two, three",
          objective: "Con sẽ nghe số đếm tiếng Anh từ 1 đến 3.",
          cover: group("shape.star", 3),
          build: (q) => [
            findCount(q(1), 1, [1, 3, 2]),
            findCount(q(2), 2, [3, 2, 1]),
            findCount(q(3), 3, [2, 1, 3]),
            findCount(q(4), 2, [2, 1, 3]),
            findCount(q(5), 3, [1, 3, 2]),
          ],
        }),
        lesson({
          id: "ei-l10",
          title: "Four, five",
          objective: "Con sẽ nghe số đếm tiếng Anh đến 5.",
          cover: group("shape.star", 5),
          build: (q) => [
            findCount(q(1), 4, [4, 2, 5]),
            findCount(q(2), 5, [3, 5, 4]),
            findCount(q(3), 4, [5, 3, 4]),
            findCount(q(4), 1, [2, 1, 4]),
            findCount(q(5), 5, [5, 4, 2]),
          ],
        }),
        lesson({
          id: "ei-l11",
          title: "Shapes",
          objective: "Con sẽ nghe tên hình bằng tiếng Anh.",
          cover: P.circle[1],
          build: (q) => [
            findEn(
              q(1),
              "the circle",
              "hình tròn",
              ["square", "circle", "star"],
              1,
            ),
            findEn(
              q(2),
              "the square",
              "hình vuông",
              ["square", "triangle", "circle"],
              0,
            ),
            findEn(
              q(3),
              "the triangle",
              "hình tam giác",
              ["star", "circle", "triangle"],
              2,
            ),
            findEn(
              q(4),
              "the star",
              "ngôi sao",
              ["triangle", "star", "square"],
              1,
            ),
            findEn(
              q(5),
              "the circle",
              "hình tròn",
              ["circle", "star", "square"],
              0,
            ),
          ],
        }),
        lesson({
          id: "ei-l12",
          title: "English review",
          objective: "Con sẽ ôn màu, con vật, số và hình bằng tiếng Anh.",
          cover: P.bird[1],
          build: (q) => [
            findEn(q(1), "green", "màu xanh lá", ["blue", "green", "red"], 1),
            findEn(q(2), "the fish", "con cá", ["fish", "bird", "dog"], 0),
            findCount(q(3), 3, [4, 2, 3]),
            findEn(
              q(4),
              "the square",
              "hình vuông",
              ["circle", "triangle", "square"],
              2,
            ),
            findEn(
              q(5),
              "the banana",
              "quả chuối",
              ["banana", "orange", "apple"],
              0,
            ),
          ],
        }),
      ],
    },
  ],
};

/** More mixed challenges appended to Challenge Arena skills. */
export const MORE_LESSONS: Record<string, LessonSource[]> = {
  "ca-s1": [
    lesson({
      id: "ca-l9",
      title: "Thử thách số 9",
      objective: "Con sẽ thêm, bớt, tìm chữ và nghe tiếng Anh.",
      cover: glyph("9", "blue"),
      build: (q) => [
        add(q(1), "L2", "quả táo", "quả", 3, 2, [4, 6, 5]),
        findLetter(q(2), "L2", "Q", ["Q", "O", "G"]),
        findCount(q(3), 4, [3, 4, 5]),
        sub(q(4), "L2", "con chim", "bay đi", "con", 5, 2, [3, 2, 4]),
        initial(
          q(5),
          "L2",
          "M",
          [
            ["chicken", "gà"],
            ["fish", "cá"],
            ["cat", "mèo"],
          ],
          "Mờ… mèo.",
        ),
      ],
    }),
    lesson({
      id: "ca-l10",
      title: "Thử thách số 10",
      objective: "Con sẽ ghi nhớ, tìm quy luật và so sánh.",
      cover: glyph("10", "blue"),
      build: (q) => [
        seenCount(q(1), "L2", "bird", "con chim", 4, [3, 5, 4]),
        numPattern(q(2), "L2", [2, 4], 5, 1, [4, 2, 3]),
        extreme(q(3), "L2", "bé", [8, 6, 9]),
        choose(
          q(4),
          "L2",
          "Hình nào không có góc?",
          ["square", "triangle", "circle"],
          2,
        ),
        memoryNumbers(q(5), "L2", [2, 4, 6], [2, 0, 4, 1, 5, 3], 3),
      ],
    }),
  ],
  "ca-s2": [
    lesson({
      id: "ca-l11",
      title: "Thử thách số 11",
      objective: "Con sẽ nối, đếm và tìm số còn thiếu.",
      cover: P.fish[1],
      build: (q) => [
        matchCount(q(1), "L2", "fish", "con cá", [3, 5, 4], [1, 2, 0]),
        missing(q(2), "L2", 2, 4, 3, [6, 5, 4]),
        matchCase(q(3), "L2", ["G", "K", "S"], [2, 0, 1]),
        count(q(4), "L2", "grapes", "chùm nho", 8, [9, 8, 7]),
        findEn(
          q(5),
          "the triangle",
          "hình tam giác",
          ["triangle", "square", "star"],
          0,
        ),
      ],
    }),
    lesson({
      id: "ca-l12",
      title: "Thử thách số 12",
      objective: "Thử thách tổng hợp lớn nhất.",
      cover: P.star[1],
      build: (q) => [
        add(q(1), "L3", "ngôi sao", "ngôi sao", 4, 4, [7, 8, 9]),
        recall(
          q(2),
          "L3",
          ["triangle", "fish", "apple", "star"],
          [2, 3, 0, 1],
          5,
        ),
        neighbour(q(3), "L2", 6, "trước", [5, 7, 4]),
        findLetter(q(4), "L2", "R", ["P", "R", "B"]),
        pattern(
          q(5),
          "L3",
          "Chọn hai hình còn thiếu.",
          ["circle", "triangle", "triangle"],
          4,
          2,
          ["triangle", "square", "circle"],
        ),
      ],
    }),
  ],
};

export const EXPANSION3_KEYS: Readonly<Record<string, AnswerKey>> = KEYS;
