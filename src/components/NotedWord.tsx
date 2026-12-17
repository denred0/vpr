import type { WordNote } from "@/lib/russian";
import styles from "./NotedWord.module.css";

/** Слово, как в тетради при разборе: сверху часть речи, снизу одна черта у подлежащего и две у сказуемого. */
export function NotedWord({ word, note, labelled }: { word: string; note: WordNote; labelled: boolean }) {
  return (
    <span className={styles.word}>
      {labelled && <span className={styles.speech}>{note.speech ?? "\u00a0"}</span>}
      <span className={styles.text} data-role={note.role}>{word}</span>
    </span>
  );
}
