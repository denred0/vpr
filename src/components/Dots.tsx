import styles from "./Dots.module.css";

/** Три точки подпрыгивают по очереди: видно, что проверка идёт. */
export function Dots() {
  return <span className={styles.dots} aria-hidden="true"><i /><i /><i /></span>;
}
