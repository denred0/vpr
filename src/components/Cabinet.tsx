"use client";

import Link from "next/link";
import { useState } from "react";
import { exampleAttempts } from "@/data/example-attempts";
import { useAttempts, type Attempt } from "@/lib/progress";
import { Results } from "./Results";
import styles from "./Cabinet.module.css";

export function Cabinet() {
  const { status, attempts: own } = useAttempts();
  const [example, setExample] = useState<Attempt[] | null>(null);
  const attempts = example ?? own;

  return (
    <Results attempts={attempts} back={{ href: "/kabinet", label: "Мои результаты" }} own>
      <div className={styles.head}>
        <h1>Мои результаты</h1>
        {(example || status === "ready") && (
          <button type="button" className="button" onClick={() => setExample(example ? null : exampleAttempts())}>
            {example ? "Скрыть пример" : "Показать пример"}
          </button>
        )}
      </div>

      {example && <p className={styles.notice}>Это пример: результаты придуманы, чтобы показать, как выглядит страница.</p>}

      {!example && status === "loading" && <p className={styles.loading} role="status">Загружаем результаты…</p>}
      {!example && status === "failed" && <p className={styles.notice}>Не получилось загрузить результаты. Обнови страницу.</p>}

      {attempts.length === 0 && status === "ready" && (
        <div className={styles.empty}>
          <p>Здесь появятся баллы, время и темы, которые стоит повторить. Для этого реши первый вариант.</p>
          <Link className="button primary" href="/klass/4/matematika">Открыть математику</Link>
        </div>
      )}
    </Results>
  );
}
