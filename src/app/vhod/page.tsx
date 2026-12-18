import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountForm } from "@/components/AccountForm";
import { AccountPage } from "@/components/AccountPage";
import { currentStudent } from "@/server/student";
import key from "@/images/key.webp";

export const metadata: Metadata = { title: "Вход" };

export default async function LogInPage() {
  if (await currentStudent()) redirect("/kabinet");
  return (
    <AccountPage title="Вход" picture={key}>
      <AccountForm key="login" mode="login" />
      <p>Здесь впервые? <Link href="/registraciya">Зарегистрироваться</Link></p>
    </AccountPage>
  );
}
