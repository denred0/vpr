import { mirrorPattern, type PatternTask } from "@/data/variants";
import styles from "./PatternBoard.module.css";

type Props = {
  task: PatternTask;
  /** Закрашенная учеником половина: ряды из «#» и «.» через «/». */
  value: string;
  /** Показать, где ошибка. Закрашивать после этого нельзя. */
  revealed: boolean;
  onChange?: (value: string) => void;
};

/** Узор по клеткам: одна половина готова, вторую ученик закрашивает нажатием. */
export function PatternBoard({ task, value, revealed, onChange }: Props) {
  const correct = mirrorPattern(task).split("/");
  const painted = value ? value.split("/") : task.half.map((row) => ".".repeat(row.length));

  function toggle(row: number, column: number) {
    const next = painted.map((line, y) =>
      y === row ? [...line].map((cell, x) => (x === column ? (cell === "#" ? "." : "#") : cell)).join("") : line,
    );
    onChange?.(next.join("/"));
  }

  const columns = { gridTemplateColumns: `repeat(${task.half[0].length}, 1fr)` };
  const across = task.half[0].length * (task.axis === "vertical" ? 2 : 1);
  return (
    <div className={styles.board} data-axis={task.axis} style={{ "--across": across } as React.CSSProperties}>
      <div className={styles.half} style={columns} role="img" aria-label={`Готовая половина узора по рядам: ${describe(task.half)}`}>
        {task.half.flatMap((line, y) => [...line].map((cell, x) => <span key={`${y}-${x}`} data-painted={cell === "#"} />))}
      </div>
      <div className={styles.half} style={columns} role="group" aria-label="Твоя половина узора">
        {painted.flatMap((line, y) =>
          [...line].map((cell, x) => {
            const isPainted = cell === "#";
            const shouldBe = correct[y][x] === "#";
            const state = !revealed || isPainted === shouldBe ? undefined : isPainted ? "extra" : "missed";
            return (
              <button
                key={`${y}-${x}`}
                type="button"
                disabled={revealed}
                data-painted={isPainted}
                data-state={state}
                aria-pressed={isPainted}
                aria-label={`Ряд ${y + 1}, клетка ${x + 1}${state === "extra" ? ", лишняя" : state === "missed" ? ", пропущена" : ""}`}
                onClick={() => toggle(y, x)}
              >
                {state === "extra" && "×"}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}

function describe(rows: string[]): string {
  return rows
    .map((row, y) => {
      const cells = [...row].flatMap((cell, x) => (cell === "#" ? [x + 1] : []));
      return `ряд ${y + 1}: ${cells.length ? cells.join(", ") : "пусто"}`;
    })
    .join("; ");
}
