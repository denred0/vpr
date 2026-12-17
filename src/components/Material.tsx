import styles from "./Material.module.css";

/** Текст, по которому выполняют задание: с номерами предложений или диктант. */
export type MaterialText = { title: string; sentences?: string[]; text?: string };

export function Material({ title, sentences, text, level }: MaterialText & { level: 2 | 3 }) {
  const Title = `h${level}` as const;
  return (
    <section className={styles.material} aria-label="Текст к заданию">
      <Title>{title}</Title>
      <div className={styles.body}>
        {sentences
          ? <p>{sentences.map((sentence, index) => <span key={index}><b>{index + 1}</b>{sentence} </span>)}</p>
          : <p className={styles.written}>{text}</p>}
      </div>
    </section>
  );
}
