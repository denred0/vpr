"use client";

import { useId, useRef, useState } from "react";
import type { Task, Variant } from "@/data/variants";
import { FeedbackForm } from "./FeedbackForm";
import dialogs from "./LeaveGuard.module.css";
import styles from "./MistakeReport.module.css";

/** Тихая строка под листом: сообщить об ошибке, не уходя с задания. Ставится снаружи листа, он сам бывает формой. */
export function MistakeReport({ variant, task }: { variant: Variant; task: Task }) {
  const title = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  /** После отправки окно в следующий раз открывается чистым, а недописанный текст остаётся. */
  const [round, setRound] = useState(0);
  const close = () => dialog.current?.close();

  return (
    <div className={styles.row}>
      <button type="button" className={styles.open} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        Сообщить об ошибке в задании
      </button>
      <dialog ref={dialog} className={dialogs.dialog} aria-labelledby={title}>
        <h2 id={title} className={styles.title}>Ошибка в задании {task.label}</h2>
        <FeedbackForm
          key={round}
          place={`4-${variant.subject}-${variant.number}-${task.label}`}
          onClose={(sent) => {
            close();
            if (sent) setRound(round + 1);
          }}
        />
      </dialog>
    </div>
  );
}
