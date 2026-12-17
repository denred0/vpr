import type { Metadata } from "next";
import { AdminNav } from "@/components/AdminNav";
import { StudentsTable } from "@/components/StudentsTable";
import { listGuests, requireAdmin } from "@/server/admin";
import { countNewFeedback } from "@/server/feedback";
import styles from "../page.module.css";

export const metadata: Metadata = { title: "Гости" };

export default async function AdminGuestsPage() {
  await requireAdmin();
  const { count, attempts, latest } = listGuests();
  return (
    <div className={`wrap ${styles.page}`}>
      <AdminNav now="guests" fresh={countNewFeedback()} />
      <h1>Гости</h1>
      {count === 0 ? (
        <p>Пока никто не решил вариант без регистрации.</p>
      ) : (
        <>
          <dl className={`${styles.facts} ${styles.few}`}>
            <div><dt>Гостей</dt><dd>{count}</dd></div>
            <div><dt>Решено вариантов</dt><dd>{attempts}</dd></div>
          </dl>
          <StudentsTable students={latest} guests />
          {latest.length < count && <p>Показаны последние {latest.length}.</p>}
        </>
      )}
    </div>
  );
}
