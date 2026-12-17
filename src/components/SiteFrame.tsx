import Link from "next/link";
import { Count } from "./AdminNav";
import { LogOut } from "./LogOut";
import styles from "./SiteFrame.module.css";

export function Tick({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <path pathLength="1" d="M4 17.5 12.5 26 28 5" fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** fresh — новые отзывы, их число видит только админ. */
export function SiteHeader({ login, admin, fresh }: { login?: string; admin?: boolean; fresh: number }) {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo}>
        <Tick className={styles.logoTick} />
        Галочка
      </Link>
      <nav className={styles.nav} aria-label="Разделы">
        <Link href="/#predmety">Предметы</Link>
        <Link href="/kabinet">Мои результаты</Link>
        {admin && <Link href="/admin">Админка<Count value={fresh} /></Link>}
      </nav>
      <div className={styles.account}>
        {login ? <><span className={styles.login}>{login}</span><LogOut /></> : <Link href="/vhod" className={styles.enter}>Войти</Link>}
      </div>
    </header>
  );
}
