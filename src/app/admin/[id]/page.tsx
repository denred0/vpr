import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminStudent } from "@/components/AdminStudent";
import { findStudentInfo, requireAdmin } from "@/server/admin";
import { listAttempts } from "@/server/attempts";
import { listDrafts } from "@/server/drafts";

export const metadata: Metadata = { title: "Ученик" };

export default async function AdminStudentPage({ params }: PageProps<"/admin/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const student = findStudentInfo(id);
  if (!student) notFound();
  // Открытая попытка записана в адресе, а он известен только в браузере.
  return <Suspense><AdminStudent student={student} attempts={listAttempts(id)} drafts={listDrafts(id)} /></Suspense>;
}
