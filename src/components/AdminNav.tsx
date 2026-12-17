import Link from "next/link";
import styles from "./AdminNav.module.css";

/** Разделы админки. fresh — сколько отзывов ещё не разобрано. */
export function AdminNav({ now, fresh }: { now: "students" | "guests" | "feedback"; fresh: number }) {
  return (
    <nav className={styles.nav} aria-label="Разделы админки">
      <Link href="/admin" aria-current={now === "students" ? "page" : undefined}>Ученики</Link>
      <Link href="/admin/gosti" aria-current={now === "guests" ? "page" : undefined}>Гости</Link>
      <Link href="/admin/otzyvy" aria-current={now === "feedback" ? "page" : undefined}>Отзывы<Count value={fresh} /></Link>
    </nav>
  );
}

/** Число новых отзывов рядом со ссылкой. Когда новых нет, ничего не показываем. */
export function Count({ value }: { value: number }) {
  return value > 0 && <span className={styles.count} aria-label={`, новых: ${value}`}>{value}</span>;
}
