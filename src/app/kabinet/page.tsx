import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountPage } from "@/components/AccountPage";
import { Cabinet } from "@/components/Cabinet";
import { currentStudent } from "@/server/student";
import styles from "./page.module.css";
import chart from "@/images/chart.webp";

export const metadata: Metadata = { title: "Мои результаты" };

export default async function CabinetPage() {
  if (!(await currentStudent())) {
    return (
      <AccountPage title="Мои результаты" picture={chart}>
        <p>Зарегистрируйся, чтобы твои результаты сохранялись. Здесь будут баллы, время и темы, которые стоит повторить.</p>
        <div className={styles.actions}>
          <Link className="button primary" href="/registraciya">Зарегистрироваться</Link>
          <Link className="button" href="/vhod">Войти</Link>
        </div>
      </AccountPage>
    );
  }
  // Открытая попытка записана в адресе, а он известен только в браузере.
  return <Suspense><Cabinet /></Suspense>;
}
