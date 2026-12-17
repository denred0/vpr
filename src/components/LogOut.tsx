"use client";

import { sendDrafts } from "@/lib/drafts";
import styles from "./SiteFrame.module.css";

export function LogOut() {
  return <button type="button" className={styles.enter} onClick={() => void logOut()}>Выйти</button>;
}

async function logOut() {
  // Последние ответы должны попасть в базу, пока вход ещё открыт.
  await sendDrafts();
  await fetch("/api/vhod", { method: "DELETE" }).catch(() => {});
  // Полная загрузка: результаты не должны остаться в памяти страницы.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  location.assign("/");
}
