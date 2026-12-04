import { glyphFontSize } from "./VisualView";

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
});
