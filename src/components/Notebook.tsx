"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import type { Subject } from "@/data/catalog";
import { plural } from "@/lib/marks";
import dialogs from "./LeaveGuard.module.css";
import styles from "./Notebook.module.css";

/** Обложка тетради по предмету. При наведении приоткрывается и показывает свою бумагу. */
export function Notebook({ subject, grade, variantCount }: { subject: Subject; grade: number; variantCount: number }) {
  const book = (
    <>
      <span className={styles.paper} aria-hidden="true" />
      <span className={styles.cover}>
        <Image className={styles.picture} src={subject.image} alt="" sizes="200px" />
        <span className={styles.label}>
          <span className={styles.name}>{subject.name}</span>
          <span className={styles.status}>{subject.ready ? plural(variantCount, "вариант", "варианта", "вариантов") : "Скоро"}</span>
        </span>
      </span>
    </>
  );

  if (!subject.ready) return <Soon subject={subject}>{book}</Soon>;
  return (
    <Link className={`${styles.book} ${styles.open}`} data-subject={subject.id} href={`/klass/${grade}/${subject.id}`}>
      {book}
    </Link>
  );
}

/** Предмет в разработке: тетрадь нажимается, но вместо вариантов открывается сообщение. */
function Soon({ subject, children }: { subject: Subject; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  const id = `soon-${subject.id}`;
  return (
    <>
      <button type="button" className={`${styles.book} ${styles.open}`} data-subject={subject.id} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        {children}
      </button>
      {/* Нажатие мимо окна тоже закрывает его. */}
      <dialog ref={dialog} className={dialogs.dialog} aria-labelledby={id} aria-describedby={`${id}-text`} onClick={(event) => event.target === event.currentTarget && close()}>
        <h2 id={id}>{subject.name}</h2>
        <p id={`${id}-text`}>Этот предмет пока в разработке. Варианты появятся позже.</p>
        <div className={dialogs.actions}>
          <button type="button" className="button primary" autoFocus onClick={close}>Понятно</button>
        </div>
      </dialog>
    </>
  );
}
