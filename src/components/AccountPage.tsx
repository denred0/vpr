import Image, { type StaticImageData } from "next/image";
import styles from "./AccountPage.module.css";

/** Лист с картинкой: регистрация, вход, отзыв и приглашение на странице результатов. */
export function AccountPage({ title, picture, children }: { title: string; picture: StaticImageData; children: React.ReactNode }) {
  return (
    <div className={styles.page}>
      <div className="wrap">
        <section className={styles.sheet}>
          <div className={styles.text}>
            <h1>{title}</h1>
            {children}
          </div>
          <Image src={picture} alt="" loading="eager" sizes="300px" />
        </section>
      </div>
    </div>
  );
}
