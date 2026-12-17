"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Из варианта открываем отзыв в новой вкладке, чтобы ответы остались на месте, и запоминаем, какой это вариант. */
export function FeedbackLink() {
  const [, grade, subject, number] = usePathname().match(/^\/klass\/(\d+)\/([^/]+)\/variant\/(\d+)/) ?? [];
  if (!subject) return <Link href="/otzyv">Оставить отзыв</Link>;
  return <Link href={`/otzyv?variant=${grade}-${subject}-${number}`} target="_blank">Оставить отзыв</Link>;
}
