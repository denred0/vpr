import Link from "next/link";
import styles from "@/app/admin/page.module.css";
import { findSubject } from "@/data/catalog";
import { formatDay, formatMoment } from "@/lib/dates";
import type { StudentRow } from "@/server/admin";

/** Таблица учеников или гостей. У гостей нет ни регистрации, ни начатых вариантов. */
export function StudentsTable({ students, guests = false }: { students: StudentRow[]; guests?: boolean }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">{guests ? "Первый заход" : "Логин"}</th>
          {!guests && <th scope="col">Регистрация</th>}
          <th scope="col">Последний вариант</th>
          <th scope="col">Варианты по предметам</th>
          <th scope="col">Решено</th>
          <th scope="col">Верно</th>
          {!guests && <th scope="col">Начато</th>}
        </tr>
      </thead>
      <tbody>
        {students.map(({ id, login, admin, registeredAt, lastAt, subjects, attempts, right, started }) => (
          <tr key={id}>
            <th scope="row"><Link href={`/admin/${id}`}>{login}</Link>{admin && <span className={styles.badge}>админ</span>}</th>
            {!guests && <td data-name="Регистрация">{formatDay(registeredAt)}</td>}
            <td data-name="Последний вариант">{lastAt ? formatMoment(lastAt) : "ещё не было"}</td>
            <td data-name="Варианты по предметам">
              {subjects.length === 0 ? "нет" : subjects.map((subject) => <span key={subject.id} className={styles.subject}>{findSubject(subject.id)?.name}: {subject.variants}</span>)}
            </td>
            <td data-name="Решено">{attempts}</td>
            <td data-name="Верно">{right === undefined ? "нет" : `${right}%`}</td>
            {!guests && <td data-name="Начато">{started}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
