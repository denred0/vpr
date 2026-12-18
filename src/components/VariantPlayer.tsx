"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { isAnswered, isComplete, needsModel, type Task, type Variant } from "@/data/variants";
import { draftKey, finishDraft, isDone, isKept, loadDrafts, partsOf, saveDraft, useInBrowser, useOutdated, type Draft } from "@/lib/drafts";
import { materialFor } from "@/lib/material";
import type { Mode } from "@/lib/modes";
import { saveAttempt, saveGuestAttempt, type Attempt } from "@/lib/progress";
import { fetchReview } from "@/lib/review";
import { inNotebook, isChecking, isNotebook, startChecking } from "@/lib/russian";
import { resultOf } from "@/lib/solution";
import { DoorIcon, PencilIcon, StopwatchIcon } from "./icons";
import { ExamClock } from "./ExamClock";
import { LeaveGuard } from "./LeaveGuard";
import { Dots } from "./Dots";
import { MistakeReport } from "./MistakeReport";
import { checkedLabel, NotebookBreak, NotOpened, Outdated, PartBreak, Waiting } from "./PartBreak";
import { needsSupplies, StartDialog } from "./StartDialog";
import { markFor, SheetButtons, TaskSheet, TaskStrip, type TaskMark } from "./TaskSheet";
import { VariantResult } from "./VariantResult";
import styles from "./VariantPlayer.module.css";

/** Если страница молчала дольше, ученик отходил или телефон спал. Столько засчитываем, остальное считаем перерывом. */
const LONGEST_PAUSE = 5 * 60 * 1000;

/** signedIn — ученик вошёл. У гостя черновик не сохраняется, а результат потом видит только админ. */
type Props = { variant: Variant; mode: Mode; signedIn: boolean };

export function VariantPlayer(props: Props) {
  return props.signedIn ? <SavedPlayer {...props} /> : <GuestPlayer {...props} />;
}

/** Сначала берём из базы начатый вариант: его могли продолжить на другом устройстве. */
function SavedPlayer(props: Props) {
  const key = draftKey(props.variant, props.mode);
  const [opened, setOpened] = useState<{ draft?: Draft } | "failed">();
  useEffect(() => {
    let current = true;
    loadDrafts().then(
      (drafts) => current && setOpened({ draft: drafts[key] }),
      () => current && setOpened("failed"),
    );
    return () => {
      current = false;
    };
  }, [key]);
  if (opened === "failed") return <NotOpened />;
  if (!opened) return <div className={styles.page}><p className={`wrap ${styles.opening}`} role="status">Открываем вариант…</p></div>;
  return <Player {...props} inBrowser draft={opened.draft} />;
}

/** Время известно только в браузере, поэтому после загрузки страницы плеер собирается заново. */
function GuestPlayer(props: Props) {
  const inBrowser = useInBrowser();
  return <Player key={String(inBrowser)} {...props} inBrowser={inBrowser} />;
}

function Player({ variant, mode, signedIn, inBrowser, draft }: Props & { inBrowser: boolean; draft?: Draft }) {
  const { tasks } = variant;
  const outdated = useOutdated(variant, mode);
  const [index, setIndex] = useState(Math.min(draft?.index ?? 0, tasks.length - 1));
  const [answers, setAnswers] = useState(draft?.answers ?? {});
  const [solutions, setSolutions] = useState(draft?.solutions ?? {});
  const [checked, setChecked] = useState(draft?.checked ?? {});
  const [reviews, setReviews] = useState(draft?.reviews ?? {});
  /** Ждём ответа модели: про одно задание или про всю работу. */
  const [checking, setChecking] = useState<"task" | "work">();
  /** Пробную работу пишут по частям, в тренировке все задания вместе. */
  const parts = mode === "exam" ? partsOf(variant) : [{ from: 0, to: tasks.length, minutes: variant.minutes }];
  const [part, setPart] = useState(draft?.part ?? 0);
  const [spent, setSpent] = useState(draft?.spent ?? 0);
  const [resting, setResting] = useState(draft?.resting ?? false);
  const { from, to, minutes } = parts[part];
  const lastPart = part === parts.length - 1;
  /** В тренировке время не ограничено. */
  const limit = mode === "exam" ? minutes * 60 : Infinity;
  const [startedAt, setStartedAt] = useState(() => {
    if (draft && mode === "exam") return draft.startedAt;
    return Date.now() - (draft?.seconds ?? 0) * 1000;
  });
  const [seconds, setSeconds] = useState(() => Math.min(secondsSince(startedAt), limit));
  const [finished, setFinished] = useState<{ attempt: Attempt; timeUp: boolean; failed: boolean } | null>(null);
  /** Новый вариант начинается с окна про ручку и тетрадь, начатый — сразу. */
  const [ready, setReady] = useState(Boolean(draft) || !needsSupplies(variant));
  const heading = useRef<HTMLHeadingElement>(null);

  /** times — миллисекунды на каждое задание, away — перерывы. */
  const clock = useRef({ last: 0, away: 0, times: draft?.times ?? {} });

  function countTime() {
    const now = Date.now();
    const { last, away, times } = clock.current;
    const passed = last === 0 ? 0 : now - last;
    const counted = Math.min(passed, LONGEST_PAUSE);
    const { id } = tasks[index];
    clock.current = {
      last: now,
      away: away + passed - counted,
      // После проверки ученик читает разбор, это уже не решение.
      times: checked[id] ? times : { ...times, [id]: (times[id] ?? 0) + counted },
    };
  }

  const tick = useEffectEvent(() => {
    countTime();
    // В пробной работе перерывов нет: время идёт, как на ВПР.
    const elapsed = secondsSince(mode === "exam" ? startedAt : startedAt + clock.current.away);
    setSeconds(Math.min(elapsed, limit));
    if (elapsed >= limit) finishPart(limit);
  });

  useEffect(() => {
    if (!ready || finished || resting || checking || outdated || !inBrowser) return;
    // Первый раз сразу: время могло выйти, пока ученика не было.
    const first = setTimeout(() => tick());
    const timer = setInterval(() => tick(), 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [ready, finished, resting, checking, outdated, inBrowser]);

  const hasWork = [...Object.values(answers), ...Object.values(solutions)].some((text) => /[^;\s]/.test(text));

  const keep = useEffectEvent(() => {
    // Законченный вариант сервер удалит сам, когда до него дойдёт результат.
    if (!signedIn || !inBrowser || finished) return;
    // Первую часть русского пишут в тетради: на сайте ответов ещё нет, но часть уже закончена.
    saveDraft(variant, mode, hasWork || part > 0 ? { index, answers, solutions, checked, startedAt, seconds, times: clock.current.times, reviews, part, spent, resting } : null);
  });

  useEffect(() => keep(), [index, answers, solutions, checked, reviews, resting, finished]);

  // Черновик загружается уже после перехода, и страница вырастает: сами показываем вариант с начала.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  function goTo(next: number) {
    countTime();
    flushSync(() => setIndex(next));
    heading.current?.focus();
  }

  /** Закончилась часть: или перерыв перед следующей, или конец работы. */
  function finishPart(time = seconds) {
    if (lastPart) {
      void finish(time);
      return;
    }
    countTime();
    setSpent(spent + time);
    setPart(part + 1);
    setIndex(to);
    setResting(true);
    window.scrollTo({ top: 0 });
  }

  /** Время до кнопки «Всё готово» не считаем. */
  function start() {
    clock.current.last = 0;
    setStartedAt(Date.now());
    setSeconds(0);
    setReady(true);
  }

  function startPart() {
    clock.current.last = 0;
    setStartedAt(Date.now());
    setSeconds(0);
    setResting(false);
    window.scrollTo({ top: 0 });
  }

  async function finish(time: number) {
    countTime();
    const { times } = clock.current;
    const finishedAt = new Date(Math.min(Date.now(), startedAt + limit * 1000)).toISOString();
    const waiting = tasks.filter((task) => needsModel(task, answers[task.id]) && !reviews[task.id]);
    const found = { ...reviews };
    if (waiting.length > 0) {
      setChecking("work");
      window.scrollTo({ top: 0 });
      const results = await Promise.all(waiting.map((task) => fetchReview(variant, task, answers)));
      results.forEach((review, position) => {
        if (review) found[waiting[position].id] = review;
      });
      setReviews(found);
      setChecking(undefined);
    }
    const attempt: Attempt = {
      subject: variant.subject,
      variant: variant.number,
      mode,
      finishedAt,
      seconds: spent + time,
      results: tasks.map((task) => {
        const given = { answer: answers[task.id], solution: solutions[task.id], review: found[task.id] };
        const { points, outcome } = resultOf(task, given);
        return {
          topic: task.topic,
          correct: outcome === "right",
          answered: isAnswered(task, answers[task.id]),
          points,
          seconds: Math.round((times[task.id] ?? 0) / 1000),
          ...given,
          ...(outcome === "unchecked" && { unchecked: true }),
        };
      }),
    };
    setFinished({ attempt, timeUp: time >= limit, failed: false });
    if (signedIn) void save(attempt);
    else saveGuestAttempt(attempt);
    window.scrollTo({ top: 0 });
  }

  async function save(attempt: Attempt) {
    const saved = await finishDraft(variant, mode, (versions) => saveAttempt(attempt, versions));
    setFinished((now) => (now?.attempt === attempt ? { ...now, failed: !saved } : now));
  }

  function restart() {
    clock.current = { last: 0, away: 0, times: {} };
    setIndex(0);
    setAnswers({});
    setSolutions({});
    setChecked({});
    setReviews({});
    setPart(0);
    setSpent(0);
    setResting(false);
    setStartedAt(Date.now());
    setSeconds(0);
    setFinished(null);
    setReady(!needsSupplies(variant));
    window.scrollTo({ top: 0 });
  }

  const subjectHref = `/klass/4/${variant.subject}`;
  if (outdated) return <Outdated />;
  if (finished) {
    return (
      <VariantResult
        variant={variant}
        mode={mode}
        answers={answers}
        solutions={solutions}
        reviews={reviews}
        seconds={finished.attempt.seconds}
        failed={finished.failed}
        onSave={() => void save(finished.attempt)}
        timeUp={finished.timeUp}
        subjectHref={subjectHref}
        onRestart={restart}
      />
    );
  }

  const guard = hasWork && <LeaveGuard isKept={() => signedIn && isKept(variant, mode)} mode={mode} />;
  if (checking === "work") return <Waiting />;
  const toCheck = resting ? tasks.slice(0, from).filter(isNotebook).find((item) => !checked[item.id]) : undefined;
  if (toCheck) {
    const { id } = toCheck;
    const marks = isChecking(answers[id] ?? "") ? answers[id] : startChecking(toCheck);
    const close = (value: string) => {
      setAnswers({ ...answers, [id]: value });
      setChecked({ ...checked, [id]: true });
      window.scrollTo({ top: 0 });
    };
    return (
      <>
        {!signedIn && guard}
        <NotebookBreak
          key={id}
          task={toCheck}
          timeUp={spent >= parts.slice(0, part).reduce((sum, { minutes }) => sum + minutes * 60, 0)}
          value={marks}
          onChange={(value) => setAnswers({ ...answers, [id]: value })}
          onDone={() => close(marks.slice(1))}
          onSkip={() => close("")}
        />
      </>
    );
  }
  if (resting) {
    return (
      <>
        {!signedIn && guard}
        <PartBreak variant={variant} part={part} minutes={minutes} exitHref={signedIn ? subjectHref : undefined} onStart={startPart} />
      </>
    );
  }

  const shown = tasks.slice(from, to);
  const task = tasks[index];
  const answer = answers[task.id] ?? "";
  const solution = solutions[task.id] ?? "";
  const needsCheck = mode === "practice" && !checked[task.id];
  const showFeedback = mode === "practice" && Boolean(checked[task.id]);
  const isLast = index === to - 1;
  const done = shown.filter((item) => isDone(item, mode, { answers, checked })).length;
  const percent = Math.round((done / shown.length) * 100);
  const finishLabel = lastPart ? "Закончить" : "Закончить часть";
  const notebook = isNotebook(task) ? task : undefined;
  const selfCheck = isChecking(answer);
  /** В тренировке части идут подряд, но видно, где начинается другой день. */
  const nextPart = mode === "practice" ? partsOf(variant).findIndex((item) => item.from === index + 1) + 1 : 0;
  // Текущее задание не считаем: оно перед глазами, а подсказка про те, к которым надо вернуться.
  const unanswered = shown.filter((item) => item.id !== task.id && !isAnswered(item, answers[item.id])).length;

  function setAnswer(value: string) {
    // Проверяем то, что уже отправили.
    if (checking) return;
    setAnswers({ ...answers, [task.id]: value });
  }

  function markOf(item: Task): TaskMark {
    if (checked[item.id]) return markFor[resultOf(item, { answer: answers[item.id], solution: solutions[item.id], review: reviews[item.id] }).outcome];
    return isAnswered(item, answers[item.id]) ? "filled" : "empty";
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (needsCheck) {
      countTime();
      if (selfCheck) setAnswers({ ...answers, [task.id]: answer.slice(1) });
      if (needsModel(task, answer)) {
        setChecking("task");
        const review = await fetchReview(variant, task, answers);
        // Пока ждали, это был не ответ ученика, а наша проверка.
        clock.current.last = 0;
        if (review) setReviews((now) => ({ ...now, [task.id]: review }));
        setChecking(undefined);
      }
      setChecked((now) => ({ ...now, [task.id]: true }));
      return;
    }
    if (notebook && mode === "exam") setAnswers({ ...answers, [task.id]: inNotebook });
    if (isLast) finishPart();
    else goTo(index + 1);
  }

  /** В тетради всё готово: открываем верный ответ и вопросы. start: false — вернуться к заданию. */
  function checkNotebook(start: boolean) {
    flushSync(() => setAnswer(start && notebook ? startChecking(notebook) : ""));
    heading.current?.focus();
  }

  // После проверки фокус переходит сюда, чтобы идти дальше клавишей Enter.
  const nextButton = <button className="button primary" autoFocus={showFeedback}>{isLast ? finishLabel : nextPart ? `Начать часть ${nextPart}` : notebook && !answer ? "Записано, дальше" : "Дальше"}</button>;

  return (
    <div className={styles.page}>
      {guard}
      {!ready && inBrowser && <StartDialog variant={variant} mode={mode} onReady={start} />}
      <div className={`wrap ${styles.inner}`} data-wide={(variant.reading || variant.texts) && ""}>
        <div className={styles.top}>
          <div className={styles.progress}>
            <Link href={subjectHref} className={styles.exit}><DoorIcon /> Выйти</Link>
            <div className={styles.name}>
              <p>Вариант {variant.number}{parts.length > 1 && `, часть ${part + 1}`}</p>
              <p>{mode === "exam" ? <><StopwatchIcon /> Пробная работа</> : <><PencilIcon /> Тренировка</>}</p>
            </div>
            <div
              className={styles.ruler}
              style={{ "--tasks": shown.length, "--done": done } as React.CSSProperties}
              role="progressbar"
              aria-label="Пройдено заданий"
              aria-valuemin={0}
              aria-valuemax={shown.length}
              aria-valuenow={done}
              aria-valuetext={`${done} из ${shown.length}`}
            />
            <p className={styles.percent}>Пройдено {percent}%</p>
          </div>
          {mode === "exam" && (
            <div className={styles.side}>
              <ExamClock left={limit - seconds} total={limit} />
            </div>
          )}
        </div>

        <TaskStrip tasks={shown} parts={mode === "practice" ? partsOf(variant) : undefined} index={index - from} markOf={markOf} onSelect={(position) => goTo(from + position)} />

        <TaskSheet
          task={task}
          answer={answer}
          solution={solution}
          review={reviews[task.id]}
          material={materialFor(variant, task, mode)}
          revealed={showFeedback}
          practice={mode === "practice"}
          heading={heading}
          onAnswer={setAnswer}
          onSolution={(value) => setSolutions({ ...solutions, [task.id]: value })}
          onSubmit={submit}
          actions={
            needsCheck ? (
              <>
                {selfCheck && <button type="button" className="button" onClick={() => checkNotebook(false)}>{task.kind === "dictation" ? "Вернуться к диктанту" : "Вернуться к заданию"}</button>}
                {notebook && !selfCheck ? (
                  <button key="compare" type="button" className="button primary" onClick={() => checkNotebook(true)}>Проверить</button>
                ) : (
                  <button key="check" className="button primary" aria-busy={checking !== undefined} disabled={checking !== undefined || !isAnswered(task, answer) || !isComplete(task, answer)}>
                    {checking ? <>Проверяем<Dots /></> : notebook ? checkedLabel(notebook, answer) : "Проверить"}
                  </button>
                )}
                {!selfCheck && (
                  <button type="button" className={styles.skip} disabled={checking !== undefined} onClick={() => (isLast ? finishPart() : goTo(index + 1))}>
                    {isLast ? finishLabel : "Пропустить"}
                  </button>
                )}
              </>
            ) : (
              mode === "exam" && nextButton
            )
          }
        >
          {showFeedback && <SheetButtons>{nextButton}</SheetButtons>}
          {isLast && unanswered > 0 && (
            <p className={styles.note}>Заданий без ответа: {unanswered}. К ним можно вернуться по номерам сверху.</p>
          )}
        </TaskSheet>
        <MistakeReport key={task.id} variant={variant} task={task} />
      </div>
    </div>
  );
}

function secondsSince(moment: number): number {
  return Math.floor((Date.now() - moment) / 1000);
}
