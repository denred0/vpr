import Image from "next/image";
import { subjects, type SubjectId } from "@/data/catalog";
import { variants } from "@/data/variants";
import { GradeShelf } from "@/components/GradeShelf";
import jackdaw from "@/images/jackdaw.webp";
import styles from "./page.module.css";

/** Сколько вариантов готово по каждому предмету. */
const variantCounts = Object.fromEntries(
  subjects.map(({ id }) => [id, variants.filter((variant) => variant.subject === id).length]),
) as Record<SubjectId, number>;

export default function HomePage() {
  return (
    <>
      <section className={styles.hero}>
        <div className={`wrap ${styles.heroInner}`}>
          <div className={styles.heroText}>
            <h1>Подготовка к ВПР</h1>
            <p>Примеры заданий ВПР с проверкой и разбором. Можно тренироваться без спешки или написать пробную работу на время.</p>
          </div>
          <Image className={styles.bird} src={jackdaw} alt="" preload sizes="(max-width: 800px) 60vw, 480px" />
        </div>
      </section>
      <GradeShelf variantCounts={variantCounts} />
    </>
  );
}
