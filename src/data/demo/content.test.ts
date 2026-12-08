import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { demoContentRepository as contentRepository } from "@/data/demo/repository";
import type { AnswerKey } from "@/features/learning/grading/keys";
import type {
  LearningQuestion,
  QuestionOption,
  Visual,
} from "@/features/learning/types";

import { DEMO_ANSWER_KEYS } from "./answer-keys";

const catalog = contentRepository.getCatalog();
const lessons = contentRepository
  .listLessonIds()
  .map((id) => contentRepository.getLesson(id)!);
const questions = lessons.flatMap((l) => l.questions);
const key = (q: LearningQuestion) => DEMO_ANSWER_KEYS[q.id] as AnswerKey;

const visualId = (v: Visual): string =>
  v.kind === "illustration"
    ? v.name
    : v.kind === "glyph"
      ? `glyph:${v.text}`
      : v.kind === "group"
        ? `group:${v.name}:${v.count}`
        : v.kind === "board"
          ? `board:${v.cells.join(",")}`
          : `scale:${JSON.stringify(v.scales)}`;
const optionsOf = (q: LearningQuestion): QuestionOption[] =>
  "options" in q
    ? q.options
    : q.type === "ordering"
      ? q.config.items
      : q.type === "pattern"
        ? q.config.palette
        : [];
const byId = (list: QuestionOption[], id: string) =>
  list.find((o) => o.id === id)!;
const numberOf = (o: QuestionOption) =>
  o.visual.kind === "glyph"
    ? Number(o.visual.text)
    : o.visual.kind === "group"
      ? o.visual.count
      : NaN;
const chosen = (q: LearningQuestion) => {
  const k = key(q);
  return k.type === "choice" ? byId(optionsOf(q), k.optionId) : undefined;
};

describe("demo content library — structure", () => {
  it("has 7 worlds, ≥2 skills and ≥2 lessons each, ≥3 questions per lesson, 474 questions", () => {
    expect(catalog.worlds).toHaveLength(7);
    for (const w of catalog.worlds) {
      expect(w.skills.length, w.id).toBeGreaterThanOrEqual(2);
      expect(
        w.skills.flatMap((s) => s.lessons).length,
        w.id,
      ).toBeGreaterThanOrEqual(2);
    }
    for (const l of lessons)
      expect(l.questions.length, l.id).toBeGreaterThanOrEqual(3);
    expect(questions).toHaveLength(474);
    expect(lessons).toHaveLength(100);
  });

  it("uses all six question types", () => {
    const counts = Object.fromEntries(
      [
        "single_choice",
        "image_choice",
        "matching",
        "ordering",
        "pattern",
        "memory",
      ].map((t) => [t, questions.filter((q) => q.type === t).length]),
    );
    for (const [type, n] of Object.entries(counts))
      expect(n, type).toBeGreaterThanOrEqual(5);
  });

  it("has unique question ids and unique option ids per question", () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    for (const q of questions) {
      const ids =
        q.type === "matching"
          ? [...q.config.left, ...q.config.right].map((o) => o.id)
          : q.type === "memory"
            ? q.config.cards.map((c) => c.id)
            : optionsOf(q).map((o) => o.id);
      expect(new Set(ids).size, q.id).toBe(ids.length);
    }
  });

  it("keeps prompts short", () => {
    for (const q of questions)
      expect(q.prompt.length, q.id).toBeLessThanOrEqual(60);
  });
});

describe("demo content library — answer keys", () => {
  it("every question has exactly one key, and no key is orphaned", () => {
    expect(Object.keys(DEMO_ANSWER_KEYS).sort()).toEqual(
      questions.map((q) => q.id).sort(),
    );
  });

  it.each(questions.map((q) => [q.id, q] as const))(
    "%s: key is consistent with the question",
    (_, q) => {
      const k = key(q);
      switch (q.type) {
        case "single_choice":
        case "image_choice":
          expect(k.type).toBe("choice");
          if (k.type === "choice") {
            expect(q.options.map((o) => o.id)).toContain(k.optionId);
            if (k.hintEliminate) {
              expect(q.options.map((o) => o.id)).toContain(k.hintEliminate);
              expect(k.hintEliminate).not.toBe(k.optionId);
            }
          }
          break;
        case "matching":
          expect(k.type).toBe("matching");
          if (k.type === "matching") {
            expect(k.pairs.map((p) => p[0]).sort()).toEqual(
              q.config.left.map((o) => o.id).sort(),
            );
            expect(k.pairs.map((p) => p[1]).sort()).toEqual(
              q.config.right.map((o) => o.id).sort(),
            );
          }
          break;
        case "ordering":
          expect(k.type).toBe("ordering");
          if (k.type === "ordering") {
            expect([...k.order].sort()).toEqual(
              q.config.items.map((o) => o.id).sort(),
            );
            expect(
              k.order,
              "items must not already be in the right order",
            ).not.toEqual(q.config.items.map((o) => o.id));
          }
          break;
        case "pattern":
          expect(k.type).toBe("pattern");
          if (k.type === "pattern") {
            expect(k.fills).toHaveLength(
              q.config.sequence.filter((c) => c === null).length,
            );
            for (const f of k.fills)
              expect(q.config.palette.map((o) => o.id)).toContain(f);
          }
          break;
        case "memory": {
          expect(k.type).toBe("memory");
          const counts = new Map<string, number>();
          for (const c of q.config.cards)
            counts.set(c.pairKey, (counts.get(c.pairKey) ?? 0) + 1);
          for (const n of counts.values()) expect(n).toBe(2);
          q.config.cards.forEach((c, i) => {
            if (i > 0)
              expect(c.pairKey, "pairs should not sit side by side").not.toBe(
                q.config.cards[i - 1]!.pairKey,
              );
          });
          break;
        }
      }
    },
  );

  it("correct answers are not always in the same position", () => {
    const positions = questions
      .filter((q) => key(q).type === "choice")
      .map((q) =>
        optionsOf(q).findIndex(
          (o) => o.id === (key(q) as { optionId: string }).optionId,
        ),
      );
    for (const p of [0, 1, 2])
      expect(positions.filter((x) => x === p).length).toBeGreaterThanOrEqual(
        10,
      );
  });
});

/** Recomputes answers from the content itself, so a typo in the key file is caught. */
describe("demo content library — semantic answer checks", () => {
  const find = (re: RegExp) => questions.filter((q) => re.test(q.prompt));

  it("counting questions: the answer equals the number of objects shown", () => {
    const qs = find(/^Có bao nhiêu/);
    expect(qs.length).toBeGreaterThanOrEqual(4);
    for (const q of qs) {
      expect(q.stimulus?.kind).toBe("group");
      if (q.stimulus?.kind === "group")
        expect(numberOf(chosen(q)!), q.id).toBe(q.stimulus.count);
      const counts = optionsOf(q).map(numberOf);
      expect(
        counts.filter((n) => n === (q.stimulus as { count: number }).count),
        "exactly one right option",
      ).toHaveLength(1);
    }
  });

  it("'Đâu là chữ X?' picks letter X", () => {
    for (const q of find(/^Đâu là chữ (.)\?$/)) {
      const letter = q.prompt.match(/^Đâu là chữ (.)\?$/)![1];
      expect(chosen(q)?.label, q.id).toBe(`Chữ ${letter}`);
    }
  });

  it("largest/smallest number questions", () => {
    for (const q of find(/^Số nào (lớn|bé) nhất\?$/)) {
      const nums = optionsOf(q).map(numberOf);
      const want = q.prompt.includes("lớn")
        ? Math.max(...nums)
        : Math.min(...nums);
      expect(numberOf(chosen(q)!), q.id).toBe(want);
    }
  });

  it("'Nhóm nào có N …' and 'nhiều/ít hơn' questions", () => {
    for (const q of find(/^Nhóm nào có \d/))
      expect(numberOf(chosen(q)!), q.id).toBe(
        Number(q.prompt.match(/\d+/)![0]),
      );
    for (const q of find(/^Nhóm nào có (nhiều|ít)/)) {
      const nums = optionsOf(q).map(numberOf);
      expect(numberOf(chosen(q)!), q.id).toBe(
        q.prompt.includes("nhiều") ? Math.max(...nums) : Math.min(...nums),
      );
    }
  });

  it("ordering by size/quantity is ascending", () => {
    for (const q of find(/^Xếp (các số từ bé đến lớn|từ ít đến nhiều)/)) {
      const k = key(q) as Extract<AnswerKey, { type: "ordering" }>;
      const values = k.order.map((id) => numberOf(byId(optionsOf(q), id)));
      expect(values, q.id).toEqual([...values].sort((a, b) => a - b));
    }
  });

  it("'remember the order' answers match what was shown", () => {
    for (const q of questions.filter(
      (q) => q.type === "ordering" && q.memorize,
    )) {
      const k = key(q) as Extract<AnswerKey, { type: "ordering" }>;
      expect(
        k.order.map((id) => visualId(byId(optionsOf(q), id).visual)),
        q.id,
      ).toEqual(q.memorize!.visuals.map(visualId));
    }
  });

  it("'what did you see' answers: exactly one option was shown", () => {
    for (const q of questions.filter(
      (q) => q.type === "image_choice" && q.memorize,
    )) {
      const shown = new Set(q.memorize!.visuals.map(visualId));
      const seen = optionsOf(q).filter((o) => shown.has(visualId(o.visual)));
      expect(
        seen.map((o) => o.id),
        q.id,
      ).toEqual([(key(q) as { optionId: string }).optionId]);
    }
  });

  it("'follow the teacher' ordering matches the spoken list", () => {
    for (const q of find(/^Xếp theo lời cô: /)) {
      const spoken = q.prompt
        .replace("Xếp theo lời cô: ", "")
        .replace(/\.$/, "")
        .split(", ");
      const k = key(q) as Extract<AnswerKey, { type: "ordering" }>;
      expect(
        k.order.map((id) => byId(optionsOf(q), id).label.toLowerCase()),
        q.id,
      ).toEqual(spoken);
    }
  });

  it("initial-sound questions are unambiguous", () => {
    const qs = find(/bắt đầu bằng chữ (.)\?$/);
    expect(qs.length).toBeGreaterThanOrEqual(4);
    for (const q of qs) {
      const letter = q.prompt.match(/chữ (.)\?$/)![1]!.toLowerCase();
      const starts = optionsOf(q).filter((o) =>
        o.label.toLowerCase().startsWith(letter),
      );
      // "ch" is a different sound from "c" in Vietnamese.
      const real = starts.filter(
        (o) => !(letter === "c" && o.label.toLowerCase().startsWith("ch")),
      );
      expect(
        real.map((o) => o.id),
        q.id,
      ).toEqual([(key(q) as { optionId: string }).optionId]);
    }
  });

  it("upper/lower-case letter matching pairs the same letter", () => {
    for (const q of questions.filter(
      (q) => q.type === "matching" && q.prompt.includes("chữ thường"),
    )) {
      if (q.type !== "matching") continue;
      const k = key(q) as Extract<AnswerKey, { type: "matching" }>;
      for (const [l, r] of k.pairs) {
        const left = byId(q.config.left, l).visual;
        const right = byId(q.config.right, r).visual;
        expect(
          left.kind === "glyph" &&
            right.kind === "glyph" &&
            left.text.toLowerCase() === right.text,
          q.id,
        ).toBe(true);
      }
    }
  });

  it("group-to-number matching pairs equal quantities", () => {
    const qs = questions.filter(
      (q) => q.type === "matching" && q.prompt.includes("số đúng"),
    );
    expect(qs.length).toBeGreaterThanOrEqual(1);
    for (const q of qs) {
      if (q.type !== "matching") continue;
      const k = key(q) as Extract<AnswerKey, { type: "matching" }>;
      for (const [l, r] of k.pairs)
        expect(numberOf(byId(q.config.left, l)), q.id).toBe(
          numberOf(byId(q.config.right, r)),
        );
    }
  });

  it("pattern blanks continue the repeating unit", () => {
    for (const q of questions.filter((q) => q.type === "pattern")) {
      if (q.type !== "pattern") continue;
      const seq = q.config.sequence.map((o) => (o ? visualId(o.visual) : null));
      const known = seq.filter((v): v is string => v !== null);
      const period = [1, 2, 3, 4].find((p) =>
        known.every((v, i) => i < p || v === known[i - p]),
      )!;
      expect(period, q.id).toBeDefined();
      const expected = seq
        .map((v, i) => v ?? known[i % period]!)
        .filter((_, i) => seq[i] === null);
      const k = key(q) as Extract<AnswerKey, { type: "pattern" }>;
      expect(
        k.fills.map((id) => visualId(byId(q.config.palette, id).visual)),
        q.id,
      ).toEqual(expected);
    }
  });

  it("English 'Find …' questions pick the named picture", () => {
    const words: Record<string, string> = {
      red: "color.red",
      blue: "color.blue",
      yellow: "color.yellow",
      green: "color.green",
      orange: "color.orange",
      purple: "color.purple",
      "the cat": "animal.cat",
      "the dog": "animal.dog",
      "the fish": "animal.fish",
      "the bird": "animal.bird",
      "the book": "object.book",
      "the ball": "object.ball",
      "the apple": "food.apple",
      "the chicken": "animal.chicken",
      "the banana": "food.banana",
      "the pencil": "object.pencil",
    };
    const numbers: Record<string, number> = {
      six: 6,
      seven: 7,
      eight: 8,
      nine: 9,
      ten: 10,
    };
    // "Find all the …!" (multi-select) is checked with the release 4 rules.
    const qs = find(/^Find (?!all the)/);
    expect(qs.length).toBeGreaterThanOrEqual(12);
    for (const q of qs) {
      const word = q.prompt.match(/^Find (.+?)!/)![1]!;
      if (word in numbers) {
        expect(numberOf(chosen(q)!), q.id).toBe(numbers[word]);
        expect(
          optionsOf(q).filter((o) => numberOf(o) === numbers[word]),
          q.id,
        ).toHaveLength(1);
      } else expect(visualId(chosen(q)!.visual), q.id).toBe(words[word]);
    }
  });

  it("'Đâu là <thing>?' picks the option with that name", () => {
    for (const q of find(/^Đâu là (hình|quyển|bút|cặp)/)) {
      const thing = q.prompt.match(/^Đâu là (.+)\?$/)![1]!.toLowerCase();
      expect(chosen(q)?.label.toLowerCase(), q.id).toBe(thing);
    }
  });
});

describe("answer keys: server edition never ships them", () => {
  // The DEVICE edition (static hosting, D-056) grades on the device and so
  // must ship the keys; it lives in src/device and *.device.tsx routes only.
  const walkSrc = (d: string): string[] =>
    readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walkSrc(join(d, e.name)) : [join(d, e.name)],
    );
  const isDeviceFile = (f: string) =>
    /[\\/]src[\\/]device[\\/]/.test(f) || /\.device\.tsx?$/.test(f);

  it("server-edition code never imports the device edition", () => {
    const offenders = walkSrc(join(process.cwd(), "src"))
      .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f))
      .filter((f) => !isDeviceFile(f))
      .filter((f) =>
        /from "@\/device|from "\.\.?\/.*device\//.test(readFileSync(f, "utf8")),
      );
    expect(offenders).toEqual([]);
  });

  it("public content files never import or contain answer keys", () => {
    const dir = join(process.cwd(), "src/data/demo/worlds");
    for (const f of readdirSync(dir)) {
      const src = readFileSync(join(dir, f), "utf8");
      expect(src, f).not.toMatch(/answer-keys|optionId|hintEliminate/);
    }
  });

  it("no client component imports the keys", () => {
    const offenders = walkSrc(join(process.cwd(), "src"))
      .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f))
      .filter((f) => {
        const src = readFileSync(f, "utf8");
        return (
          src.includes("answer-keys") &&
          // Users: the seed generator (tests/CLI) and the device edition.
          !f.endsWith("data/demo/seed-sql.ts") &&
          !isDeviceFile(f) &&
          !f.endsWith("answer-keys.ts")
        );
      });
    expect(offenders).toEqual([]);
  });

  it("server-edition app code never imports demo data (content comes from the database)", () => {
    const offenders = ["src/app", "src/components", "src/features", "src/lib"]
      .flatMap((d) => walkSrc(join(process.cwd(), d)))
      .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f))
      .filter((f) => !isDeviceFile(f))
      .filter((f) =>
        /@\/data\/demo|data\/demo\//.test(readFileSync(f, "utf8")),
      );
    expect(offenders).toEqual([]);
  });
});

describe("release 2 question types — semantic checks", () => {
  const find = (re: RegExp) => questions.filter((q) => re.test(q.prompt));
  const CATEGORY: Record<string, string> = {
    quả: "food.",
    "con vật": "animal.",
    hình: "shape.",
  };
  const isSchoolThing = (v: Visual) =>
    v.kind === "illustration" &&
    /^object\.(book|pencil|backpack)$/.test(v.name);

  it("'số đứng ngay sau/trước số N' picks N±1", () => {
    const qs = find(/^Số nào đứng ngay (sau|trước) số \d+\?$/);
    expect(qs.length).toBeGreaterThanOrEqual(4);
    for (const q of qs) {
      const [, dir, n] = q.prompt.match(/ngay (sau|trước) số (\d+)/)!;
      expect(numberOf(chosen(q)!), q.id).toBe(
        Number(n) + (dir === "sau" ? 1 : -1),
      );
    }
  });

  it("'Cái nào không phải là …' picks the only option outside the category", () => {
    for (const q of find(/^Cái nào không phải là (quả|con vật|hình)\?$/)) {
      const prefix = CATEGORY[q.prompt.match(/là (.+)\?$/)![1]!]!;
      const outside = optionsOf(q).filter(
        (o) => !visualId(o.visual).startsWith(prefix),
      );
      expect(
        outside.map((o) => o.id),
        q.id,
      ).toEqual([(key(q) as { optionId: string }).optionId]);
    }
  });

  it("'Cái nào không phải đồ dùng học tập?' picks the only non-school thing", () => {
    for (const q of find(/^Cái nào không phải đồ dùng học tập\?$/)) {
      const outside = optionsOf(q).filter((o) => !isSchoolThing(o.visual));
      expect(
        outside.map((o) => o.id),
        q.id,
      ).toEqual([(key(q) as { optionId: string }).optionId]);
    }
  });

  it("'Hình nào khác các hình còn lại?' picks the picture that appears once", () => {
    for (const q of find(/^Hình nào khác các hình còn lại\?$/)) {
      const ids = optionsOf(q).map((o) => visualId(o.visual));
      const unique = optionsOf(q).filter(
        (o) => ids.filter((x) => x === visualId(o.visual)).length === 1,
      );
      expect(
        unique.map((o) => o.id),
        q.id,
      ).toEqual([(key(q) as { optionId: string }).optionId]);
    }
  });

  it("'Tiếng “w” bắt đầu bằng chữ nào?' picks the first letter", () => {
    const qs = find(/^Tiếng “.+” bắt đầu bằng chữ nào\?$/);
    expect(qs.length).toBeGreaterThanOrEqual(4);
    for (const q of qs) {
      const word = q.prompt.match(/“(.+)”/)![1]!;
      expect(chosen(q)?.label, q.id).toBe(`Chữ ${word[0]!.toUpperCase()}`);
    }
  });

  it("'Đâu là con vật / quả / đồ dùng học tập?' picks the only member", () => {
    const want: Record<string, (v: Visual) => boolean> = {
      "con vật": (v) => visualId(v).startsWith("animal."),
      quả: (v) => visualId(v).startsWith("food."),
      "đồ dùng học tập": isSchoolThing,
    };
    for (const q of find(/^Đâu là (con vật|quả|đồ dùng học tập)\?$/)) {
      const test = want[q.prompt.match(/^Đâu là (.+)\?$/)![1]!]!;
      const members = optionsOf(q).filter((o) => test(o.visual));
      expect(
        members.map((o) => o.id),
        q.id,
      ).toEqual([(key(q) as { optionId: string }).optionId]);
    }
  });

  it("matching colour ↔ fruit pairs real colours", () => {
    const colourOf: Record<string, string> = {
      "food.apple": "color.red",
      "food.banana": "color.yellow",
      "food.grapes": "color.purple",
      "food.orange": "color.orange",
    };
    for (const q of questions.filter(
      (q) => q.type === "matching" && q.prompt.startsWith("Nối màu với quả"),
    )) {
      if (q.type !== "matching") continue;
      const k = key(q) as Extract<AnswerKey, { type: "matching" }>;
      for (const [l, r] of k.pairs)
        expect(colourOf[visualId(byId(q.config.right, r).visual)], q.id).toBe(
          visualId(byId(q.config.left, l).visual),
        );
    }
  });
});

describe("release 4 (Nâng cao) — semantic checks", () => {
  const find = (re: RegExp) => questions.filter((q) => re.test(q.prompt));
  const glyphText = (q: LearningQuestion) =>
    q.stimulus?.kind === "glyph" ? q.stimulus.text : "";
  const keyIds = (q: LearningQuestion) =>
    [...(key(q) as { optionIds: string[] }).optionIds].sort();
  const ids = (os: QuestionOption[]) => os.map((o) => o.id).sort();
  const multis = questions.filter((q) => q.type === "multi_select");
  const multiOptions = (q: LearningQuestion) =>
    q.type === "multi_select" ? q.options : [];
  const VI = "A Ă Â B C D Đ E Ê G H I K L M N O Ô Ơ P Q R S T U Ư V X Y".split(
    " ",
  );
  const textOf = (o: QuestionOption) =>
    o.visual.kind === "glyph" ? o.visual.text : "";

  it("every 'Chọn tất cả' question has 2+ answers and at least one wrong option", () => {
    expect(multis.length).toBeGreaterThanOrEqual(20);
    for (const q of multis) {
      const k = key(q) as { type: string; optionIds: string[] };
      expect(k.type, q.id).toBe("multi");
      expect(k.optionIds.length, q.id).toBeGreaterThanOrEqual(2);
      expect(k.optionIds.length, q.id).toBeLessThan(multiOptions(q).length);
      expect(new Set(k.optionIds).size, q.id).toBe(k.optionIds.length);
    }
  });

  it("'Chọn tất cả' answers are exactly the options that fit the rule", () => {
    const rules: Array<
      [RegExp, (q: LearningQuestion, o: QuestionOption) => boolean]
    > = [
      [
        /^Chọn tất cả chữ (.)\.$/,
        (q, o) => textOf(o) === q.prompt.match(/chữ (.)\./)![1],
      ],
      [
        /^Chọn tất cả chữ có dấu mũ\.$/,
        (_, o) => ["Â", "Ê", "Ô"].includes(textOf(o)),
      ],
      [/^Chọn tất cả chữ có râu\.$/, (_, o) => ["Ơ", "Ư"].includes(textOf(o))],
      [
        /^Chọn tất cả tiếng bắt đầu bằng chữ (.)\.$/,
        (q, o) => {
          const l = q.prompt.match(/chữ (.)\./)![1]!.toLowerCase();
          const w = o.label.toLowerCase();
          return w.startsWith(l) && !(l === "c" && w.startsWith("ch"));
        },
      ],
      [
        /^Chọn tất cả số lớn hơn (\d+)\.$/,
        (q, o) => numberOf(o) > Number(q.prompt.match(/\d+/)![0]),
      ],
      [
        /^Chọn tất cả số bé hơn (\d+)\.$/,
        (q, o) => numberOf(o) < Number(q.prompt.match(/\d+/)![0]),
      ],
      [
        /^Chọn tất cả nhóm có (\d+) /,
        (q, o) => numberOf(o) === Number(q.prompt.match(/\d+/)![0]),
      ],
      [/^Chọn tất cả số chẵn\.$/, (_, o) => numberOf(o) % 2 === 0],
      [/^Chọn tất cả số lẻ\.$/, (_, o) => numberOf(o) % 2 === 1],
      [
        /^Chọn tất cả con vật\.$/,
        (_, o) => visualId(o.visual).startsWith("animal."),
      ],
      [/^Chọn tất cả quả\.$/, (_, o) => visualId(o.visual).startsWith("food.")],
      [
        /^Chọn tất cả hình tròn\.$/,
        (_, o) => visualId(o.visual) === "shape.circle",
      ],
      [
        /^Chọn tất cả hình có góc\.$/,
        (_, o) => /^shape\.(square|triangle|star)$/.test(visualId(o.visual)),
      ],
      [
        /^Chọn tất cả đồ dùng học tập\.$/,
        (_, o) => /^object\.(book|pencil|backpack)$/.test(visualId(o.visual)),
      ],
      [
        /^Chọn tất cả việc giữ vệ sinh\.$/,
        (_, o) => /^routine\.(soap|toothbrush)$/.test(visualId(o.visual)),
      ],
      [
        /^Chọn tất cả hình con vừa thấy\.$/,
        (q, o) =>
          q.memorize!.visuals.map(visualId).includes(visualId(o.visual)),
      ],
      [
        /^Chọn tất cả ô khác bảng trên\.$/,
        (q, o) => {
          const b = q.stimulus as Extract<Visual, { kind: "board" }>;
          const i = multiOptions(q).indexOf(o);
          return visualId(o.visual) !== b.cells[i];
        },
      ],
      [
        /^Find all the animals!/,
        (_, o) => visualId(o.visual).startsWith("animal."),
      ],
      [
        /^Find all the fruit!/,
        (_, o) => visualId(o.visual).startsWith("food."),
      ],
      [
        /^Find all the shapes!/,
        (_, o) => visualId(o.visual).startsWith("shape."),
      ],
      [
        /^Find all the colours!/,
        (_, o) => visualId(o.visual).startsWith("color."),
      ],
    ];
    for (const q of multis) {
      const rule = rules.find(([re]) => re.test(q.prompt));
      expect(rule, `${q.id}: no semantic rule for “${q.prompt}”`).toBeDefined();
      expect(keyIds(q), q.id).toEqual(
        ids(multiOptions(q).filter((o) => rule![1](q, o))),
      );
    }
  });

  it("number bonds: 'N gồm a và mấy?' picks N − a", () => {
    const qs = find(/^\d+ gồm \d+ và mấy\?$/);
    expect(qs.length).toBeGreaterThanOrEqual(5);
    for (const q of qs) {
      const [n, a] = q.prompt.match(/\d+/g)!.map(Number);
      expect(glyphText(q), q.id).toBe(`${n} = ${a} + ?`);
      expect(numberOf(chosen(q)!), q.id).toBe(n! - a!);
    }
  });

  it("comparison signs match the two numbers", () => {
    const qs = find(/^Chọn dấu đúng\.$/);
    expect(qs.length).toBeGreaterThanOrEqual(4);
    for (const q of qs) {
      const [a, , b] = glyphText(q)
        .split(" ")
        .map((t) => t);
      const want =
        Number(a) > Number(b) ? ">" : Number(a) < Number(b) ? "<" : "=";
      expect(textOf(chosen(q)!), q.id).toBe(want);
    }
  });

  it("'lớn hơn a và bé hơn b' has exactly one fitting option", () => {
    for (const q of find(/^Số nào lớn hơn \d+ và bé hơn \d+\?$/)) {
      const [a, b] = q.prompt.match(/\d+/g)!.map(Number);
      const fits = optionsOf(q).filter(
        (o) => numberOf(o) > a! && numberOf(o) < b!,
      );
      expect(
        fits.map((o) => o.id),
        q.id,
      ).toEqual([(key(q) as { optionId: string }).optionId]);
    }
  });

  it("descending ordering is from largest to smallest", () => {
    for (const q of find(/^Xếp các số từ lớn đến bé\.$/)) {
      const k = key(q) as Extract<AnswerKey, { type: "ordering" }>;
      const values = k.order.map((id) => numberOf(byId(optionsOf(q), id)));
      expect(values, q.id).toEqual([...values].sort((x, y) => y - x));
    }
  });

  it("missing number: the run has one constant step", () => {
    for (const q of find(/^Số nào còn thiếu trong dãy\?$/)) {
      const tokens = glyphText(q).split(" ");
      const gap = tokens.indexOf("?");
      const known = tokens
        .map((t, i) => [i, Number(t)] as const)
        .filter(([i]) => i !== gap);
      const step =
        (known[1]![1] - known[0]![1]) / (known[1]![0] - known[0]![0]);
      const first = known[0]![1] - known[0]![0] * step;
      for (const [i, v] of known) expect(v, q.id).toBe(first + i * step);
      expect(numberOf(chosen(q)!), q.id).toBe(first + gap * step);
    }
  });

  it("two-step stories: the answer evaluates the shown expression and the prompt's numbers", () => {
    const qs = questions.filter((q) =>
      /^\d+ [+−] \d+ [+−] \d+$/.test(glyphText(q)),
    );
    expect(qs.length).toBeGreaterThanOrEqual(3);
    for (const q of qs) {
      const t = glyphText(q).split(" ");
      const value =
        Number(t[0]) +
        (t[1] === "+" ? 1 : -1) * Number(t[2]) +
        (t[3] === "+" ? 1 : -1) * Number(t[4]);
      expect(numberOf(chosen(q)!), q.id).toBe(value);
      expect(q.prompt.match(/\d+/g)!.map(Number), q.id).toEqual([
        Number(t[0]),
        Number(t[2]),
        Number(t[4]),
      ]);
    }
  });

  it("alphabet questions follow the Vietnamese alphabet", () => {
    for (const q of find(/^Xếp các chữ theo thứ tự bảng chữ cái\.$/)) {
      const k = key(q) as Extract<AnswerKey, { type: "ordering" }>;
      const idx = k.order.map((id) =>
        VI.indexOf(textOf(byId(optionsOf(q), id))),
      );
      expect(
        idx.every((v) => v >= 0),
        q.id,
      ).toBe(true);
      expect(idx, q.id).toEqual([...idx].sort((a, b) => a - b));
    }
    for (const q of find(/^Chữ nào đứng ngay (sau|trước) chữ (.)\?$/)) {
      const [, dir, t] = q.prompt.match(/ngay (sau|trước) chữ (.)\?/)!;
      expect(textOf(chosen(q)!), q.id).toBe(
        VI[VI.indexOf(t!) + (dir === "sau" ? 1 : -1)],
      );
    }
  });

  it("shapes are matched to their number of corners", () => {
    const corners: Record<string, number> = {
      "shape.triangle": 3,
      "shape.square": 4,
      "shape.circle": 0,
    };
    for (const q of questions.filter(
      (q) =>
        q.type === "matching" && q.prompt.startsWith("Nối hình với số góc"),
    )) {
      if (q.type !== "matching") continue;
      const k = key(q) as Extract<AnswerKey, { type: "matching" }>;
      for (const [l, r] of k.pairs)
        expect(numberOf(byId(q.config.right, r)), q.id).toBe(
          corners[visualId(byId(q.config.left, l).visual)],
        );
    }
  });

  it("every world ends with its 'Nâng cao' skill of 3 harder lessons", () => {
    for (const w of catalog.worlds) {
      const last = w.skills.at(-1)!;
      expect(last.id, w.id).toMatch(/-adv$/);
      expect(last.lessons, w.id).toHaveLength(3);
      for (const l of last.lessons) {
        const full = lessons.find((x) => x.id === l.id)!;
        expect(full.questions.length, l.id).toBeGreaterThanOrEqual(4);
        expect(
          full.questions.filter(
            (q) => q.difficulty === "L3" || q.difficulty === "L4",
          ).length,
          l.id,
        ).toBe(full.questions.length);
      }
    }
  });
});

describe("release 5 (Luyện theo phiếu) — semantic checks", () => {
  const find = (re: RegExp) => questions.filter((q) => re.test(q.prompt));
  const glyphText = (q: LearningQuestion) =>
    q.stimulus?.kind === "glyph" ? q.stimulus.text : "";
  const value = (q: LearningQuestion) => numberOf(chosen(q)!);
  const EN = "zero one two three four five six seven eight nine ten".split(" ");
  const onlyOne = (q: LearningQuestion, fits: (n: number) => boolean) =>
    expect(
      optionsOf(q)
        .filter((o) => fits(numberOf(o)))
        .map((o) => o.id),
      q.id,
    ).toEqual([(key(q) as { optionId: string }).optionId]);

  it("'lớn/bé hơn' (also in English) picks the larger/smaller of two", () => {
    const qs = find(/Số nào (lớn|bé) hơn\?$/);
    expect(qs.length).toBeGreaterThanOrEqual(8);
    for (const q of qs) {
      const ns = optionsOf(q).map(numberOf);
      expect(ns, q.id).toHaveLength(2);
      const big = /lớn hơn/.test(q.prompt);
      if (/^Which/.test(q.prompt))
        expect(q.prompt, q.id).toMatch(big ? /bigger/ : /smaller/);
      expect(value(q), q.id).toBe(big ? Math.max(...ns) : Math.min(...ns));
    }
  });

  it("English 'biggest/smallest' agrees with the Vietnamese half", () => {
    for (const q of find(/^Which is the (biggest|smallest)\?/)) {
      const ns = optionsOf(q).map(numberOf);
      const big = q.prompt.includes("biggest");
      expect(q.prompt, q.id).toContain(big ? "lớn nhất" : "bé nhất");
      expect(value(q), q.id).toBe(big ? Math.max(...ns) : Math.min(...ns));
    }
  });

  it("'ở giữa' / 'between' picks the number between the two shown", () => {
    const qs = find(/(ở giữa|between)/);
    expect(qs.length).toBeGreaterThanOrEqual(4);
    for (const q of qs) {
      const [a, , b] = glyphText(q).split(" ").map(Number);
      expect(b! - a!, q.id).toBe(2);
      const vi = q.prompt.match(/ở giữa (\d+) và (\d+)/);
      if (vi) expect([+vi[1]!, +vi[2]!], q.id).toEqual([a, b]);
      const en = q.prompt.match(/between (\w+) and (\w+)\?/);
      if (en)
        expect([EN.indexOf(en[1]!), EN.indexOf(en[2]!)], q.id).toEqual([a, b]);
      onlyOne(q, (n) => n === a! + 1);
    }
  });

  it("English 'What comes after/before N' picks N±1 and says N in both languages", () => {
    const qs = find(/^What comes (after|before) (\w+)\?/);
    expect(qs.length).toBeGreaterThanOrEqual(4);
    for (const q of qs) {
      const [, dir, word] = q.prompt.match(
        /^What comes (after|before) (\w+)\?/,
      )!;
      const n = EN.indexOf(word!);
      expect(q.prompt, q.id).toContain(
        `${dir === "after" ? "sau" : "trước"} ${n}?`,
      );
      expect(glyphText(q), q.id).toBe(String(n));
      onlyOne(q, (v) => v === n + (dir === "after" ? 1 : -1));
    }
  });

  it("even-number questions have exactly one even option, and it is the answer", () => {
    const qs = find(/(Số nào là số chẵn|Which number is even)\?/);
    expect(qs.length).toBeGreaterThanOrEqual(4);
    for (const q of qs) onlyOne(q, (n) => n % 2 === 0);
    for (const q of find(/^Nhóm nào xếp thành từng đôi vừa hết\?$/))
      onlyOne(q, (n) => n % 2 === 0);
  });

  it("'expr = ?' sums: the answer is the value and no step goes below 0", () => {
    const qs = questions.filter((q) => / = \?$/.test(glyphText(q)));
    expect(qs.length).toBeGreaterThanOrEqual(20);
    for (const q of qs) {
      const t = glyphText(q)
        .replace(/ = \?$/, "")
        .split(" ");
      let v = Number(t[0]);
      for (let i = 1; i < t.length; i += 2) {
        v += (t[i] === "+" ? 1 : -1) * Number(t[i + 1]);
        expect(v, q.id).toBeGreaterThanOrEqual(0);
      }
      onlyOne(q, (n) => n === v);
      const en = q.prompt.match(/^What is (\w+) (plus|take away) (\w+)\?/);
      if (en)
        expect(
          [
            EN.indexOf(en[1]!),
            en[2] === "plus" ? "+" : "−",
            EN.indexOf(en[3]!),
          ],
          q.id,
        ).toEqual([Number(t[0]), t[1], Number(t[2])]);
    }
  });

  it("worksheet and puzzle skills sit just before each world's 'Nâng cao' skill", () => {
    const ws = [
      "nk-ss",
      "nk-pt",
      "iq-ql",
      "iq-cn",
      "iq-mc",
      "mg-dk",
      "ei-mt",
      "st-tt",
    ];
    for (const w of catalog.worlds) {
      const ids = w.skills.map((s) => s.id);
      const mine = ids.filter((id) => ws.includes(id));
      if (mine.length === 0) continue;
      expect(ids.slice(-1 - mine.length, -1), w.id).toEqual(mine);
    }
    expect(
      catalog.worlds
        .flatMap((w) => w.skills.map((s) => s.id))
        .filter((id) => ws.includes(id)),
    ).toEqual(ws);
  });
});

describe("release 6 (cân, điểm khác, tranh truyện, mê cung) — semantic checks", () => {
  const find = (re: RegExp) => questions.filter((q) => re.test(q.prompt));
  const choiceKeyOf = (q: LearningQuestion) =>
    byId(optionsOf(q), (key(q) as { optionId: string }).optionId);
  const scalesOf = (q: LearningQuestion) =>
    (q.stimulus as Extract<Visual, { kind: "scale" }>).scales;

  /** Every weight assignment (1..6 per picture) the drawn scales allow. */
  function worlds(q: LearningQuestion): Array<Record<string, number>> {
    const sc = scalesOf(q);
    const names = [
      ...new Set([
        ...sc.flatMap((s) => [...s.left, ...(s.right ?? [])]),
        ...optionsOf(q).map((o) =>
          o.visual.kind === "illustration" || o.visual.kind === "group"
            ? o.visual.name
            : "",
        ),
      ]),
    ].filter(Boolean);
    const out: Array<Record<string, number>> = [];
    const w: Record<string, number> = {};
    const sum = (pan: string[]) => pan.reduce((t, n) => t + w[n]!, 0);
    const go = (i: number) => {
      if (i === names.length) {
        const ok = sc.every((s) => {
          if (s.right === null) return true;
          const d = sum(s.left) - sum(s.right);
          return s.tilt === "level"
            ? d === 0
            : s.tilt === "left"
              ? d > 0
              : d < 0;
        });
        if (ok) out.push({ ...w });
        return;
      }
      for (let v = 1; v <= 6; v++) {
        w[names[i]!] = v;
        go(i + 1);
      }
    };
    go(0);
    expect(out.length, `${q.id}: no weights fit the scales`).toBeGreaterThan(0);
    return out;
  }
  const weightOf = (o: QuestionOption, w: Record<string, number>) =>
    o.visual.kind === "group"
      ? o.visual.count * w[o.visual.name]!
      : o.visual.kind === "illustration"
        ? w[o.visual.name]!
        : NaN;

  it("'bên nào nặng / nhẹ hơn' and 'nặng nhất' hold for every weight the scales allow", () => {
    const side = find(/^Bên nào (nặng|nhẹ) hơn\?$/);
    const most = find(/^Cái nào nặng nhất\?$/);
    expect(side.length).toBeGreaterThanOrEqual(6);
    expect(most.length).toBeGreaterThanOrEqual(2);
    for (const q of [...side, ...most]) {
      const heavy = !/nhẹ/.test(q.prompt);
      const k = choiceKeyOf(q);
      for (const w of worlds(q))
        for (const o of optionsOf(q)) {
          if (o === k) continue;
          const d = weightOf(k, w) - weightOf(o, w);
          expect(heavy ? d > 0 : d < 0, `${q.id} ${JSON.stringify(w)}`).toBe(
            true,
          );
        }
    }
  });

  it("'đĩa trống cần mấy' — only the key balances, whatever the weights", () => {
    const qs = find(/^Đĩa trống cần mấy /);
    expect(qs.length).toBeGreaterThanOrEqual(6);
    for (const q of qs) {
      const last = scalesOf(q).at(-1)!;
      expect(last.right, q.id).toBeNull();
      const k = choiceKeyOf(q);
      for (const w of worlds(q)) {
        const need = last.left.reduce((t, n) => t + w[n]!, 0);
        for (const o of optionsOf(q))
          expect(weightOf(o, w) === need, `${q.id} ${o.id}`).toBe(o === k);
      }
    }
  });

  it("spot the difference: the key is the one cell unlike the top board", () => {
    const qs = find(/^Ô nào khác bảng trên\?$/);
    expect(qs.length).toBeGreaterThanOrEqual(4);
    for (const q of qs) {
      const b = q.stimulus as Extract<Visual, { kind: "board" }>;
      const os = optionsOf(q);
      expect(os.length, q.id).toBe(b.cells.length);
      expect(q.type === "image_choice" && q.columns, q.id).toBe(b.columns);
      const diff = os.filter((o, i) => visualId(o.visual) !== b.cells[i]);
      expect(diff, q.id).toEqual([choiceKeyOf(q)]);
    }
  });

  it("picture stories follow the true order (pot → seed → sprout → flower …)", () => {
    const STORIES = [
      ["story.pot", "story.seed", "story.sprout", "story.flower"],
      [
        "story.bread",
        "story.bread-jam",
        "story.bread-filled",
        "story.sandwich",
      ],
      ["story.egg", "story.egg-crack", "story.egg-hatch", "story.chick"],
    ];
    const storyOf = (q: LearningQuestion) => {
      const names = optionsOf(q).map((o) => visualId(o.visual));
      const s = STORIES.find((st) => names.every((n) => st.includes(n)));
      expect(s, q.id).toBeDefined();
      return s!;
    };
    const orders = find(/^Xếp tranh theo đúng thứ tự\.$/);
    expect(orders.length).toBeGreaterThanOrEqual(3);
    for (const q of orders) {
      const items = optionsOf(q);
      const k = key(q) as { order: string[] };
      expect(
        k.order.map((id) => visualId(byId(items, id).visual)),
        q.id,
      ).toEqual(storyOf(q));
    }
    const picks = find(
      /^(Tranh nào xảy ra (đầu tiên|cuối cùng)\?|Sau “.+” là tranh nào\?)$/,
    );
    expect(picks.length).toBeGreaterThanOrEqual(4);
    for (const q of picks) {
      const st = storyOf(q);
      const got = st.indexOf(visualId(choiceKeyOf(q).visual));
      if (/đầu tiên/.test(q.prompt)) expect(got, q.id).toBe(0);
      else if (/cuối cùng/.test(q.prompt)) expect(got, q.id).toBe(3);
      else {
        const caption = q.prompt.match(/“(.+)”/)![1]!;
        const prev = questions
          .flatMap(optionsOf)
          .find(
            (o) =>
              o.label.toLowerCase() === caption &&
              visualId(o.visual).startsWith("story."),
          );
        expect(prev, `${q.id}: caption “${caption}”`).toBeDefined();
        expect(st.indexOf(visualId(prev!.visual)) + 1, q.id).toBe(got);
      }
    }
  });

  it("mazes are perfect (one way between any two cells) and the key walks it", () => {
    const qs = questions.filter((q) => q.type === "maze");
    expect(qs.length).toBeGreaterThanOrEqual(8);
    const STEP = [
      [-1, 0, 1, 4],
      [0, 1, 2, 8],
      [1, 0, 4, 1],
      [0, -1, 8, 2],
    ] as const;
    for (const q of qs) {
      if (q.type !== "maze") continue;
      const { rows, cols, open, start, goal } = q.config;
      expect(open.length, q.id).toBe(rows);
      let edges = 0;
      const nb = (r: number, c: number) =>
        STEP.filter(([, , out]) => open[r]![c]! & out).map(
          ([dr, dc]) => [r + dr, c + dc] as const,
        );
      for (let r = 0; r < rows; r++) {
        expect(open[r]!.length, q.id).toBe(cols);
        for (let c = 0; c < cols; c++)
          for (const [dr, dc, out, back] of STEP) {
            if (!(open[r]![c]! & out)) continue;
            const nr = r + dr;
            const nc = c + dc;
            expect(nr >= 0 && nr < rows && nc >= 0 && nc < cols, q.id).toBe(
              true,
            );
            expect(open[nr]![nc]! & back, `${q.id} ${r}-${c}`).toBe(back);
            edges++;
          }
      }
      expect(edges / 2, q.id).toBe(rows * cols - 1);
      const seen = new Set(["0-0"]);
      const todo: Array<readonly [number, number]> = [[0, 0]];
      while (todo.length) {
        const [r, c] = todo.pop()!;
        for (const [nr, nc] of nb(r, c))
          if (!seen.has(`${nr}-${nc}`)) {
            seen.add(`${nr}-${nc}`);
            todo.push([nr, nc]);
          }
      }
      expect(seen.size, `${q.id}: connected`).toBe(rows * cols);
      const path = (key(q) as { path: string[] }).path;
      expect(path[0], q.id).toBe(`${start[0]}-${start[1]}`);
      expect(path.at(-1), q.id).toBe(`${goal[0]}-${goal[1]}`);
      expect(new Set(path).size, q.id).toBe(path.length);
      for (let i = 1; i < path.length; i++) {
        const [r, c] = path[i - 1]!.split("-").map(Number);
        expect(
          nb(r!, c!).some(([nr, nc]) => `${nr}-${nc}` === path[i]),
          `${q.id} step ${i}`,
        ).toBe(true);
      }
      expect(path.length, `${q.id}: not trivial`).toBeGreaterThan(rows);
    }
  });
});
