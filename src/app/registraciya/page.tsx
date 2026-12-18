import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountForm } from "@/components/AccountForm";
import { AccountPage } from "@/components/AccountPage";
import { currentStudent } from "@/server/student";
import key from "@/images/key.webp";

export const metadata: Metadata = { title: "Регистрация" };

export default async function SignUpPage() {
  if (await currentStudent()) redirect("/kabinet");
  return (
    <AccountPage title="Регистрация" picture={key}>
      <p>Твои результаты будут сохраняться, а начатый вариант можно будет продолжить.</p>
      <AccountForm key="register" mode="register" />
      <p>Уже есть логин? <Link href="/vhod">Войти</Link></p>
    </AccountPage>
  );
}
