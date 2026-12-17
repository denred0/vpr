import type { Metadata } from "next";
import { AdminNav } from "@/components/AdminNav";
import { StudentsTable } from "@/components/StudentsTable";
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
      <StudentsTable students={students} />
    </div>
  );
}
