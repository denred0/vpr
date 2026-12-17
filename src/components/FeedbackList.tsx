"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { formatMoment } from "@/lib/dates";
import type { Feedback } from "@/server/feedback";
import styles from "./FeedbackList.module.css";

/** Новые отзывы сверху, разобранные сложены под ними. */
export function FeedbackList({ all }: { all: Feedback[] }) {
  const fresh = all.filter(({ done }) => !done);
  const done = all.filter((item) => item.done);
  return (
    <>
      {fresh.length === 0 ? <p>Новых отзывов нет.</p> : <ul className={styles.list}>{fresh.map((item) => <Item key={item.id} item={item} />)}</ul>}
      {done.length > 0 && (
        <details className={styles.done}>
          <summary>Разобранные: {done.length}</summary>
          <ul className={styles.list}>{done.map((item) => <Item key={item.id} item={item} />)}</ul>
        </details>
      )}
    </>
  );
}

function Item({ item }: { item: Feedback }) {
  const router = useRouter();
  const [refreshing, refresh] = useTransition();
  const [state, setState] = useState<"sending" | "failed">();

  async function mark() {
    setState("sending");
    const saved = await fetch(`/api/admin/otzyvy/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !item.done }),
    }).then((response) => response.ok, () => false);
    setState(saved ? undefined : "failed");
    if (saved) refresh(() => router.refresh());
  }

  return (
    <li className={styles.item}>
      <p className={styles.about}>
        <span>{formatMoment(item.createdAt)}</span>
        <span>{item.student ? <Link href={`/admin/${item.student.id}`}>{item.student.login}</Link> : "Гость"}</span>
        {item.place && <span>{item.place}</span>}
      </p>
      <p className={styles.text}>{item.text}</p>
      <button type="button" className="button" disabled={state === "sending" || refreshing} onClick={() => void mark()}>{item.done ? "Вернуть в новые" : "Разобрано"}</button>
      {state === "failed" && <p className={styles.error} role="alert">Не получилось сохранить. Попробуй ещё раз.</p>}
    </li>
  );
}
