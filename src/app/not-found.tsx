import Image from "next/image";
import Link from "next/link";
import magnifier from "@/images/magnifier.webp";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.text}>
        <h1>Такой страницы нет</h1>
        <p>Возможно, этот предмет или вариант ещё готовится.</p>
        <Link className="button primary" href="/#predmety">К предметам</Link>
      </div>
      <Image className={styles.picture} src={magnifier} alt="" preload sizes="380px" />
    </div>
  );
}
