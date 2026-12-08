import { glyphFontSize, isWideGlyph } from "./VisualView";

describe("glyphFontSize", () => {
  it("keeps short glyphs big and fits longer text in the 120-unit box", () => {
    expect(glyphFontSize("A")).toBe(88);
    expect(glyphFontSize("10")).toBe(64);
    for (const t of ["2 + 1", "4 − 1", "6 7 ? 9", "1 2 3 ? 5"]) {
      const size = glyphFontSize(t);
      const spaces = t.split(" ").length - 1;
      const width = ((t.length - spaces) * 0.62 + spaces * 0.28) * size;
      expect(width, t).toBeLessThanOrEqual(112);
      expect(size, t).toBeGreaterThanOrEqual(26);
    }
  });

  it("gives long sums a wide box with bigger, still unclipped text", () => {
    for (const t of ["14 − 3 − 9 = ?", "3 + 5 = ?", "29 ? 31"]) {
      expect(isWideGlyph({ kind: "glyph", text: t }), t).toBe(true);
      const size = glyphFontSize(t, 240);
      const spaces = t.split(" ").length - 1;
      const width = ((t.length - spaces) * 0.62 + spaces * 0.28) * size;
      expect(width, t).toBeLessThanOrEqual(232);
      expect(size, t).toBeGreaterThan(glyphFontSize(t));
      expect(size, t).toBeGreaterThanOrEqual(30);
    }
    for (const t of ["A", "10", "3 ? 5"])
      expect(isWideGlyph({ kind: "glyph", text: t }), t).toBe(false);
  });
});
