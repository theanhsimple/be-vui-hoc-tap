import { beforeEach, describe, expect, it } from "vitest";

import {
  DEFAULT_VOICE_PREFS,
  loadVoicePrefs,
  pickVoice,
  saveVoicePrefs,
  VOICE_STYLES,
  voiceQuality,
  voicesFor,
} from "./voice";

describe("pickVoice", () => {
  it("prefers an exact language-tag match", () => {
    const voices = [
      { lang: "vi", name: "Generic" },
      { lang: "vi-VN", name: "Linh" },
    ];
    expect(pickVoice(voices, "vi-VN")?.name).toBe("Linh");
  });

  it("accepts underscores and different casing", () => {
    expect(pickVoice([{ lang: "VI_vn", name: "An" }], "vi-VN")?.name).toBe(
      "An",
    );
  });

  it("falls back to the same base language", () => {
    expect(pickVoice([{ lang: "en-GB", name: "Daniel" }], "en-US")?.name).toBe(
      "Daniel",
    );
  });

  it("prefers natural-sounding voices over older local ones", () => {
    const voices = [
      {
        lang: "vi-VN",
        name: "Microsoft An - Vietnamese (Vietnam)",
        localService: true,
      },
      {
        lang: "vi-VN",
        name: "Microsoft HoaiMy Online (Natural) - Vietnamese (Vietnam)",
        localService: false,
      },
      { lang: "vi-VN", name: "Google Tiếng Việt", localService: false },
    ];
    expect(pickVoice(voices, "vi-VN")?.name).toContain("HoaiMy");
    expect(pickVoice([voices[0]!, voices[2]!], "vi-VN")?.name).toBe(
      "Google Tiếng Việt",
    );
  });

  it("prefers local voices among voices of equal quality", () => {
    const voices = [
      { lang: "vi-VN", name: "Cloud", localService: false },
      { lang: "vi-VN", name: "Local", localService: true },
    ];
    expect(pickVoice(voices, "vi-VN")?.name).toBe("Local");
  });

  it("uses the parent's chosen voice when it speaks the language", () => {
    const voices = [
      { lang: "vi-VN", name: "Linh (Enhanced)" },
      { lang: "vi-VN", name: "Linh" },
      { lang: "en-US", name: "Samantha" },
    ];
    expect(pickVoice(voices, "vi-VN", "Linh")?.name).toBe("Linh");
    // A chosen voice of another language (or a missing one) is ignored.
    expect(pickVoice(voices, "vi-VN", "Samantha")?.name).toBe(
      "Linh (Enhanced)",
    );
    expect(pickVoice(voices, "vi-VN", "Gone")?.name).toBe("Linh (Enhanced)");
  });

  it("returns null when no voice speaks the language", () => {
    expect(
      pickVoice([{ lang: "en-US", name: "Samantha" }], "vi-VN"),
    ).toBeNull();
  });
});

describe("voice quality and lists", () => {
  it("ranks voices by name hints", () => {
    expect(
      voiceQuality({
        lang: "vi-VN",
        name: "Microsoft NamMinh Online (Natural)",
      }),
    ).toBe(3);
    expect(voiceQuality({ lang: "vi-VN", name: "Linh (Enhanced)" })).toBe(2);
    expect(voiceQuality({ lang: "vi-VN", name: "Linh" })).toBe(1);
  });

  it("lists only voices of the language, best first", () => {
    const list = voicesFor(
      [
        { lang: "vi-VN", name: "Linh" },
        { lang: "en-US", name: "Samantha" },
        { lang: "vi_VN", name: "Google Tiếng Việt" },
      ],
      "vi-VN",
    );
    expect(list.map((v) => v.name)).toEqual(["Google Tiếng Việt", "Linh"]);
  });

  it("makes the lively style brighter and quicker than the default", () => {
    expect(VOICE_STYLES.lively.pitch).toBeGreaterThan(
      VOICE_STYLES.normal.pitch,
    );
    expect(VOICE_STYLES.lively.rate).toBeGreaterThan(VOICE_STYLES.normal.rate);
    expect(VOICE_STYLES.gentle.rate).toBeLessThan(VOICE_STYLES.normal.rate);
    expect(DEFAULT_VOICE_PREFS.style).toBe("lively");
  });
});

describe("voice preferences", () => {
  beforeEach(() => localStorage.clear());

  it("round-trips and falls back safely", () => {
    expect(loadVoicePrefs()).toEqual(DEFAULT_VOICE_PREFS);
    saveVoicePrefs({ voiceName: "Linh", style: "gentle" });
    expect(loadVoicePrefs()).toEqual({ voiceName: "Linh", style: "gentle" });
    localStorage.setItem("little.voice", '{"style":"shouty","voiceName":3}');
    expect(loadVoicePrefs()).toEqual(DEFAULT_VOICE_PREFS);
    localStorage.setItem("little.voice", "{bad");
    expect(loadVoicePrefs()).toEqual(DEFAULT_VOICE_PREFS);
  });
});
