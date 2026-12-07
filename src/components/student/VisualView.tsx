import type { BrandTone } from "@/design-system/tokens";
import type { Visual } from "@/features/learning/types";
import { cn } from "@/lib/cn";

import { LittleIllustration } from "../ui/LittleIllustration";

const GLYPH_FILL: Record<BrandTone, string> = {
  blue: "fill-blue-strong",
  yellow: "fill-yellow-strong",
  coral: "fill-coral-strong",
  mint: "fill-mint-strong",
  lavender: "fill-lavender-strong",
};

/**
 * Glyph font size in the 120×120 viewBox: big for one or two characters,
 * shrunk for longer text ("2 + 1", "6 7 ? 9") so it never gets clipped.
 */
export const glyphFontSize = (text: string) => {
  if (text.length <= 1) return 88;
  if (text.length === 2) return 64;
  // Approximate width in ems: digits/symbols ≈ 0.62, spaces ≈ 0.28.
  const spaces = text.split(" ").length - 1;
  const em = (text.length - spaces) * 0.62 + spaces * 0.28;
  return Math.min(64, Math.floor(112 / em));
};

const groupCols = (n: number) => (n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : 4);

export interface VisualViewProps {
  visual: Visual;
  /** Accessible name. Omit when the parent (e.g. a button) already has one. */
  label?: string;
  className?: string;
  priority?: boolean;
}

/** Renders any content Visual so it scales to its container. */
export function VisualView({
  visual,
  label,
  className,
  priority,
}: VisualViewProps) {
  if (visual.kind === "illustration") {
    return label ? (
      <LittleIllustration
        name={visual.name}
        alt={label}
        className={className}
        priority={priority}
      />
    ) : (
      <LittleIllustration name={visual.name} decorative className={className} />
    );
  }
  if (visual.kind === "glyph") {
    return (
      <svg
        viewBox="0 0 120 120"
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={cn("block h-auto w-full", className)}
      >
        <text
          x="60"
          y="62"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={glyphFontSize(visual.text)}
          fontWeight={800}
          className={GLYPH_FILL[visual.tone ?? "blue"]}
        >
          {visual.text}
        </text>
      </svg>
    );
  }
  const cols = groupCols(visual.count);
  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-count={visual.count}
      className={cn("grid w-full place-items-center gap-[4%]", className)}
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: visual.count }, (_, i) => (
        <LittleIllustration key={i} name={visual.name} decorative />
      ))}
    </div>
  );
}
