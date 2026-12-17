import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SubjectView } from "@/components/SubjectView";
import { findSubject } from "@/data/catalog";
import { listDrafts } from "@/server/drafts";
import { currentStudent } from "@/server/student";

type Props = PageProps<"/klass/[grade]/[subject]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { grade, subject } = await params;
  const found = findSubject(subject);
  return found ? { title: `${found.name}, ${grade} класс` } : {};
}

export default async function SubjectPage({ params }: Props) {
  const { grade, subject } = await params;
  const found = findSubject(subject);
  if (grade !== "4" || !found?.ready) notFound();
  const student = await currentStudent();
  const saved = student && Object.fromEntries(listDrafts(student.id).map(({ subject, variant, mode, draft }) => [`${subject}/${variant}/${mode}`, draft]));
  return <SubjectView subject={found} saved={saved} />;
}
