import type { Figure } from "@/data/variants";
import { drawings } from "./goods";
import { MirrorFigure } from "./MirrorFigure";
import { DisputeFigure, LibraryFigure } from "./ReadingFigures";
import { PhotoFigure, PhotosFigure, SignsFigure, WeatherFigure } from "./WorldFigures";
import styles from "./FigureView.module.css";

export function FigureView({ figure }: { figure: Figure }) {
  switch (figure.kind) {
    case "grid":
      return <GridFigure outline={figure.outline} />;
    case "prices":
      return (
        <ul className={styles.prices}>
          {figure.items.map(({ picture, name, price }) => (
            <li key={picture}>
              <svg viewBox="0 0 80 64" aria-hidden="true">{drawings[picture]}</svg>
              <span>{name}</span>
              <strong>{price} руб.</strong>
            </li>
          ))}
        </ul>
      );
    case "mirror":
      return <MirrorFigure scene={figure.scene} word={figure.word} />;
    case "bars":
      return <BarsFigure figure={figure} />;
    case "weather":
      return <WeatherFigure figure={figure} />;
    case "signs":
      return <SignsFigure figure={figure} />;
    case "photo":
      return <PhotoFigure figure={figure} />;
    case "photos":
      return <PhotosFigure figure={figure} />;
    case "dispute":
      return <DisputeFigure figure={figure} />;
    case "library":
      return <LibraryFigure figure={figure} />;
    case "table":
      return (
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>{figure.head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr>
            </thead>
            <tbody>
              {figure.rows.map(([name, ...cells]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  {cells.map((cell, index) => <td key={index}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

function BarsFigure({ figure: { axis, step, items } }: { figure: Extract<Figure, { kind: "bars" }> }) {
  const [left, top, width, height] = [38, 28, 312, 190];
  // Верхняя линия всегда подписана, поэтому делений чётное число.
  const lines = Math.ceil(Math.max(...items.map(({ value }) => value)) / (2 * step)) * 2;
  const slot = width / items.length;
  const heightOf = (value: number) => (value / (lines * step)) * height;
  const bottom = top + height;
  return (
    <svg
      className={`${styles.svg} ${styles.bars}`}
      viewBox="0 0 356 246"
      role="img"
      aria-label={`Столбчатая диаграмма. ${axis}: ${items.map(({ name, value }) => `${name} ${value}`).join(", ")}`}
    >
      {Array.from({ length: lines + 1 }, (_, line) => {
        const y = bottom - heightOf(line * step);
        return (
          <g key={line}>
            <path d={`M${left} ${y}h${width}`} stroke={line % 2 ? "#cfdeed" : "#9db9d6"} />
            {line % 2 === 0 && <text x={left - 7} y={y + 5} textAnchor="end">{line * step}</text>}
          </g>
        );
      })}
      {items.map(({ name, value }, index) => (
        <g key={name}>
          <rect
            x={left + slot * (index + 0.22)}
            y={bottom - heightOf(value)}
            width={slot * 0.56}
            height={heightOf(value)}
            fill="var(--mustard)"
            stroke="var(--ink)"
            strokeWidth="2"
          />
          <text x={left + slot * (index + 0.5)} y={bottom + 20} textAnchor="middle">{name}</text>
        </g>
      ))}
      <path d={`M${left} ${top - 8}V${bottom}H${left + width}`} fill="none" stroke="var(--ink)" strokeWidth="2" />
      <text x={left - 30} y="13">{axis}</text>
    </svg>
  );
}

function GridFigure({ outline }: { outline: [number, number][] }) {
  const cell = 30;
  const columns = Math.max(...outline.map(([x]) => x)) + 1;
  const rows = Math.max(...outline.map(([, y]) => y)) + 1;
  const points = outline.map(([x, y]) => `${x * cell},${y * cell}`).join(" ");
  const sides = outline.map(([x, y], index) => {
    const [nextX, nextY] = outline[(index + 1) % outline.length];
    return Math.abs(nextX - x) + Math.abs(nextY - y);
  });
  const lines = (count: number) => Array.from({ length: count + 1 }, (_, index) => index * cell);
  return (
    <svg
      className={styles.svg}
      viewBox={`-1 -1 ${columns * cell + 2} ${rows * cell + 2}`}
      role="img"
      aria-label={`Фигура на клетчатой бумаге. Стороны по порядку обхода, в клетках: ${sides.join(", ")}`}
    >
      <polygon points={points} fill="var(--mustard)" fillOpacity="0.5" />
      <g stroke="#9db9d6">
        {lines(columns).map((x) => <line key={x} x1={x} x2={x} y1="0" y2={rows * cell} />)}
        {lines(rows).map((y) => <line key={y} y1={y} y2={y} x1="0" x2={columns * cell} />)}
      </g>
      <polygon points={points} fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}
