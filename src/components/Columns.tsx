import styles from "./Columns.module.css";

export type Column = {
  key: string;
  date: Date;
  value: number;
  /** Подпись над столбиком. */
  cap: string;
  tone?: "exam";
  /** Всё о столбике одной строкой, для чтения вслух. */
  summary: string;
  /** Содержимое всплывающей подсказки. */
  tip: React.ReactNode;
};

type Props = {
  label: string;
  columns: Column[];
  /** Значение, которому соответствует вся высота. */
  max: number;
  /** Пороги и нормы: пунктир с подписью справа. */
  lines?: { value: number; label: string }[];
};

const monthFormat = new Intl.DateTimeFormat("ru-RU", { month: "short" });
export const monthOf = (date: Date) => monthFormat.format(date).replace(".", "").slice(0, 3);

/** У краёв графика подсказка прижимается к столбику боком, чтобы не вылезти за экран. Справа запас больше: там подписи линий. */
function sideOf(index: number, count: number): "left" | "right" | undefined {
  const place = (index + 0.5) / count;
  if (place < 0.42) return "left";
  if (place > 0.8) return "right";
}

/** Столбчатая диаграмма по датам. Подсказка появляется от мыши, касания и клавиши Tab. */
export function Columns({ label, columns, max, lines = [] }: Props) {
  return (
    <div className={styles.plot} data-lined={lines.length > 0}>
      <ol aria-label={label}>
        {columns.map(({ key, date, value, cap, tone, summary, tip }, index) => {
          const newMonth = index === 0 || monthOf(columns[index - 1].date) !== monthOf(date);
          return (
            <li key={key}>
              <div className={styles.column} role="img" aria-label={summary} tabIndex={0}>
                <div className={styles.space}>
                  <div className={styles.bar} data-tone={tone} style={{ height: `${(value / max) * 100}%`, "--order": index } as React.CSSProperties}>
                    <span className={styles.cap}>{cap}</span>
                    <div className={styles.tip} data-side={sideOf(index, columns.length)}>{tip}</div>
                  </div>
                </div>
                <p className={styles.date}>{date.getDate()}<br />{newMonth && monthOf(date)}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className={styles.lines} aria-hidden="true">
        {lines.map((line) => (
          <span key={line.label} style={{ bottom: `${(line.value / max) * 100}%` }}>
            <span>{line.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
