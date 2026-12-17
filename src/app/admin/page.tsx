import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/AdminNav";
import { findSubject } from "@/data/catalog";
import { formatDay, formatMoment } from "@/lib/dates";
import { listStudents, requireAdmin } from "@/server/admin";
import { countNewFeedback } from "@/server/feedback";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Админка" };

export default async function AdminPage() {
  await requireAdmin();
  const students = listStudents();
  const sum = (count: (student: (typeof students)[number]) => number) => students.reduce((total, student) => total + count(student), 0);
  const facts = [
    ["Учеников", students.length],
    ["Решали варианты", students.filter(({ attempts }) => attempts > 0).length],
    ["Решено вариантов", sum(({ attempts }) => attempts)],
    ["Начато", sum(({ started }) => started)],
  ];
  return (
    <div className={`wrap ${styles.page}`}>
      <AdminNav now="students" fresh={countNewFeedback()} />
      <h1>Ученики</h1>
      <dl className={styles.facts}>
        {facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
      </dl>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Логин</th>
            <th scope="col">Регистрация</th>
            <th scope="col">Последний вариант</th>
            <th scope="col">Варианты по предметам</th>
            <th scope="col">Решено</th>
            <th scope="col">Верно</th>
            <th scope="col">Начато</th>
          </tr>
        </thead>
        <tbody>
          {students.map(({ id, login, admin, registeredAt, lastAt, subjects, attempts, right, started }) => (
            <tr key={id}>
              <th scope="row"><Link href={`/admin/${id}`}>{login}</Link>{admin && <span className={styles.badge}>админ</span>}</th>
              <td data-name="Регистрация">{formatDay(registeredAt)}</td>
              <td data-name="Последний вариант">{lastAt ? formatMoment(lastAt) : "ещё не было"}</td>
              <td data-name="Варианты по предметам">
                {subjects.length === 0 ? "нет" : subjects.map((subject) => <span key={subject.id} className={styles.subject}>{findSubject(subject.id)?.name}: {subject.variants}</span>)}
              </td>
              <td data-name="Решено">{attempts}</td>
              <td data-name="Верно">{right === undefined ? "нет" : `${right}%`}</td>
              <td data-name="Начато">{started}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
