"use client";

import { useRef, useState } from "react";
import { LONGEST_LOGIN, LONGEST_PASSWORD, SHORTEST_PASSWORD, type AccountError, type AccountForm as Fields } from "@/lib/account";
import styles from "./AccountForm.module.css";

const labels: Record<keyof Fields, string> = { login: "Логин", password: "Пароль" };
const fields = Object.keys(labels) as (keyof Fields)[];

/** Регистрация и вход: поля одни и те же. */
export function AccountForm({ mode }: { mode: "register" | "login" }) {
  const isNew = mode === "register";
  const form = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<AccountError>();
  const [sending, setSending] = useState(false);
  const [visible, setVisible] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    const result = await send(isNew ? "/api/registraciya" : "/api/vhod", Object.fromEntries(new FormData(event.currentTarget)));
    if (!result) {
      // Полная загрузка: в памяти страницы не останется ничего от прошлого ученика.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      location.assign("/kabinet");
      return;
    }
    setSending(false);
    setError(result);
    if (result.field) (form.current?.elements.namedItem(result.field) as HTMLInputElement | null)?.focus();
  }

  const autoComplete = { login: "username", password: isNew ? "new-password" : "current-password" };
  const hints: Partial<typeof labels> = isNew ? { login: "Придумай любой: имя, прозвище или слово.", password: `Хотя бы ${SHORTEST_PASSWORD} знаков. Запиши его: восстановить пароль пока нельзя.` } : {};

  return (
    <form ref={form} className={styles.form} onSubmit={submit} noValidate>
      {fields.map((field) => {
        const wrong = error?.field === field;
        const notes = [hints[field] && `${field}-hint`, wrong && `${field}-error`].filter(Boolean).join(" ");
        return (
          <div key={field} className={styles.field}>
            <label htmlFor={field}>{labels[field]}</label>
            <input
              id={field}
              name={field}
              type={field === "password" && !visible ? "password" : "text"}
              autoComplete={autoComplete[field]}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={field === "password" ? LONGEST_PASSWORD : LONGEST_LOGIN}
              aria-invalid={wrong}
              aria-describedby={notes || undefined}
              onChange={() => error && setError(undefined)}
            />
            {field === "password" && (
              <button type="button" className={styles.show} aria-pressed={visible} aria-label="Показать пароль" onClick={() => setVisible(!visible)}>
                {visible ? "Скрыть" : "Показать"}
              </button>
            )}
            {wrong && <p id={`${field}-error`} className={styles.error} role="alert">{error.message}</p>}
            {hints[field] && <p id={`${field}-hint`} className={styles.hint}>{hints[field]}</p>}
          </div>
        );
      })}
      {error && !error.field && (
        <p className={styles.notice} role="alert">{error.message}</p>
      )}
      <button className="button primary" disabled={sending}>
        {isNew ? "Зарегистрироваться" : "Войти"}
      </button>
    </form>
  );
}

/** undefined — получилось. */
async function send(address: string, body: object): Promise<AccountError | undefined> {
  try {
    const response = await fetch(address, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (response.ok) return;
    return (await response.json()) as AccountError;
  } catch {
    return { message: "Не получилось связаться с сайтом. Проверь интернет и попробуй ещё раз." };
  }
}
