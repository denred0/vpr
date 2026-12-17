"use client";

import { useState } from "react";
import { grades, subjects, type SubjectId } from "@/data/catalog";
import { Notebook } from "./Notebook";
import { PencilRing } from "./icons";
import styles from "./GradeShelf.module.css";

export function GradeShelf({ variantCounts }: { variantCounts: Record<SubjectId, number> }) {
  const [selected, setSelected] = useState(4);
  const ready = grades.find((grade) => grade.number === selected)?.ready;

  return (
    <section id="predmety" className={`wrap ${styles.section}`}>
      <fieldset className={styles.grades}>
        <legend>В каком ты классе?</legend>
        <div className={styles.row}>
          {grades.map((grade) => (
            <label key={grade.number} className={styles.grade}>
              <input type="radio" name="grade" value={grade.number} checked={selected === grade.number} onChange={() => setSelected(grade.number)} />
              <span className={styles.number}>{grade.number}</span>
              <PencilRing className={styles.ring} />
            </label>
          ))}
        </div>
      </fieldset>

      {ready ? (
        <div className={styles.shelf}>
          <div className={styles.required}>
            <h2>Пишут все</h2>
            <ul>
              {subjects.filter((subject) => subject.required).map((subject) => (
                <li key={subject.id}><Notebook subject={subject} grade={selected} variantCount={variantCounts[subject.id]} /></li>
              ))}
            </ul>
          </div>
          <div className={styles.optional}>
            <h2>Предмет выберет школа</h2>
            <ul>
              {subjects.filter((subject) => !subject.required).map((subject) => (
                <li key={subject.id}><Notebook subject={subject} grade={selected} variantCount={variantCounts[subject.id]} /></li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <p className={styles.soon} role="status">Для {selected} класса вариантов пока нет. Сейчас готов 4 класс.</p>
      )}
    </section>
  );
}
