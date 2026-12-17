import type { ReactNode } from "react";
import type { MirrorScene } from "@/data/variants";
import styles from "./FigureView.module.css";

type Scene = {
  label: string;
  background: ReactNode;
  /** Где надпись и как отражена: в зеркале слева направо, в воде сверху вниз. */
  x: number;
  y: number;
  flip: "sideways" | "upsideDown";
  size: number;
  spacing?: number;
};

const ink = { stroke: "var(--ink)", strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const mirrorGlass = (
  <>
    <rect x="4" y="4" width="292" height="252" rx="16" fill="#eaf2fa" stroke="var(--ink)" strokeWidth="5" />
    <path d="M26 70 70 26M26 100l28-28M246 234l28-28" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
  </>
);

const scenes: Record<MirrorScene, Scene> = {
  shirt: {
    label: "Футболка в зеркале, надпись на ней отражена",
    background: (
      <>
        {mirrorGlass}
        <path
          d="M112 48 60 68 34 124l34 16 12-20v112h140V120l12 20 34-16-26-56-52-20c-8 22-68 22-76 0z"
          fill="var(--mustard)"
          {...ink}
        />
      </>
    ),
    x: 150,
    y: 158,
    flip: "sideways",
    size: 29,
  },
  door: {
    label: "Стеклянная дверь изнутри, надпись на ней видна наоборот",
    background: (
      <>
        <rect x="2" y="2" width="296" height="256" fill="#f6ead2" />
        <rect x="52" y="10" width="196" height="246" fill="#b98a4a" {...ink} />
        <rect x="70" y="28" width="160" height="200" fill="#eaf2fa" {...ink} />
        <path d="M84 66 110 40M196 216l22-22" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
        <rect x="56" y="132" width="10" height="34" rx="5" fill="#f0c36a" {...ink} />
      </>
    ),
    x: 150,
    y: 124,
    flip: "sideways",
    size: 29,
  },
  plate: {
    label: "Машина в зеркале заднего вида, её номер отражён",
    background: (
      <>
        <rect x="4" y="34" width="292" height="192" rx="46" fill="#eaf2fa" stroke="var(--ink)" strokeWidth="7" />
        <path d="M92 104l18-40h80l18 40z" fill="#fff" {...ink} />
        <path d="M52 124q4-20 26-20h144q22 0 26 20v58H52z" fill="#d9634f" {...ink} />
        <circle cx="74" cy="126" r="11" fill="#f0c36a" {...ink} />
        <circle cx="226" cy="126" r="11" fill="#f0c36a" {...ink} />
        <path d="M60 182h34v18H60zM206 182h34v18h-34z" fill="var(--ink)" />
        <rect x="84" y="144" width="132" height="32" rx="4" fill="#fff" {...ink} />
      </>
    ),
    x: 150,
    y: 169,
    flip: "sideways",
    size: 25,
    spacing: 2,
  },
  water: {
    label: "Отражение вывески в воде, надпись перевёрнута вверх ногами",
    background: (
      <>
        <rect x="2" y="2" width="296" height="256" fill="#bfdcf2" />
        <path d="M2 2h296v34H2z" fill="#6fae5f" />
        <path d="M2 36h296" {...ink} />
        <path d="M84 36h10v60H84zM206 36h10v60h-10z" fill="#b98a4a" {...ink} />
        <rect x="56" y="92" width="188" height="66" rx="4" fill="#fff" {...ink} />
        <path d="M20 70h30M250 120h34M24 190h60M130 206h70M226 184h44M60 232h60M180 236h70" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
    x: 150,
    y: 113,
    flip: "upsideDown",
    size: 36,
  },
  book: {
    label: "Книга в зеркале, название на обложке отражено",
    background: (
      <>
        {mirrorGlass}
        <path d="M78 34h134q10 0 10 10v172q0 10-10 10H78z" fill="#5b8fd0" {...ink} />
        <path d="M204 34v192" {...ink} />
        <rect x="90" y="62" width="104" height="44" rx="3" fill="#fff" {...ink} />
        <path d="M142 128l9 19 21 3-15 14 4 21-19-10-19 10 4-21-15-14 21-3z" fill="#f0c36a" {...ink} />
      </>
    ),
    x: 142,
    y: 92,
    flip: "sideways",
    size: 22,
  },
};

export function MirrorFigure({ scene, word }: { scene: MirrorScene; word: string }) {
  const { label, background, x, y, flip, size, spacing } = scenes[scene];
  return (
    <svg className={styles.svg} viewBox="0 0 300 260" role="img" aria-label={label}>
      {background}
      <text
        transform={`translate(${x} ${y}) scale(${flip === "sideways" ? "-1 1" : "1 -1"})`}
        textAnchor="middle"
        fontSize={size}
        fontWeight="700"
        letterSpacing={spacing}
        fill="var(--ink)"
        aria-hidden="true"
      >
        {word}
      </text>
    </svg>
  );
}
