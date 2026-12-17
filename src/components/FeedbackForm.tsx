"use client";

import { useId, useRef, useState } from "react";
import { LONGEST_FEEDBACK, readFeedback, type FeedbackError } from "@/lib/feedback";
import fields from "./AccountForm.module.css";
import styles from "./FeedbackForm.module.css";

/**
 * place — откуда открыли форму, видит только админ.
 * onClose — форма стоит в окне у задания: пишут про ошибку в нём, sent — сообщение ушло.
 */
export function FeedbackForm({ place, onClose }: { place?: string; onClose?: (sent: boolean) => void }) {
  const id = useId();
  const text = useRef<HTMLTextAreaElement>(null);
  const [error, setError] = useState<FeedbackError>();
  const [state, setState] = useState<"sending" | "sent">();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const read = readFeedback(form.text);
    if (!("message" in read)) setState("sending");
    const result = "message" in read ? read : await send({ ...form, place });
    setState(result ? undefined : "sent");
    setError(result);
    if (result?.field) text.current?.focus();
  }

  function cancel() {
    setError(undefined);
    onClose?.(false);
  }

  if (state === "sent") {
    return (
      <>
        <p role="status">Спасибо! {onClose ? "Сообщение отправлено" : "Отзыв отправлен"}.</p>
        {onClose ? (
          <button type="button" className={`button primary ${styles.back}`} autoFocus onClick={() => onClose(true)}>Вернуться к заданию</button>
        ) : (
          <button type="button" className={`button ${styles.again}`} onClick={() => setState(undefined)}>Написать ещё</button>
        )}
      </>
    );
  }
  return (
    <form className={fields.form} onSubmit={submit} noValidate>
      {!onClose && <p>Напиши, что понравилось, что можно сделать лучше или где ошибка.</p>}
      <div className={fields.field}>
        <label htmlFor={id}>{onClose ? "Что не так?" : "Твой отзыв"}</label>
        <textarea
          ref={text}
          id={id}
          name="text"
          rows={onClose ? 4 : 6}
          maxLength={LONGEST_FEEDBACK}
          className={styles.text}
          aria-invalid={Boolean(error?.field)}
          aria-describedby={[error?.field && `${id}-error`, !onClose && `${id}-hint`].filter(Boolean).join(" ") || undefined}
          onChange={() => error && setError(undefined)}
        />
        {error?.field && <p id={`${id}-error`} className={fields.error} role="alert">{error.message}</p>}
        {!onClose && (
          <p id={`${id}-hint`} className={fields.hint}>
            Если ошибка в задании, напиши предмет, вариант и номер задания. Имя, телефон и адрес писать не нужно.
          </p>
        )}
      </div>
      <input name="website" className={styles.trap} tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {error && !error.field && <p className={fields.notice} role="alert">{error.message}</p>}
      <div className={styles.actions}>
        <button className="button primary" disabled={state === "sending"}>Отправить</button>
        {onClose && <button type="button" className="button" onClick={cancel}>Отмена</button>}
      </div>
    </form>
  );
}

/** undefined — получилось. */
async function send(body: object): Promise<FeedbackError | undefined> {
  try {
    const response = await fetch("/api/otzyvy", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (response.ok) return;
    return (await response.json()) as FeedbackError;
  } catch {
    return { message: "Не получилось отправить. Проверь интернет и попробуй ещё раз, текст останется здесь." };
  }
}
