import type { Morpheme } from "@/data/variants";
import styles from "./MorphemeWord.module.css";

const names: Record<Morpheme, string> = { prefix: "приставка", root: "корень", suffix: "суффикс", ending: "окончание" };
/** Знаки из школьной тетради. Окончание обводим рамкой. */
const signs: Record<Exclude<Morpheme, "ending">, string> = {
  prefix: "M2 4H98V18",
  root: "M2 18Q50 -12 98 18",
  suffix: "M6 18L50 3L94 18",
};

/** Слово по частям или пустая схема, если parts не заданы. */
export function MorphemeWord({ parts, scheme }: { parts?: string[]; scheme: Morpheme[] }) {
  const description = scheme.map((morpheme, index) => names[morpheme] + (parts ? ` ${parts[index]}` : "")).join(", ");
  return (
    <div className={styles.word} role="img" aria-label={description} data-empty={parts ? undefined : ""}>
      {scheme.map((morpheme, index) => (
        <span key={index} data-morpheme={morpheme}>
          {morpheme !== "ending" && (
            <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d={signs[morpheme]} /></svg>
          )}
          {parts?.[index]}
        </span>
      ))}
    </div>
  );
}
