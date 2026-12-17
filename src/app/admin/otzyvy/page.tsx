import type { Metadata } from "next";
import { AdminNav } from "@/components/AdminNav";
import { FeedbackList } from "@/components/FeedbackList";
import { requireAdmin } from "@/server/admin";
import { listFeedback } from "@/server/feedback";
import styles from "../page.module.css";

export const metadata: Metadata = { title: "Отзывы" };

export default async function AdminFeedbackPage() {
  await requireAdmin();
  const all = listFeedback();
  return (
    <div className={`wrap ${styles.page}`}>
      <AdminNav now="feedback" fresh={all.filter(({ done }) => !done).length} />
      <h1>Отзывы</h1>
      <FeedbackList all={all} />
    </div>
  );
}
