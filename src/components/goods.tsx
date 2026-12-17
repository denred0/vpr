import type { ReactNode } from "react";
import type { Picture } from "@/data/variants";

const outlineProps = { stroke: "var(--ink)", strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Пакетик семян: рисунок овоща в середине. */
function seeds(vegetable: ReactNode) {
  return (
    <g {...outlineProps}>
      <path d="M20 8h40v50H20z" fill="#fff" />
      <path d="M20 8h40v9H20z" fill="#6fae5f" />
      {vegetable}
    </g>
  );
}

export const drawings: Record<Picture, ReactNode> = {
  notebook: (
    <g {...outlineProps}>
      <rect x="22" y="6" width="38" height="52" rx="3" fill="#6fae5f" />
      <rect x="30" y="16" width="22" height="13" fill="#fff" />
    </g>
  ),
  pen: (
    <g {...outlineProps} transform="rotate(-35 40 32)">
      <path d="M10 32 22 26v12z" fill="#fff" />
      <rect x="22" y="26" width="44" height="12" rx="3" fill="#5b8fd0" />
      <path d="M50 26v-4h16" fill="none" />
    </g>
  ),
  ruler: (
    <g {...outlineProps}>
      <rect x="6" y="22" width="68" height="20" rx="2" fill="#f0c36a" />
      <path d="M14 22v8M22 22v5M30 22v8M38 22v5M46 22v8M54 22v5M62 22v8" fill="none" />
    </g>
  ),
  album: (
    <g {...outlineProps}>
      <rect x="10" y="10" width="60" height="44" rx="3" fill="#fff" />
      <path d="M18 46 34 26l12 14 6-7 10 13z" fill="#6fae5f" />
      <circle cx="54" cy="22" r="5" fill="#f0c36a" />
      <path d="M20 6v8M32 6v8M44 6v8M56 6v8" fill="none" />
    </g>
  ),
  paints: (
    <g {...outlineProps}>
      <rect x="8" y="12" width="64" height="40" rx="5" fill="#fff" />
      <circle cx="22" cy="24" r="6" fill="#d9634f" />
      <circle cx="40" cy="24" r="6" fill="#f0c36a" />
      <circle cx="58" cy="24" r="6" fill="#6fae5f" />
      <circle cx="22" cy="41" r="6" fill="#5b8fd0" />
      <circle cx="40" cy="41" r="6" fill="#8a6bb0" />
      <circle cx="58" cy="41" r="6" fill="#465870" />
    </g>
  ),
  carrotSeeds: seeds(
    <>
      <path d="M40 30q-5-7-8-6M40 30q0-8 0-9M40 30q5-7 8-6" fill="none" stroke="#3f7d35" />
      <path d="M33 31h14l-7 22z" fill="#ee8a3a" />
    </>,
  ),
  cucumberSeeds: seeds(
    <>
      <rect x="34" y="22" width="12" height="32" rx="6" fill="#6fae5f" transform="rotate(25 40 38)" />
      <path d="M43 31l-1 2M39 38l-1 2M36 45l-1 2" fill="none" />
    </>,
  ),
  tomatoSeeds: seeds(
    <>
      <circle cx="40" cy="40" r="12" fill="#d9634f" />
      <path d="M33 28l7 4 7-4M40 32v-7" fill="none" stroke="#3f7d35" />
    </>,
  ),
  pumpkinSeeds: seeds(
    <>
      <ellipse cx="40" cy="41" rx="15" ry="11" fill="#ee8a3a" />
      <ellipse cx="40" cy="41" rx="6" ry="11" fill="none" />
      <path d="M40 30v-6" fill="none" stroke="#3f7d35" />
    </>,
  ),
  sunflowerSeeds: seeds(
    <>
      <path d="M40 46v10" fill="none" stroke="#3f7d35" />
      {[0, 45, 90, 135].map((angle) => (
        <ellipse key={angle} cx="40" cy="36" rx="13" ry="4.5" fill="#f0c36a" strokeWidth="1.5" transform={`rotate(${angle} 40 36)`} />
      ))}
      <circle cx="40" cy="36" r="5.5" fill="#7a5230" />
    </>,
  ),
  ball: (
    <g {...outlineProps}>
      <circle cx="40" cy="32" r="24" fill="#ee8a3a" />
      <path d="M16 32h48M40 8v48M23 15q12 17 0 34M57 15q-12 17 0 34" fill="none" />
    </g>
  ),
  rope: (
    <g {...outlineProps}>
      <path d="M22 26C10 70 70 70 58 26" fill="none" stroke="#5b8fd0" strokeWidth="4" />
      <rect x="18" y="6" width="9" height="22" rx="4" fill="#d9634f" />
      <rect x="53" y="6" width="9" height="22" rx="4" fill="#d9634f" />
    </g>
  ),
  racket: (
    <g {...outlineProps} transform="rotate(40 40 32)">
      <rect x="37" y="36" width="6" height="26" rx="2" fill="#b98a4a" />
      <ellipse cx="40" cy="20" rx="14" ry="18" fill="#fff" />
      <path d="M33 5v30M40 2v36M47 5v30M28 12h24M26 20h28M28 28h24" fill="none" strokeWidth="1" />
    </g>
  ),
  hoop: (
    <g fill="none" strokeLinecap="round">
      <circle cx="40" cy="32" r="24" stroke="var(--ink)" strokeWidth="9" />
      <circle cx="40" cy="32" r="24" stroke="#8a6bb0" strokeWidth="5" />
    </g>
  ),
  skittles: (
    <g {...outlineProps}>
      {[18, 36, 54].map((x, index) => (
        <path
          key={x}
          d={`M${x - 4} 12a4 4 0 0 1 8 0q0 6 3 14 3 12-2 24h-10q-5-12-2-24 3-8 3-14z`}
          fill={["#d9634f", "#f0c36a", "#6fae5f"][index]}
        />
      ))}
      <circle cx="69" cy="50" r="7" fill="#5b8fd0" />
    </g>
  ),
};
