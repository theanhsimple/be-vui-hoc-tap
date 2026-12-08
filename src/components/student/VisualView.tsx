import type { BrandTone } from "@/design-system/tokens";
import type { ScaleSpec, Visual } from "@/features/learning/types";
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
const glyphEm = (text: string) => {
  // Approximate width in ems: digits/symbols ≈ 0.62, spaces ≈ 0.28.
  const spaces = text.split(" ").length - 1;
  return (text.length - spaces) * 0.62 + spaces * 0.28;
};

/** Box width (viewBox units) for a glyph drawn `wide`: 120 or 240. */
const glyphBox = (text: string, wide?: boolean) =>
  wide && isWideText(text) ? 240 : 120;
const isWideText = (text: string) => text.length > 2 && glyphEm(text) > 3;

/**
 * True for long glyphs ("14 − 3 − 9 = ?") that read better in a 2:1 box.
 * Callers that can give the visual a wider slot pass `wide` to VisualView.
 */
export const isWideGlyph = (v: Visual) =>
  (v.kind === "glyph" && isWideText(v.text)) ||
  v.kind === "scale" ||
  v.kind === "board";

export const glyphFontSize = (text: string, box = 120) => {
  if (text.length <= 1) return 88;
  if (text.length === 2) return 64;
  return Math.min(64, Math.floor((box - 8) / glyphEm(text)));
};

const groupCols = (n: number) => (n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : 4);

export interface VisualViewProps {
  visual: Visual;
  /** Accessible name. Omit when the parent (e.g. a button) already has one. */
  label?: string;
  className?: string;
  priority?: boolean;
  /** Let a long glyph use a 2:1 box (the caller gives it a wide slot). */
  wide?: boolean;
}

/** Renders any content Visual so it scales to its container. */
export function VisualView({
  visual,
  label,
  className,
  priority,
  wide,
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
    const box = glyphBox(visual.text, wide);
    return (
      <svg
        viewBox={`0 0 ${box} 120`}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={cn("block h-auto w-full", className)}
      >
        <text
          x={box / 2}
          y="62"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={glyphFontSize(visual.text, box)}
          fontWeight={800}
          className={GLYPH_FILL[visual.tone ?? "blue"]}
        >
          {visual.text}
        </text>
      </svg>
    );
  }
  if (visual.kind === "scale")
    return (
      <div
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={cn("flex w-full flex-col gap-2", className)}
      >
        {visual.scales.map((sc, i) => (
          <Scale key={i} scale={sc} />
        ))}
      </div>
    );
  if (visual.kind === "board")
    return (
      <div
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        data-board
        className={cn("grid w-full gap-[3%]", className)}
        style={{
          gridTemplateColumns: `repeat(${visual.columns}, minmax(0, 1fr))`,
        }}
      >
        {visual.cells.map((name, i) => (
          <span key={i} className="rounded-lg bg-surface-muted p-[8%]">
            <LittleIllustration name={name} decorative />
          </span>
        ))}
      </div>
    );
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

// ── Balance scale ───────────────────────────────────────────────────────
// Geometry in a 200×120 box: pivot (100, 30), pans hang 40 below the beam
// ends at x = 45 and 155; a tilt drops the heavier end by 10.

const PAN_X = [45, 155] as const;
const DROP = 10;

function Scale({ scale }: { scale: ScaleSpec }) {
  const dy = scale.tilt === "left" ? DROP : scale.tilt === "right" ? -DROP : 0;
  const endY = [30 + dy, 30 - dy];
  const dishY = endY.map((y) => y + 40);
  return (
    <div
      className="relative w-full"
      style={{ aspectRatio: "200 / 120" }}
      data-scale={scale.tilt}
    >
      <svg viewBox="0 0 200 120" className="absolute inset-0 h-full w-full">
        <path
          d="M100 30L84 112h32z"
          className="fill-ink-muted"
          opacity="0.35"
        />
        <rect
          x="74"
          y="110"
          width="52"
          height="6"
          rx="3"
          className="fill-ink-muted"
        />
        <line
          x1={PAN_X[0]}
          y1={endY[0]}
          x2={PAN_X[1]}
          y2={endY[1]}
          strokeWidth="5"
          strokeLinecap="round"
          className="stroke-yellow-strong"
        />
        <circle cx="100" cy="30" r="5" className="fill-yellow-strong" />
        {PAN_X.map((x, i) => (
          <g key={x} className="stroke-ink-muted" strokeWidth="1.5" fill="none">
            <path
              d={`M${x} ${endY[i]}L${x - 32} ${dishY[i]}M${x} ${endY[i]}L${x + 32} ${dishY[i]}`}
            />
            <path
              d={`M${x - 36} ${dishY[i]}h72q-6 8-36 8t-36-8z`}
              className="fill-yellow-strong stroke-none"
            />
          </g>
        ))}
      </svg>
      {[scale.left, scale.right].map((items, i) => (
        <div
          key={i}
          className="absolute flex flex-wrap-reverse items-end justify-center"
          style={{
            left: `${((PAN_X[i]! - 34) / 200) * 100}%`,
            width: `${(68 / 200) * 100}%`,
            bottom: `${((120 - dishY[i]!) / 120) * 100}%`,
          }}
        >
          {items === null ? (
            <span className="pb-1 text-[clamp(18px,5vw,32px)] leading-none font-extrabold text-coral-strong">
              ?
            </span>
          ) : (
            items.map((name, k) => (
              <span
                key={k}
                className={items.length > 2 ? "w-[33%]" : "w-[45%]"}
              >
                <LittleIllustration name={name} decorative />
              </span>
            ))
          )}
        </div>
      ))}
    </div>
  );
}
