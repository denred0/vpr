import Image from "next/image";
import jackdaw from "@/images/jackdaw.webp";
import styles from "./AccountPage.module.css";

/** Лист с птицей: регистрация, вход и приглашение на странице результатов. */
export function AccountPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={styles.page}>
      <div className="wrap">
        <section className={styles.sheet}>
          <div className={styles.text}>
            <h1>{title}</h1>
            {children}
          </div>
          <Image src={jackdaw} alt="" loading="eager" sizes="300px" />
        </section>
      </div>
    </div>
  );
}
