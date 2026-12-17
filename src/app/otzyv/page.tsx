import type { Metadata } from "next";
import { AccountPage } from "@/components/AccountPage";
import { FeedbackForm } from "@/components/FeedbackForm";

export const metadata: Metadata = { title: "Оставить отзыв" };

export default async function FeedbackPage({ searchParams }: PageProps<"/otzyv">) {
  const { variant } = await searchParams;
  return (
    <AccountPage title="Оставить отзыв">
      <FeedbackForm place={typeof variant === "string" ? variant : undefined} />
    </AccountPage>
  );
}
