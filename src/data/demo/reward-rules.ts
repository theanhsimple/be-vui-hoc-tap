/**
 * Server-evaluated reward rules (rewards.rule in the database; evaluated on
 * the device in the device edition). Keyed by reward id.
 */
export type RewardRule =
  | { kind: "lessons_completed"; count: number }
  | { kind: "modules_explored"; count: number }
  | { kind: "module_lessons_completed"; module: string; count: number };

export const REWARD_RULES: Record<string, RewardRule> = {
  "explorer-star": { kind: "lessons_completed", count: 1 },
  "curious-mind": { kind: "modules_explored", count: 3 },
  "little-reader": {
    kind: "module_lessons_completed",
    module: "alphabet-forest",
    count: 2,
  },
  "number-finder": {
    kind: "module_lessons_completed",
    module: "number-kingdom",
    count: 2,
  },
  "memory-master": {
    kind: "module_lessons_completed",
    module: "memory-garden",
    count: 2,
  },
  "little-thinker": {
    kind: "module_lessons_completed",
    module: "iq-castle",
    count: 2,
  },
  "english-friend": {
    kind: "module_lessons_completed",
    module: "english-island",
    count: 2,
  },
  "hard-worker": { kind: "lessons_completed", count: 10 },
  "world-traveler": { kind: "modules_explored", count: 7 },
  "super-learner": { kind: "lessons_completed", count: 30 },
  "brave-challenger": {
    kind: "module_lessons_completed",
    module: "challenge-arena",
    count: 1,
  },
};
