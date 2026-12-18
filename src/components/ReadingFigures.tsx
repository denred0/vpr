import type { Figure } from "@/data/variants";
import { matchLetters } from "@/lib/world";
import styles from "./ReadingFigures.module.css";

/** Два ученика спорят: у каждого своё облачко со словами. */
export function DisputeFigure({ figure: { people } }: { figure: Extract<Figure, { kind: "dispute" }> }) {
  return (
    <ul className={styles.dispute}>
      {people.map(({ name, says }) => (
        <li key={name}>
          <p>{says}</p>
          <b>{name}</b>
        </li>
      ))}
    </ul>
  );
}

/** Цвета обложек по порядку книг. */
const covers = ["#2a62a8", "#3b7f31", "#b93f2a", "#d08f1c", "#465870"];

/** Полки библиотеки под буквами и книги под номерами. Обложки нарисованы стилями. */
export function LibraryFigure({ figure: { shelves, books } }: { figure: Extract<Figure, { kind: "library" }> }) {
  return (
    <div className={styles.library}>
      <ul className={styles.shelves} aria-label="Разделы библиотеки">
        {shelves.map((shelf, index) => (
          <li key={shelf}>
            <b>{matchLetters[index]}</b>
            <span>{shelf}</span>
          </li>
        ))}
      </ul>
      <ol className={styles.books} aria-label="Книги">
        {books.map(({ author, title }, index) => (
          <li key={title} style={{ "--cover": covers[index % covers.length] } as React.CSSProperties}>
            {/* Номер над книгой, как буква над полкой: так их проще сопоставить. */}
            <b>{index + 1}</b>
            <div>
              {author && <span>{author}</span>}
              <strong>{title}</strong>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
