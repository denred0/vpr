import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { findSubject } from "@/data/catalog";
import { maxPoints, type Review, type Task, type Variant } from "@/data/variants";
import checks from "@/images/checks.webp";
import sprout from "@/images/sprout.webp";
import trophy from "@/images/trophy.webp";
import { markOf, markScales, plural, type Scale } from "@/lib/marks";
import { partsOf } from "@/lib/drafts";
import { materialFor } from "@/lib/material";
import { modeSlugs, type Mode } from "@/lib/modes";
import { topicInText } from "@/lib/stats";
import { formatTime } from "@/lib/progress";
import { resultOf, surePoints, type Outcome } from "@/lib/solution";
import { MistakeReport } from "./MistakeReport";
import { markFor, SheetButtons, TaskSheet, TaskStrip } from "./TaskSheet";
import { CalendarIcon, ClockIcon, PencilIcon, SheetIcon, StopwatchIcon } from "./icons";
import styles from "./VariantResult.module.css";

type Props = {
  variant: Variant;
  mode: Mode;
  answers: Record<string, string>;
  solutions: Record<string, string>;
  reviews: Record<string, Review>;
  seconds: number;
  subjectHref: string;
} & (JustFinished | Past);

type JustFinished = {
  past?: undefined;
  /** Результат не дошёл до базы. */
  failed: boolean;
  onSave: () => void;
  /** Работа закончилась сама, потому что вышло время. */
  timeUp: boolean;
  onRestart: () => void;
};

/** Старая попытка, открытая из результатов: только посмотреть. own — её смотрит сам ученик. */
type Past = { past: { day: string; back: Back; own: boolean } };
export type Back = { href: string; label: string };

export function VariantResult(props: Props) {
  const { variant, mode, answers, solutions, reviews, seconds, subjectHref } = props;
  const { tasks } = variant;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  const resultFor = (task: Task) => resultOf(task, { answer: answers[task.id], solution: solutions[task.id], review: reviews[task.id] });
  const outcomeOf = (task: Task) => resultFor(task).outcome;
  const withOutcome = (outcome: Outcome) => tasks.filter((task) => outcomeOf(task) === outcome);
  const right = withOutcome("right");
  const partial = withOutcome("partial");
  const wrong = withOutcome("wrong");
  const empty = withOutcome("empty");
  const unchecked = withOutcome("unchecked");
  /** Сначала красные, потом оранжевые. */
  const problems = [...wrong, ...partial, ...empty, ...unchecked];
  const reviewTitle = wrong.length + partial.length > 0 ? "Разбор ошибок" : "Решения";
  const scale = markScales[variant.subject];
  /** Родитель подходит к экрану позже и должен сразу понять, по какому предмету результат. */
  const subject = findSubject(variant.subject);

  /** Админу, который смотрит чужую попытку, сообщать некому. */
  const canReport = !props.past || props.past.own;

  const opened = useRef<HTMLHeadingElement>(null);
  /** Что открыто под номерами: все ошибки подряд или одно задание. Сначала ничего, чтобы не мешать сводке. */
  const [shown, setShown] = useState<"problems" | number | null>(null);

  const sheetFor = (task: Task) => ({
    task,
    answer: answers[task.id] ?? "",
    solution: solutions[task.id] ?? "",
    review: reviews[task.id],
    material: materialFor(variant, task),
    revealed: true,
    level: 3 as const,
  });

  /** Номера остаются на экране, если задание под ними и так видно. */
  function show(next: number) {
    flushSync(() => setShown(next));
    opened.current?.scrollIntoView({ block: "nearest" });
  }

  function goTo(next: number) {
    flushSync(() => setShown(next));
    opened.current?.scrollIntoView();
    opened.current?.focus({ preventScroll: true });
  }

  function showProblems() {
    flushSync(() => setShown("problems"));
    opened.current?.scrollIntoView();
    opened.current?.focus({ preventScroll: true });
  }

  return (
    <div className={styles.page}>
      <div className={`wrap ${styles.inner}`} data-wide={(variant.reading || variant.texts) && ""}>
          {props.past && <Link href={props.past.back.href} className={styles.back}>{props.past.back.label}</Link>}
          <div className={styles.sheet}>
            {subject && (
              <p className={styles.subject}>
                <Image src={subject.image} alt="" sizes="56px" loading="eager" className={styles.subjectPicture} />
                {subject.name}
              </p>
            )}
            <div className={styles.summary} data-after-subject={subject && ""}>
              <div>
                <ul className={styles.facts}>
                  <li><SheetIcon />Вариант {variant.number}</li>
                  <li>{mode === "exam" ? <><StopwatchIcon />Пробная работа</> : <><PencilIcon />Тренировка</>}</li>
                  {props.past && <li><CalendarIcon />{props.past.day}</li>}
                  <li><ClockIcon /><span className={styles.hidden}>Время </span>{formatTime(seconds)}{mode === "exam" && ` из ${formatTime(variant.minutes * 60)}`}</li>
                </ul>
                <h1 ref={heading} tabIndex={-1}>Верно {right.length} из {tasks.length}</h1>
                {!props.past && props.timeUp && <p className={styles.timeUp}>Время вышло, и работа закончилась. Все записанные ответы засчитаны.</p>}
                <p className={styles.advice}>{adviceFor(right, [...wrong, ...partial], empty, unchecked)}</p>
                <ul className={styles.legend}>
                  {right.length > 0 && <li data-outcome="right">Верно: {right.length}</li>}
                  {partial.length > 0 && <li data-outcome="partial">Частично: {partial.length}</li>}
                  {wrong.length > 0 && <li data-outcome="wrong">С ошибкой: {wrong.length}</li>}
                  {empty.length > 0 && <li data-outcome="empty">Без ответа: {empty.length}</li>}
                  {unchecked.length > 0 && <li data-outcome="unchecked">Не проверено: {unchecked.length}</li>}
                </ul>
              </div>
              <Image src={pictureFor(right.length / tasks.length)} alt="" loading="eager" sizes="200px" className={styles.picture} />
            </div>

            {scale && <Points tasks={tasks} answers={answers} solutions={solutions} resultFor={resultFor} scale={scale} />}

            <div className={styles.actions}>
              {problems.length > 0 ? (
                <>
                  <button type="button" className="button primary" onClick={showProblems}>
                    {wrong.length + partial.length > 0 ? "Разобрать ошибки" : "Посмотреть решения"}
                  </button>
                  {props.past ? props.past.own && (
                    <Link className="button" href={`${subjectHref}/variant/${variant.number}/${modeSlugs[mode]}`}>Решить ещё раз</Link>
                  ) : (
                    <button type="button" className="button" onClick={props.onRestart}>Решить заново</button>
                  )}
                  {(!props.past || props.past.own) && <Link href={subjectHref}>Все варианты</Link>}
                </>
              ) : (
                (!props.past || props.past.own) && <Link className="button primary" href={subjectHref}>Выбрать другой вариант</Link>
              )}
              {!props.past && <Link href="/kabinet">Мои результаты</Link>}
            </div>
            {!props.past && props.failed && (
              <div className={styles.unsaved} role="alert">
                <p>Результат не сохранился. Проверь интернет и попробуй ещё раз.</p>
                <button type="button" className="button" onClick={props.onSave}>Сохранить</button>
              </div>
            )}
          </div>

        <section className={styles.review} aria-labelledby="razbor">
          <h2 id="razbor">Просмотр заданий</h2>
          <p>Нажми на номер: откроются задание, ответ и разбор.</p>
          <TaskStrip tasks={tasks} parts={partsOf(variant)} index={typeof shown === "number" ? shown : -1} markOf={(item) => markFor[outcomeOf(item)]} onSelect={show} />
          {shown === "problems" && (
            <>
              <h2 ref={opened} tabIndex={-1} className={styles.listTitle}>{reviewTitle}</h2>
              {wrong.length > 0 && partial.length > 0 && <p>Сначала задания с ошибкой, потом те, где баллы неполные.</p>}
              {problems.map((task) => (
                <div key={task.id}>
                  <TaskSheet {...sheetFor(task)} />
                  {canReport && <MistakeReport variant={variant} task={task} />}
                </div>
              ))}
            </>
          )}
          {typeof shown === "number" && (
            <>
              <TaskSheet {...sheetFor(tasks[shown])} heading={opened}>
                <SheetButtons>
                  {shown > 0 && <button type="button" className="button" onClick={() => goTo(shown - 1)}>Задание {tasks[shown - 1].label}</button>}
                  {shown < tasks.length - 1 && <button type="button" className="button" onClick={() => goTo(shown + 1)}>Задание {tasks[shown + 1].label}</button>}
                </SheetButtons>
              </TaskSheet>
              {canReport && <MistakeReport key={tasks[shown].id} variant={variant} task={tasks[shown]} />}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

/** Баллы ВПР на линейке: деление — один балл, под ней границы оценок. */
function Points({ tasks, answers, solutions, resultFor, scale: marks }: { tasks: Task[]; resultFor: (task: Task) => ReturnType<typeof resultOf>; scale: Scale } & Pick<Props, "answers" | "solutions">) {
  const sum = (count: (task: Task) => number) => tasks.reduce((total, task) => total + count(task), 0);
  const total = sum(maxPoints);
  const points = sum((task) => resultFor(task).points);
  const { current, next } = markOf(points, marks);
  const unchecked = tasks.filter((task) => resultFor(task).assumed);
  const unseen = tasks.filter((task) => resultFor(task).outcome === "unchecked");
  const sure = sum((task) => surePoints(task, answers[task.id], solutions[task.id]));
  return (
    <div className={styles.points}>
      <div className={styles.pointsHead}>
        <h2>{plural(points, "балл", "балла", "баллов")} из {total}</h2>
        <p>
          {/* Двойку словами не называем: ребёнку полезнее знать, сколько осталось до тройки. */}
          {current.mark > 2 && `На ВПР это примерно «${current.mark}». `}
          {next && `До «${next.mark}» не хватает ${plural(next.from - points, "балла", "баллов", "баллов")}.`}
        </p>
      </div>
      <div className={styles.scale} style={{ "--points": points, "--total": total } as React.CSSProperties} aria-hidden="true">
        <div className={styles.ruler} />
        <ol>
          {marks.map(({ mark, from }, index) => (
            <li key={mark} style={{ flexGrow: (marks[index + 1]?.from ?? total) - from }} data-current={mark === current.mark}>
              «{mark}»
              <span>{from}–{(marks[index + 1]?.from ?? total + 1) - 1}</span>
            </li>
          ))}
        </ol>
      </div>
      {unchecked.length > 0 && (
        <p className={styles.caution}>
          {unchecked.length === 1 ? "Решение в задании" : "Решения в заданиях"} {listLabels(unchecked.map((task) => task.label))} мы не проверили и посчитали {unchecked.length === 1 ? "верным. Без него" : "верными. Без них"} на ВПР будет {plural(sure, "балл", "балла", "баллов")}.
        </p>
      )}
      {unseen.length > 0 && (
        <p className={styles.caution}>
          {unseen.length === 1 ? "Задание" : "Задания"} {listLabels(unseen.map((task) => task.label))} проверить не получилось. Сравни {unseen.length === 1 ? "ответ с образцом" : "ответы с образцами"}: там можно добавить ещё до {plural(unseen.reduce((total, task) => total + maxPoints(task), 0), "балла", "баллов", "баллов")}.
        </p>
      )}
    </div>
  );
}

/** Почти всё верно — кубок, больше половины — тетрадь с галочками, иначе росток: знания растут. */
function pictureFor(share: number) {
  if (share >= 0.85) return trophy;
  return share >= 0.5 ? checks : sprout;
}

function adviceFor(right: Task[], wrong: Task[], empty: Task[], unchecked: Task[]): string {
  if (unchecked.length > 0 && wrong.length + empty.length === 0) return "Ошибок не нашли. Осталось сравнить с образцом ответы, которые не проверились.";
  if (wrong.length + empty.length === 0) return "Ни одной ошибки. Можно браться за следующий вариант.";
  if (right.length + wrong.length + unchecked.length === 0) return "Ответов пока нет. Начни с первых заданий, они самые простые.";
  const topics = [...new Set([...wrong, ...empty].map((task) => topicInText(task.topic)))];
  if (topics.length <= 3) return `Стоит повторить: ${topics.join(", ")}.`;
  return `Начни повторять с этих тем: ${topics.slice(0, 3).join(", ")}.`;
}

function listLabels(labels: string[]): string {
  return labels.length === 1 ? labels[0] : `${labels.slice(0, -1).join(", ")} и ${labels.at(-1)}`;
}
