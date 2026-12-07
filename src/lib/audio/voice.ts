export interface VoiceLike {
  lang: string;
  name: string;
  localService?: boolean;
}

const normalise = (lang: string) => lang.replace("_", "-").toLowerCase();

/**
 * How natural a system voice usually sounds, from its name. Browsers expose
 * no quality flag, but the good voices are named consistently:
 *  3 — neural / "Natural" / "Online" (Edge), "Premium" (Apple)
 *  2 — "Enhanced" / "Nâng cao" (Apple), Google network voices (Chrome)
 *  1 — everything else (often older, robotic-sounding voices)
 */
export function voiceQuality(v: VoiceLike): number {
  const n = v.name.toLowerCase();
  if (/natural|neural|online|premium|cao cấp/.test(n)) return 3;
  if (/enhanced|nâng cao|google|wavenet|siri/.test(n)) return 2;
  return 1;
}

/**
 * Picks the speech-synthesis voice for a language tag such as "vi-VN".
 * A voice the parent chose (by name) wins when it speaks the language. Then:
 * exact tag over same base language, higher quality, then local voices
 * (they start faster and work offline). Returns null when none exists —
 * many devices ship without a Vietnamese voice, and callers must handle that.
 */
export function pickVoice<V extends VoiceLike>(
  voices: readonly V[],
  lang: string,
  preferredName?: string | null,
): V | null {
  const wanted = normalise(lang);
  const base = wanted.split("-")[0];
  const langScore = (v: V) => {
    const l = normalise(v.lang);
    return l === wanted ? 2 : l.split("-")[0] === base ? 1 : 0;
  };
  if (preferredName) {
    const chosen = voices.find(
      (v) => v.name === preferredName && langScore(v) > 0,
    );
    if (chosen) return chosen;
  }
  const rank = (v: V) =>
    langScore(v) === 0
      ? -1
      : langScore(v) * 100 + voiceQuality(v) * 10 + (v.localService ? 1 : 0);
  let best: V | null = null;
  let bestRank = -1;
  for (const v of voices) {
    const r = rank(v);
    if (r > bestRank) {
      best = v;
      bestRank = r;
    }
  }
  return best;
}

/** Voices for a language, best first (for the parent's voice picker). */
export function voicesFor<V extends VoiceLike>(
  voices: readonly V[],
  lang: string,
): V[] {
  const base = normalise(lang).split("-")[0];
  return voices
    .filter((v) => normalise(v.lang).split("-")[0] === base)
    .sort(
      (a, b) =>
        voiceQuality(b) - voiceQuality(a) || a.name.localeCompare(b.name),
    );
}

/** How the voice speaks. "lively" is the default: brighter and a bit quicker. */
export type VoiceStyle = "lively" | "gentle" | "normal";

export const VOICE_STYLES: Record<
  VoiceStyle,
  { label: string; description: string; rate: number; pitch: number }
> = {
  lively: {
    label: "Vui tươi",
    description: "Giọng cao, nhịp nhanh hơn một chút.",
    rate: 1.02,
    pitch: 1.3,
  },
  gentle: {
    label: "Nhẹ nhàng",
    description: "Chậm rãi, dễ nghe cho bé mới làm quen.",
    rate: 0.88,
    pitch: 1.12,
  },
  normal: {
    label: "Bình thường",
    description: "Giọng mặc định của thiết bị.",
    rate: 0.95,
    pitch: 1,
  },
};

export interface VoicePrefs {
  /** A system voice name chosen by the parent; null = pick the best. */
  voiceName: string | null;
  style: VoiceStyle;
}

export const DEFAULT_VOICE_PREFS: VoicePrefs = {
  voiceName: null,
  style: "lively",
};

const PREFS_KEY = "little.voice";

/** Per-device voice preference (a convenience; safe when storage is blocked). */
export function loadVoicePrefs(): VoicePrefs {
  try {
    const raw = JSON.parse(
      localStorage.getItem(PREFS_KEY) ?? "null",
    ) as Partial<VoicePrefs> | null;
    return {
      voiceName:
        typeof raw?.voiceName === "string" ? raw.voiceName.slice(0, 200) : null,
      style:
        raw?.style && raw.style in VOICE_STYLES
          ? raw.style
          : DEFAULT_VOICE_PREFS.style,
    };
  } catch {
    return DEFAULT_VOICE_PREFS;
  }
}

export function saveVoicePrefs(p: VoicePrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(p));
  } catch {
    // ignore: the choice then lasts until the page is reloaded
  }
}
