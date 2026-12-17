"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Mode } from "@/lib/modes";
import styles from "./LeaveGuard.module.css";

/**
 * Спрашивает перед уходом по любой ссылке сайта, если уход чего-то стоит: в пробной работе идёт время,
 * а если черновик не сохранён, пропадут ответы.
 */
export function LeaveGuard({ isKept, mode }: { isKept: () => boolean; mode: Mode }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [leaving, setLeaving] = useState({ href: "/", kept: true });

  const ask = useEffectEvent((event: MouseEvent) => {
    const link = (event.target as Element).closest?.("a");
    const newTab = event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link?.target === "_blank";
    if (!link || newTab || link.origin !== location.origin) return;
    const kept = isKept();
    if (kept && mode === "practice") return;
    event.preventDefault();
    setLeaving({ href: link.pathname + link.search + link.hash, kept });
    dialog.current?.showModal();
  });

  const warn = useEffectEvent((event: BeforeUnloadEvent) => {
    if (!isKept()) event.preventDefault();
  });

  useEffect(() => {
    const onClick = (event: MouseEvent) => ask(event);
    // Обновление и закрытие вкладки: текст вопроса здесь выбирает сам браузер.
    const onUnload = (event: BeforeUnloadEvent) => warn(event);
    document.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, []);

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="leave-title" aria-describedby="leave-text">
      <h2 id="leave-title">Выйти из варианта?</h2>
      <p id="leave-text">
        {leaving.kept
          ? "Ответы сохранятся, но время будет идти дальше, как на ВПР."
          : "Ответы не сохранятся, в следующий раз придётся начать сначала."}
      </p>
      <div className={styles.actions}>
        <button type="button" className="button primary" autoFocus onClick={() => dialog.current?.close()}>Остаться</button>
        <button type="button" className="button" onClick={() => router.push(leaving.href)}>Выйти</button>
      </div>
    </dialog>
  );
}
