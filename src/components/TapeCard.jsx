import { useEffect, useId, useRef, useState } from "react";
import { monsterForms } from "../data/monsterForms";
import { expToNextGrade } from "../data/expCurves";
import { FormImage } from "./MonsterSelect";
import IssueBadge from "./IssueBadge";

// Game shows at most 5 stars
const MAX_STARS = 5;
// Star tile is 29x30, shown 5cqw tall
const STAR_WIDTH = (5 * 29) / 30;

const typeKey = (path) => path?.split("/").pop().replace(".tres", "");

// Share of the way to the next grade
const expProgress = (form, grade, expPoints) =>
  Math.min(1, Math.max(0, (expPoints ?? 0) / expToNextGrade(form, grade)));

const CASSETTE_BODY = "#57628e";
const BOOTLEG_BODY = "#e9423f";
const CASSETTE_INK = "#111";
const CASSETTE_CREAM = "#f3ecd6";
const CASSETTE_SCREW = "#9dacc3";

// Measured from an in-game screenshot (600x380)
function CassetteArt({ bootleg }) {
  const shell = bootleg ? BOOTLEG_BODY : CASSETTE_BODY;
  // Clip the stripes to the rounded window
  const windowClip = `window-${useId().replace(/:/g, "")}`;
  const screws = [[16, 16], [584, 16], [16, 364], [584, 364]];
  const reels = [179, 422];

  return (
    <svg viewBox="0 0 600 380" className="absolute inset-0 w-full h-full" aria-hidden="true">
      {/* Body */}
      <rect x="4" y="4" width="592" height="372" rx="24" fill={shell} stroke={CASSETTE_INK} strokeWidth="8" />
      {/* Label Window */}
      <clipPath id={windowClip}>
        <rect x="24" y="24" width="552" height="257" rx="14" />
      </clipPath>
      <rect x="24" y="24" width="552" height="257" rx="14" fill="#ab75e8" />
      <path d="M24 38a14 14 0 0 1 14-14H562a14 14 0 0 1 14 14V106H24Z" fill="#3fbb9f" />
      {/* Stripes */}
      <g clipPath={`url(#${windowClip})`}>
        <rect x="24" y="237" width="552" height="20.5" fill="#3fbb9f" />
        <rect x="24" y="268.5" width="552" height="12.5" fill="#3fbb9f" />
      </g>
      <rect x="24" y="24" width="552" height="257" rx="14" fill="none" stroke={CASSETTE_INK} strokeWidth="5" />
      <line x1="24" y1="106" x2="576" y2="106" stroke={CASSETTE_INK} strokeWidth="5" />
      {/* Tape Window */}
      <rect x="122" y="121" width="356" height="112" rx="56" fill={CASSETTE_BODY} stroke={CASSETTE_INK} strokeWidth="6" />
      {reels.map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="178" r="37.5" fill={CASSETTE_CREAM} stroke={CASSETTE_INK} strokeWidth="6" />
          <circle cx={cx} cy="178" r="26" fill="none" stroke={CASSETTE_INK} strokeWidth="10" strokeDasharray="8 12.4" />
        </g>
      ))}
      <rect x="239" y="131" width="124" height="92" rx="4" fill={CASSETTE_INK} />
      <path d="M315 136.5H357V217H315Q325 176.75 315 136.5Z" fill={CASSETTE_CREAM} />
      {/* Footer */}
      <polygon points="116,297 484,297 502,376 98,376" fill={shell} stroke={CASSETTE_INK} strokeWidth="4" />
      <circle cx="155" cy="355" r="9" fill={CASSETTE_INK} />
      <circle cx="445" cy="355" r="9" fill={CASSETTE_INK} />
      <rect x="203" y="339" width="27" height="12" fill={CASSETTE_INK} />
      <rect x="370" y="339" width="27" height="12" fill={CASSETTE_INK} />
      <circle cx="300" cy="329.5" r="7.5" fill={CASSETTE_SCREW} stroke={CASSETTE_INK} strokeWidth="4" />
      <line x1="294.5" y1="332.5" x2="305.5" y2="326.5" stroke={CASSETTE_INK} strokeWidth="2.5" />
      {/* Screws */}
      {screws.map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="7.5" fill={CASSETTE_SCREW} stroke={CASSETTE_INK} strokeWidth="4" />
          <line x1={cx - 5.5} y1={cy} x2={cx + 5.5} y2={cy} stroke={CASSETTE_INK} strokeWidth="2.5" />
        </g>
      ))}
    </svg>
  );
}

function TypeBadge({ path }) {
  const key = typeKey(path);
  if (!key) return null;
  return (
    <img
      src={`/icons/types/${key}.png`}
      alt={key}
      title={key}
      className="h-full aspect-square border-2 border-white"
      onError={(e) => { e.currentTarget.style.display = "none"; }}
    />
  );
}

// Sticker art, falls back to the portrait
function CornerArt({ form, cardWidth }) {
  const [missing, setMissing] = useState(false);
  const name = monsterForms[form];

  useEffect(() => setMissing(false), [form]);

  if (!missing && name) {
    return (
      <img
        src={`/icons/stickers/${name}.png`}
        alt=""
        onError={() => setMissing(true)}
        style={{ height: "40cqw", maxWidth: "34cqw", objectFit: "contain", objectPosition: "left bottom" }}
      />
    );
  }
  return <FormImage path={form} box={Math.round(cardWidth * 0.36)} />;
}

export default function TapeCard({ form, grade, favorite, expPoints, nickname, bootleg, onToggleFavorite, types = [], issues = [] }) {
  const name = nickname || monsterForms[form] || "Empty tape";
  const stars = Math.min(MAX_STARS, Math.max(0, grade ?? 0));

  // Track card width to size the corner art
  const cardRef = useRef(null);
  const [cardWidth, setCardWidth] = useState(400);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setCardWidth(entry.contentRect.width));
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={cardRef} className="relative aspect-[600/380] w-full [container-type:inline-size] select-none">
      <CassetteArt bootleg={bootleg} />

      {/* Title Bar */}
      <div className="absolute left-[5%] right-[5%] top-[7.5%] h-[16%] flex items-center gap-[3%]">
        <div className="h-[78%]">
          <TypeBadge path={types[0]} />
        </div>
        <span className="flex-1 min-w-0 truncate font-game font-bold text-white text-[7cqw] leading-[1.2]">
          {name}
        </span>
        <span className="flex items-center gap-[0.7cqw]">
          {form && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite?.();
              }}
              aria-pressed={!!favorite}
              aria-label="Favorite"
              title={favorite ? "Unfavorite" : "Favorite"}
              className="cursor-pointer"
            >
              <img
                src="/icons/ui/favorite.png"
                alt=""
                className={`h-[5.3cqw] w-auto transition-opacity ${favorite ? "" : "opacity-30 grayscale hover:opacity-60"}`}
              />
            </button>
          )}
          {stars > 0 && (
            <span
              role="img"
              aria-label={`${stars} stars`}
              className="block h-[5cqw]"
              style={{
                width: `${stars * STAR_WIDTH}cqw`,
                backgroundImage: "url(/icons/ui/grade.png)",
                backgroundSize: "auto 100%",
                backgroundRepeat: "repeat-x",
              }}
            />
          )}
        </span>
      </div>

      {/* Exp Strip */}
      {form && (
        <div
          role="progressbar"
          aria-label="Experience"
          className="absolute left-[4.4%] right-[4.4%] top-[24%] h-[3.5%] bg-[#332876]"
        >
          <div className="h-full bg-[#6078EB]" style={{ width: `${expProgress(form, grade, expPoints) * 100}%` }} />
        </div>
      )}

      {/* Issue Badge */}
      <IssueBadge issues={issues} className="absolute -top-2 -right-2 z-20" />

      {/* Corner Art */}
      {form && (
        <div
          className="absolute left-[-2%] bottom-[-5%] flex items-end justify-center pointer-events-none"
          style={{ filter: "drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff)" }}
        >
          <CornerArt form={form} cardWidth={cardWidth} />
        </div>
      )}
    </div>
  );
}
