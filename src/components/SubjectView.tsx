"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Subject } from "@/data/catalog";
import { findVariant, plannedVariants, type Task, type Variant } from "@/data/variants";
import { draftKey, isDone, loadDrafts, partsOf, useDrafts, useNow, type Draft } from "@/lib/drafts";
import { plural } from "@/lib/marks";
import { modeSlugs, type Mode } from "@/lib/modes";
import { score, useAttempts, type Attempt } from "@/lib/progress";
import { PencilIcon, StopwatchIcon } from "./icons";
import { MarkRing } from "./MarkRing";
import { Tick } from "./SiteFrame";
import { TopicIcon } from "./TopicIcon";
import styles from "./SubjectView.module.css";

const modes: Mode[] = ["practice", "exam"];
const modeNames: Record<Mode, string> = { practice: "Тренировка", exam: "Пробная работа" };
const modeIcons: Record<Mode, React.ReactNode> = { practice: <PencilIcon />, exam: <StopwatchIcon /> };

/** saved — начатые варианты. У гостя их нет: ему ничего не сохраняем. */
export function SubjectView({ subject, saved }: { subject: Subject; saved?: Record<string, Draft> }) {
  const [mode, setMode] = useState<Mode>("practice");
  const drafts = useDrafts(saved);
  const signedIn = saved !== undefined;
  const now = useNow();
  useEffect(() => {
    // Не вышло обновить, останется то, что пришло со страницей.
    if (signedIn) loadDrafts().catch(() => {});
  }, [signedIn]);
  const attempts = useAttempts().attempts.filter((attempt) => attempt.subject === subject.id);

  const numbers = Array.from({ length: plannedVariants }, (_, index) => index + 1);
  const variants = numbers.flatMap((number) => findVariant(subject.id, number) ?? []);
  const [first] = variants;
  const unfinished = variants.flatMap((variant) =>
    modes.flatMap((mode) => {
      const draft = drafts[draftKey(variant, mode)];
      return draft ? [{ variant, mode, ...draftState(variant, mode, draft, now) }] : [];
    }),
  );

  const rules: Record<Mode, string[]> = {
    practice: ["Сразу видно, верно или нет", "После каждого задания есть объяснение", signedIn ? "Можно уйти и продолжить потом" : "Время не ограничено"],
    exam: [first?.parts ? `Как на ВПР: две части по ${first.parts[0].minutes} минут` : `Как на ВПР: ${first?.minutes} минут на всю работу`, "Ответы и разбор откроются в конце", signedIn ? "Если уйти, время не остановится" : "Если уйти, придётся начать сначала"],
  };

  return (
    <>
      <div className={styles.band}>
        <div className={`wrap ${styles.bandInner}`}>
          <div>
            <Link href="/#predmety" className={styles.back}>Все предметы</Link>
            <h1>{subject.name}</h1>
            <p>4 класс</p>
          </div>
          <Image src={subject.image} alt="" sizes="240px" preload className={styles.picture} />
        </div>
      </div>

      <div className={`wrap ${styles.start}`}>
        {unfinished.length > 0 && (
          <section className={styles.unfinished}>
            <h2>Можно продолжить</h2>
            <ul>
              {unfinished.map(({ variant, mode, status, action }) => (
                <li key={variantHref(variant, mode)}>
                  {modeIcons[mode]}
                  <div>
                    <h3>Вариант {variant.number}</h3>
                    <p>{modeNames[mode]}: {status}</p>
                  </div>
                  <Link className="button primary" href={variantHref(variant, mode)}>{action}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <fieldset className={styles.modes}>
          <legend>Как будешь решать?</legend>
          {modes.map((item) => (
            <label key={item} className={styles.mode}>
              <input type="radio" name="mode" value={item} checked={mode === item} onChange={() => setMode(item)} />
              {modeIcons[item]}
              <span className={styles.modeName}>{modeNames[item]}</span>
              <span className={styles.mark}><Tick /></span>
              <span className={styles.rules}>
                {rules[item].map((rule) => <span key={rule}>{rule}</span>)}
              </span>
            </label>
          ))}
        </fieldset>

        <section>
          <h2>Какой вариант?</h2>
          <ul className={styles.variants}>
            {numbers.map((number) => {
              const variant = findVariant(subject.id, number);
              if (!variant) {
                return (
                  <li key={number} className={`${styles.variant} ${styles.closed}`}>
                    <span className={styles.number}>{number}</span>
                    <span className={styles.about}>Ещё готовим</span>
                  </li>
                );
              }
              const draft = drafts[draftKey(variant, mode)];
              const last = attempts.findLast((attempt) => attempt.variant === number);
              return (
                <li key={number}>
                  <Link className={styles.variant} href={variantHref(variant, mode)}>
                    <span className={styles.number}><span className={styles.spoken}>Вариант </span>{number}</span>
                    <span className={styles.about}>
                      {draft ? capitalize(draftState(variant, mode, draft, now).status) : describeLast(variant, last)}
                    </span>
                    {last && <span className={styles.ring}><MarkRing attempt={last} /></span>}
                    <span className={styles.go}>{draft ? draftState(variant, mode, draft, now).action : last ? "Ещё раз" : "Начать"}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {first && (
        <section className={styles.topicsSection}>
          <div className="wrap">
            <h2>Что проверяется</h2>
            <ul className={styles.topics}>
              {groupByTopic(variants.flatMap((variant) => variant.tasks)).map(({ topic, labels }) => (
                <li key={topic}>
                  <TopicIcon topic={topic} />
                  <div>
                    <h3>{topic}</h3>
                    <p>{labels.length > 1 ? "Задания" : "Задание"} {listOf(labels)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

function variantHref(variant: Variant, mode: Mode): string {
  return `/klass/4/${variant.subject}/variant/${variant.number}/${modeSlugs[mode]}`;
}

function draftState(variant: Variant, mode: Mode, draft: Draft, now: number): { status: string; action: string } {
  if (mode === "practice") {
    return { status: `сделано ${variant.tasks.filter((task) => isDone(task, mode, draft)).length} из ${variant.tasks.length}`, action: "Продолжить" };
  }
  const parts = partsOf(variant);
  const { part = 0, resting } = draft;
  if (resting) return { status: `часть ${part} готова`, action: "Продолжить" };
  if (now === 0) return { status: "начата", action: "Продолжить" };
  const minutesLeft = Math.ceil((draft.startedAt / 1000 + parts[part].minutes * 60 - now) / 60);
  if (minutesLeft <= 0 && part < parts.length - 1) return { status: `время части ${part + 1} вышло`, action: "Продолжить" };
  return minutesLeft > 0
    ? { status: `осталось ${plural(minutesLeft, "минута", "минуты", "минут")}`, action: "Продолжить" }
    : { status: "время вышло", action: "Узнать результат" };
}

function describeLast(variant: Variant, last?: Attempt): string {
  return last ? `Верно ${score(last)} из ${last.results.length}` : plural(variant.tasks.length, "задание", "задания", "заданий");
}

function groupByTopic(tasks: Task[]): { topic: string; labels: string[] }[] {
  const groups = new Map<string, string[]>();
  for (const { topic, label } of tasks) groups.set(topic, [...new Set(groups.get(topic)).add(label)]);
  return [...groups]
    .map(([topic, labels]) => ({ topic, labels }))
    .sort((a, b) => parseFloat(a.labels[0]) - parseFloat(b.labels[0]));
}

function capitalize(text: string): string {
  return text[0].toUpperCase() + text.slice(1);
}

/** «2.1, 2.2 и 2.3» */
function listOf(labels: string[]): string {
  return [labels.slice(0, -1).join(", "), labels.at(-1)].filter(Boolean).join(" и ");
}
