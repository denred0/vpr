import type { ReadingText } from "@/data/variants";
import styles from "./Material.module.css";

/**
 * Текст, по которому выполняют задание: с номерами предложений, диктант, несколько текстов по литературному чтению
 * или текст на английском (paragraphs, lang="en").
 */
export type MaterialText = { title: string; lead?: string; sentences?: string[]; text?: string; parts?: ReadingText[]; paragraphs?: string[]; lang?: string };

/** Пропуск «A_____»: буква жирная, дальше линия. */
function withGaps(paragraph: string): React.ReactNode[] {
  return paragraph.split(/([A-E])_{3,}/).map((piece, index) => (index % 2 ? <span key={index} className={styles.gap}><b>{piece}</b></span> : piece));
}

export function Material({ title, lead, sentences, text, parts, paragraphs, lang, level }: MaterialText & { level: 2 | 3 }) {
  const Title = `h${level}` as const;
  const Part = `h${level + 1}` as "h3" | "h4";
  return (
    <section className={styles.material} aria-label={parts ? "Тексты к заданию" : "Текст к заданию"}>
      <Title lang={lang}>{title}</Title>
      {lead && <p className={styles.lead}>{lead}</p>}
      <div className={styles.body}>
        {paragraphs ? (
          <div className={styles.english} lang={lang}>
            {paragraphs.map((paragraph, index) => <p key={index}>{withGaps(paragraph)}</p>)}
          </div>
        ) : parts ? (
          parts.map(({ heading, title: name, author, paragraphs }) => (
            <article key={heading} className={styles.part}>
              <Part>{heading}</Part>
              {name && <p className={styles.name}>{name}</p>}
              {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              {author && <p className={styles.author}>{author}</p>}
            </article>
          ))
        ) : sentences ? (
          <p>{sentences.map((sentence, index) => <span key={index}><b>{index + 1}</b>{sentence} </span>)}</p>
        ) : (
          <p className={styles.written}>{text}</p>
        )}
      </div>
    </section>
  );
}
