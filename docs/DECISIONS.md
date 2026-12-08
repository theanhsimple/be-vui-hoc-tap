# little — Decision Log

> Format: ID · date · status (Proposed / Approved / Superseded) · decision · rationale · consequences.
> All entries are **Proposed** until the product owner approves the Project Foundation.

### D-001 · 2026-11-22 · Proposed — Build little inside the existing `be-vui-hoc-tap` repo
Keep the prototype as reference in `legacy/`; build the new Next.js app at the repo root. *Why:* preserves history and validated content; avoids a second repo. *Consequence:* prototype file moves in Sprint 01; its Firebase sync remains as-is until retired.

### D-002 · 2026-11-22 · Proposed — Stack: Next.js App Router, TypeScript strict, Tailwind v4, Motion, Supabase (Auth/Postgres/Storage), Zod, pnpm
As specified by the product brief. Versions pinned together at install (Sprint 01) after verifying compatibility.

### D-003 · 2026-11-22 · Proposed — Children have no auth accounts
Guardians authenticate; kid mode runs inside the guardian's session with a server-validated selected-child cookie. *Why:* 5–6-year-olds can't manage credentials; keeps consent and accountability with adults; simpler RLS. *Consequence:* a device is "unlocked" by a guardian; parent gate protects exits.

### D-004 · 2026-11-22 · Proposed — Answer keys in a non-exposed `private` schema; grading in `security definer` RPCs
*Why:* clients can never fetch keys, even with a valid session. *Consequence:* all answer submission goes through `submit_attempt`; admin editors write keys through staff-only RPCs.

### D-005 · 2026-11-22 · Proposed — "3D" via pre-rendered assets, no realtime WebGL in v1
*Why:* iPad performance, battery, bundle size, faster art iteration. *Consequence:* no three.js dependency; art pipeline exports WebP/AVIF + short alpha animations.

### D-006 · 2026-11-22 · Proposed — Recorded/generated audio files are the primary voice; browser TTS only as fallback
*Why:* prototype shows Vietnamese TTS voices are often missing. *Consequence:* publishing requires `prompt_audio_id`; VO production is on the critical path for content.

### D-007 · 2026-11-22 · Proposed — v1 scope: age 5–6 only
The prototype covers grades 0–5 math and English. little v1 targets the "Chuẩn bị vào lớp 1" level only; grade-1+ content is not migrated. English vocabulary is a P1 module candidate.

### D-008 · 2026-11-22 · Proposed — Server Actions + RPCs, no custom REST API in v1
*Why:* fewer moving parts, RLS enforced as the signed-in user. Route handlers only for webhooks/signed URLs.

### D-009 · 2026-11-22 · Proposed — Simple weighted-accuracy mastery model in v1
Parameters in one SQL function; revisit BKT/IRT once real attempt data exists.

### D-010 · 2026-11-22 · Proposed — Child data minimisation
Nickname, avatar, birth month/year only; no photos, voice recordings, full DOB, or location. Consent recorded per guardian with versioned text. Legal review of Vietnam PDP compliance required before launch.

### D-011 · 2026-11-22 · Proposed — Typography switch to Nunito Sans
Prototype uses Baloo 2 + Be Vietnam Pro; brief specifies Nunito Sans (must load the `vietnamese` subset). Single family simplifies the system.

### D-012 · 2026-11-22 · Proposed — Retire prototype Firebase sync; no automatic data migration
*Why:* unauthenticated, code-based access model (risk R1). Families re-create profiles under consent in little. *Recommended now (outside this project):* owner reviews the Firebase RTDB security rules.

### D-013 · 2026-11-22 · Proposed — No school-admission claims
Parent-facing copy reports observations only. Any curriculum-alignment statement requires named education-expert review recorded here.

### D-014 · 2026-11-22 · Approved (Sprint 01) — Pinned versions
Next.js 16.4.6, React 19.3.0, TypeScript **5.9.3**, Tailwind 4.3.3 (Turbopack loader, as scaffolded by create-next-app 16.4.6), Motion 14.14.0, Zod 4.6.7, ESLint 9, Vitest 5.1.1, pnpm 10.28. TypeScript 7 (the native port) was not adopted because Next's type checking and editor plugin depend on the JS compiler API; revisit when Next documents support. Resolves risk R6.

### D-015 · 2026-11-22 · Approved (Sprint 01) — Cache Components + Partial Prefetching on
Kept the Next 16.4 scaffold defaults (`cacheComponents: true`, `partialPrefetching: true`). Data fetching is dynamic by default; caching is opted into with `use cache` from Sprint 03.

### D-016 · 2026-11-22 · Approved (Sprint 01, updated Sprint 02) — Parent-gate entry button uses the adult size
The lock button that opens the parent gate is an adult control inside the student experience, sized 48 px (≥ 44 px parent minimum; was 52 px in Sprint 01) and placed in a corner, so children are less likely to tap it. All child-facing targets stay ≥ 64 px.

### D-017 · 2026-11-22 · Approved (Sprint 01, palette superseded by D-020) — Only little's palette exists in Tailwind
`tokens.css` resets Tailwind's default colours (`--color-*: initial`), so components cannot use off-palette colours. Added -400/-600 "top face / edge" pairs for butter, mint, lilac, rose, peach, plus `cream-edge`.

### D-018 · 2026-11-22 · Approved (Sprint 01) — Sound effects are synthesized
Tap/correct/try-again/reward sounds are generated with Web Audio oscillators (no asset files, tiny, instantly available). "Try again" is a soft descending pair, never a buzzer. Can be swapped for recorded SFX later without API changes.

### D-019 · 2026-11-22 · Approved (Sprint 01) — Parent gate design
Instruction written as Vietnamese words (e.g. "năm mươi mốt"), never read aloud; six two-digit options including the reversed-digit distractor; a 1.5 s hold is required for every attempt; a wrong hold regenerates the challenge. Keyboard hold supported for desktop parents.

### D-020 · 2026-11-22 · Approved (Sprint 02) — New brand palette with accessibility adjustments
The Sprint 02 brief's palette (Primary Blue #72A9EC, Sunshine Yellow #FFD16A, Soft Coral #FF927C, Mint #8BD5B0, Lavender #B9A7EA, Warm Cream #FFF8EC) replaces the Sprint 01 palette. Adjustments, all contrast-tested in CI: Text Secondary #748094 → #5F6A7D; added `-strong` variants (≥ 4.5:1 on canvas, surface and own tint) for text/icons/links/focus; `border-strong` #868E9C for control borders; text on fills is always Ink. Details: DESIGN_SYSTEM.md §3.

### D-021 · 2026-11-22 · Approved (Sprint 02) — Token scales replace Sprint 01 values
Type scale Display 36 → Caption 12 (Display/H1/H2 fluid on small screens); radius 12/16/24/32/pill (was 12/20/28/40); shadows xs/sm/md/lg; breakpoints `tablet` 640 / `desktop` 1024 / `wide` 1440 (Tailwind defaults removed). The 3D edge is kept but shortened to 2–4 px.

### D-022 · 2026-11-22 · Approved (Sprint 02) — Component naming and folders
Foundation components use the `Little*` prefix (`LittleButton`, `LittleCard`…); folders `components/{ui,navigation,layout,learning,parent,admin}`; tokens/motion in `src/design-system/`, art in `src/illustrations/`. Sprint 01 components were replaced, not duplicated (Button3D → LittleButton, BigChoice → AnswerOption, ProgressPath → LearningProgress, StarBurst → RewardPanel, KidShell → StudentShell, Mascot → LittleMascot, AudioPromptButton → AudioPlayer).

### D-023 · 2026-11-22 · Approved (Sprint 02) — Lucide for functional icons only
`lucide-react` added. Learning visuals always come from the illustration registry (`LittleIllustration`), never icons or emoji.

### D-024 · 2026-11-22 · Approved (Sprint 02) — Illustration registry with replaceable placeholders
Art is referenced by name (`{category}.{kebab-name}`); placeholder SVGs are marked `data-placeholder` until real files are registered. Real 3D assets replace them without component changes.

### D-025 · 2026-11-22 · Approved (Sprint 02) — No constant motion
Mascot idle is still; ray rotation, idle bob and progress pulsing from Sprint 01 were removed. Only state indicators loop (audio-playing ring, loading spinner).

### D-026 · 2026-11-22 · Approved (Sprint 02) — Tap-first activities; drag deferred
Sequence, pattern, matching and memory activities work by tapping (WCAG 2.5.7). `DragDropContainer` is deferred as an optional enhancement.

### D-027 · 2026-11-22 · Approved (Sprint 02) — Showcase route `/design-system`
Moved from `/dev/design-system`. Still hidden in production unless `ENABLE_DESIGN_SYSTEM=true` at build time.

### D-028 · 2026-11-22 · Recorded (Sprint 02) — Audience statement vs. D-013
The Sprint 02 brief describes children "preparing for Grade 1 and private school entrance assessments". This is recorded as audience context only. D-013 still applies: no admission requirements, readiness claims or school-specific content are designed or implied until requirements are sourced and approved by the product owner and an education reviewer.

### D-029 · 2026-11-22 · Approved (Sprint 03) — Student routes under `/student`
The brief's `/student/*` routes replace the planned `/play` area (never built), so there is one student route tree. ARCHITECTURE updated.

### D-030 · 2026-11-22 · Approved (Sprint 03) — Six question types
`single_choice`, `image_choice`, `matching`, `ordering`, `pattern`, `memory` replace the earlier planned enum (tap_choice, listen_choose, count_tap, drag_match, sort_order, odd_one_out). Mapping: tap_choice/listen_choose/odd_one_out → image_choice or single_choice; count_tap → single_choice with a counting stimulus; drag_match → matching (tap-to-match); sort_order → ordering. Config is a typed union per type.

### D-031 · 2026-11-22 · Approved (Sprint 03) — Progression rules
Within a skill, lessons open in order (difficulty progression). All worlds are open except Challenge Arena (mixed review), which opens after 3 completed lessons. Rules are data/pure functions so they can be tuned.

### D-032 · 2026-11-22 · Approved (Sprint 03) — Effort-based stars and badges
Stars: 1 for finishing, +1 if at least half were right first time, +1 if all were. Best result kept. Badges reward completion and exploration, never scores. No streaks, no leaderboards, no penalties for missed days.

### D-033 · 2026-11-22 · Approved (Sprint 03) — Grading in a Server Action with server-only demo keys
Even in the demo, keys live in an `import "server-only"` module and grading runs on the server, so keys never reach the device. Verified on the production build. In Sprint 04 this becomes the `submit_attempt` RPC.

### D-034 · 2026-11-22 · Approved (Sprint 03) — Device-local demo store
Profiles (demo family) and progress live in `localStorage` (`little.demo.v1`), validated with Zod, clearly labelled demo, never presented as secure or synced. Replaced by Supabase in Sprint 04.

### D-035 · 2026-11-22 · Approved (Sprint 03) — Learning-content colours
`--content-*` tokens (red, blue, yellow, green, orange, purple, brown) exist only for illustrations that teach colours/objects. They are not UI colours.

### D-036 · 2026-11-22 · Approved (Sprint 03) — One-time background motion on Welcome
The brief asked for a subtle animated background; to respect D-025 (no constant motion) clouds drift in once and stop. Disabled under reduced motion.

### D-037 · 2026-11-22 · Recorded (Sprint 03) — 404 status under Partial Prerendering
Unknown world/lesson ids render the student "lost" page with `noindex`, but the HTTP status is 200 because the static shell streams first (Next.js 16 behaviour). Acceptable for a child UI; revisit if SEO/monitoring needs real 404s.

### D-038 · 2026-11-22 · Approved (Sprint 04) — Business rules in Postgres RPCs; thin Server Functions; no service-role key in the app
Grading, attempts, idempotency, progression, stars, rewards and mastery are SECURITY DEFINER RPCs (one transaction per answer). Next.js Server Functions only validate, re-check the user/selected child and call RPCs as the signed-in guardian. No Edge Functions; no Route Handlers except `/auth/callback`. The web runtime has no service-role key.

### D-039 · 2026-11-22 · Approved (Sprint 04) — Parent auth: email + password with confirmation, httpOnly cookie sessions
Supabase Auth via `@supabase/ssr`; cookies are httpOnly because no browser Supabase client exists; `src/proxy.ts` refreshes sessions with `getClaims()`. Password ≥ 8 with letters and digits. Magic links are not offered in Sprint 04 (one sign-in method to support). Children never have credentials.

### D-040 · 2026-11-22 · Approved (Sprint 04) — Reveal after the last try
When a question closes wrong, the response includes the correct answer for that question only (the Sprint 03 learning design: show, then move on). Nothing is revealed before the question is closed.

### D-041 · 2026-11-22 · Approved (Sprint 04) — Scoring and memory validation
Each answer reports `score/maxScore` (pairs, positions or blanks right); it counts as correct only when complete. Memory submits the finished board's pairs, validated against private pairs; `pairKey` stays on the device because the cards' faces reveal it anyway.

### D-042 · 2026-11-22 · Approved (Sprint 04) — Mastery v1
States not_started / learning / practicing / mastered / review. Mastered needs ≥ 80 % first-try accuracy, ≥ 10 first attempts, ≥ 2 sessions, ≥ 4 distinct questions within 60 days; losing it moves a skill to review. Thresholds in `private.mastery_config`. Replaces the earlier EWMA sketch (D-009 still allows a richer model later).

### D-043 · 2026-11-22 · Approved (Sprint 04) — Family rules
One owned family per account; consent recorded on creation (`guardian_consents`, version `2026-11`); up to 6 active children per family; children are archived, not deleted. Guardian invitations: schema ready (`membership_status = invited`), flow not implemented.

### D-044 · 2026-11-22 · Approved (Sprint 04) — Published content is public and cached
Published modules/lessons/questions/rewards are readable with the publishable key (they contain no keys), read with a session-less client and cached (`'use cache'`, minutes). Drafts are staff-only.

### D-045 · 2026-11-22 · Approved (Sprint 04) — "Today" uses Asia/Ho_Chi_Minh
Daily plan, stars-today and greetings use Vietnam time computed on the server (avoids hydration mismatches and server-UTC drift). Revisit with per-family time zones if the product leaves Vietnam.

### D-046 · 2026-11-22 · Approved (Sprint 04) — Demo store removed; demo content becomes the dev seed
The device-local demo (D-034) is retired: no demo mode in the app. The Sprint 03 library is the development seed, generated from the TypeScript source (`supabase/seed.sql`, checked by a test). App code must not import `src/data/demo` (tested).

### D-047 · 2026-11-22 · Approved (Sprint 04) — Tables not created
No `question_options` (options belong to each question's typed public config), no `learning_paths` (path = module → skill → lesson order + unlock rules), `child_module_progress` is a view. Revisit when a feature needs per-option analytics or personalised paths.

### D-048 · 2026-11-22 · Approved (Sprint 04) — Staff roles separate from family roles
`staff_roles` (content_editor, content_reviewer, publisher, admin) vs family roles (owner = parent, guardian). Admin implies all staff permissions; first admin bootstrapped by SQL. Staff cannot read child data.

### D-049 · 2026-11-22 · Approved (Sprint 04) — Selected child in an httpOnly cookie
`little_child` names the active child; it is re-validated under RLS on every request and learning actions pin sessions to it. Changing the cookie to another family's child id has no effect (tested).

### D-050 · 2026-11-27 · Approved (Sprint 05) — Placement activity is an observation, not a test
One published activity (`first-discovery`, 8 existing L1 questions across 5 worlds, no memory boards). One try per item, the same warm message whatever the answer, no stars/rewards/mastery changes. Parents see a band per world (all right → Tự tin, at least half → Đang tiến bộ, else Đang khám phá) and a suggested starting world. Copy states it is not a grade and not related to any school's admission requirements. Item choice is a dev-seed placeholder pending education review (P-4).

### D-051 · 2026-11-27 · Approved (Sprint 05) — Parent report from first attempts; time is estimated
Skill bands map engine states (learning → Đang khám phá, practicing/review → Đang tiến bộ, mastered → Tự tin). Learning time is estimated from activity (gaps between answers, each capped at 3 minutes) and labelled "ước tính"; raw session duration is not shown because a resumed or forgotten session would inflate it.

### D-052 · 2026-11-27 · Approved (Sprint 05) — Second guardian by one-time code, no email
Owners create codes (10 symbols, ~50 bits, 7-day expiry, max 3 open); only a SHA-256 hash is stored. The guardian signs up, consents and enters the code. Any code failure returns the same `invite_invalid`. One family per account. Guardians have member rights (view, manage children); invitations, removal and deletion are owner-only. Chosen over email invitations because no email provider is configured (P-1).

### D-053 · 2026-11-27 · Approved (Sprint 05) — Deletion and export
Export: any active member, JSON download of the whole family (no answer keys, no other member's email). Deletion: owner only, typed confirmation (family name / child nickname); a child must be archived before permanent deletion. Account deletion removes the auth user; an owner's family goes with it. Audit rows keep only ids. Consent withdrawal = deletion until a separate flow exists.

### D-054 · 2026-11-27 · Approved (Sprint 05) — Break reminder is a nudge, stored per tab
Per-child limit (none/10/15/20/30 min, default 20 for new profiles). Time counts per browser tab in `sessionStorage` (resets after 30 idle minutes); never interrupts a question — it waits for the next screen. Continuing requires the parent gate. Not a security control.

### D-055 · 2026-11-27 · Approved (Sprint 05) — Published placement activities are public content
Like lessons (D-044): `assessments`/`assessment_items` with status published are readable by anon, so the activity is cached without a session. Runs and answers stay family-only.

### D-056 · 2026-11-27 · Approved (product owner: "chưa dùng Supabase, tận dụng GitHub") — Device edition for GitHub Pages
Until a hosted backend exists, the product ships as a **static device edition** on GitHub Pages, built from the same codebase (`LITTLE_EDITION=device`, `pageExtensions: device.tsx`, `output: export`). Screens are shared through a `LearningRuntime` context; the device runtime runs a TypeScript port of the PostgreSQL rules (grading, progression, stars, rewards, mastery, placement, report) and stores one validated JSON document in localStorage, with backup/restore files. Consequences, accepted for a family's own device: answer keys ship in the bundle (Sprint 04 rule 1 applies to the server edition only — a test forbids the server edition from importing keys or device code); the parent area is protected by the parent gate, not an account; data is per device. The server edition (Supabase) is unchanged and remains the path for multi-family use.

### D-057 · 2026-11-27 · Approved (product owner: "ít bài học quá, nâng cấp thêm") — Content release 2
Two more lessons per skill (56 lessons, 222 questions; new lessons have 5 questions, 4 for memory boards): Vietnamese letters with diacritics, more initial sounds, counting to 10 with next/previous number, comparisons, 3-step and two-blank patterns, category odd-one-out, longer memory/recall, more English words, daily routines and multi-step instructions, mixed challenges. Built from specs in `src/data/demo/expansion.ts` with answer keys DERIVED from the same spec; content.test.ts re-checks meaning independently (new checks for neighbour numbers, odd-one-out, initial letters, category picks, colour–fruit). Still draft content pending education review (P-4). Existing lesson ids unchanged, so saved progress stays valid.

### D-058 · 2026-11-27 · Approved — Offline support in the device edition
`scripts/build-sw.mjs` writes a versioned service worker that precaches every page, asset and RSC payload (~13 MB, ~1000 files); pages are network-first (fresh when online), static assets cache-first; old caches are removed on activation. Server edition unaffected.

### D-060 · 2026-12-07 · Approved (product owner: "giọng đọc hơi chán, tìm giọng khác") — Livelier voice, parent voice choice
Speech synthesis now prefers the most natural voice the device offers (neural/"Natural"/"Online"/"Premium" > "Enhanced"/Google > others; previously local voices were preferred, which are often the oldest-sounding) and speaks in a "Vui tươi" style by default (pitch 1.3, rate 1.02). Parents can choose the voice and a style (Vui tươi / Nhẹ nhàng / Bình thường) with a preview in Settings; stored per device. Still system TTS: recorded or AI-generated voiceover remains decision P-2 (source, licence, cost).

### D-061 · 2026-12-07 · Approved (product owner: "bài học vẫn còn quá đơn giản, nâng độ khó và đa dạng hơn") — "Nâng cao" skills and the "Chọn tất cả" question type
Every world gets a last, harder skill (`*-adv`, 3 lessons, 4–6 questions, all L3–L4): alphabet order and letters with diacritics, c/ch initial sounds, number bonds within 10, comparison signs, counting in twos, two-step stories, 4-step patterns with several blanks, 6–8 pair memory boards, remember-all, English numbers 6–10 and categories, 4-step routines and instructions, hardest mixed challenges — 77 lessons, 346 questions in total (`src/data/demo/advanced.ts`, keys derived, new semantic tests for every new kind). New question type `multi_select` ("Chọn tất cả …"): correct only when exactly the right options are chosen; partial credit = right − wrong (≥ 0); the answer is shown after the last try; choices stay after a wrong try without revealing which were wrong. Implemented in both editions (device engine; migration `20261207000100_multi_select.sql` adds the enum value and the grading/reveal/key-check branches). Also includes the glyph-size and remembered-group display fixes first made for release 3 (D-059). Draft content pending education review (P-4).

### D-062 · 2026-12-08 · Approved (product owner: "tổng hợp dạng bài xong thì phân loại rồi đưa lại lên app, có cả tiếng Anh lẫn tiếng Việt") — Worksheet-style skills (release 5)
The 36 printed worksheets the parent shared are classified in `docs/WORKSHEET_REFERENCES.md` (images not committed: third-party material in a public repo). The kinds that existing question types can express are now in the app as four "Luyện theo phiếu" skills, each placed just before its world's "Nâng cao" skill (`src/data/demo/worksheets.ts`, own numbers and pictures, keys derived from specs): **So sánh và thứ tự số** (larger/smaller, largest/smallest to 25, > < = with 0 and to 19, before/after/between to 31, even numbers via pairing then digits), **Cộng trừ theo phiếu** (+/− within 10 including 0, two-step to 20, every step ≥ 0), **Quy luật theo phiếu** (AAB, ABB, AABB, ABBA shape and colour patterns with 2–4 blanks, number runs), **Maths in English** (bigger/smaller, biggest/smallest, after/before/between, even, plus/take away — English first, Vietnamese after). 91 lessons, 430 questions. Long glyphs ("14 − 3 − 9 = ?") now get a 2:1 stimulus box so they stay readable. Not done yet (need new art or a new question type): balance scales, four-picture stories, spot the difference, mazes. Draft content pending education review (P-4).

### D-063 · 2026-12-08 · Draft (requested in a session hand-off; product owner sign-off pending) — Scales, spot the difference, picture stories, mazes (release 6)
The four worksheet kinds left by D-062 are in the app (`src/data/demo/puzzles.ts`, `maze.ts`). New visuals: `scale` (one to three balance scales; tilt is derived from hidden weights in the spec) and `board` (the top grid of "tìm điểm khác"); `image_choice` / `multi_select` may fix their grid `columns` so the answer grid mirrors the board. Twelve new `story.*` pictures (flower pot, sandwich, chick hatching). New question type **maze**: a perfect grid maze generated from a fixed seed; the child taps neighbouring cells (walls block, tapping a walked cell goes back); the answer is the walked path and must equal the one path (score 1/0, no reveal). Additive migration `20261208000100_maze.sql` (enum value + grading/key-check branches). Skills: Cái cân thần kỳ, Mê cung (Lâu Đài Tư Duy), Tìm điểm khác nhau (Vườn Trí Nhớ), Kể chuyện theo tranh (Thị Trấn Đến Trường), each placed just before the world's "Nâng cao" skill. 100 lessons, 474 questions. Semantic tests brute-force every weight assignment the drawn scales allow, check boards cell by cell, check story order and that each maze is perfect. Feedback panel text now wraps the action below it on phones instead of squeezing to one word per line. Draft content pending education review (P-4).

## Pending decisions

| ID | Question | Owner |
|----|----------|-------|
| P-1 | Supabase region & hosting provider confirmation; hosted project + SMTP provider for auth emails (blocks remote migration) | Product owner |
| P-2 | Voiceover source (voice actor vs. AI voice with licence) | Product owner |
| P-3 | Mascot cast & art vendor | Product / Design |
| P-4 | Education reviewer for skill taxonomy | Product owner |
| P-5 | Monetisation timing | Product owner |
| P-6 | English parent UI in v1 or P1 | Product owner |
| P-7 | Which of the 7 learning worlds ship in v1 (D-007 limits v1 to age 5–6; English Island was P1) | Product owner + education reviewer |
| P-8 | Naming review for "IQ Castle" — "IQ" can imply IQ testing to parents; working Vietnamese name "Lâu Đài Tư Duy" | Product owner |
| P-9 | Scope and sources for "private school entrance assessment" preparation (see D-028) | Product owner + education reviewer |
