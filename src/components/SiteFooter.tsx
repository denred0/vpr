import Link from "next/link";
import { subjects } from "@/data/catalog";
import { FeedbackLink } from "./FeedbackLink";
import { Tick } from "./SiteFrame";
import styles from "./SiteFooter.module.css";

export function SiteFooter({ guest }: { guest: boolean }) {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.columns}`}>
        <div className={styles.site}>
          <Link href="/" className={styles.logo}>
            <Tick />
            Галочка
          </Link>
          <p className={styles.about}>
            Варианты составлены из аналогов заданий ВПР и полностью повторяют структуру и порядок заданий проверочной работы.
          </p>
          <p className={styles.love}>
            Сделано с любовью
            <svg viewBox="0 0 32 30" aria-hidden="true">
              <path d="M16 27.5C9 21.5 2.5 16.5 2.5 9.8 2.5 5.6 5.7 2.5 9.4 2.5c2.9 0 5.2 1.7 6.6 4.6 1.5-3 3.9-4.7 6.9-4.6 3.8.1 6.7 3.3 6.6 7.4-.2 6.6-6.6 11.6-13.5 17.6z" />
            </svg>
          </p>
        </div>
        <nav className={styles.links} aria-labelledby="footer-site">
          <p id="footer-site" className={styles.title}>Разделы</p>
          <Link href="/#predmety">Предметы</Link>
          <Link href="/kabinet">Мои результаты</Link>
          <FeedbackLink />
          {guest && <Link href="/vhod">Войти</Link>}
        </nav>
        <nav className={styles.links} aria-labelledby="footer-subjects">
          <p id="footer-subjects" className={styles.title}>4 класс</p>
          {subjects.filter((subject) => subject.ready).map(({ id, name }) => (
            <Link key={id} href={`/klass/4/${id}`}>{name}</Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
