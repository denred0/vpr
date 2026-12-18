import type { SubjectId } from "../data/catalog";
import { findVariant, maxPoints, type Task } from "../data/variants.ts";
import { markOf, markScales } from "./marks.ts";
import type { Attempt, TaskResult } from "./progress";
import type { Outcome } from "./solution";

/** Баллы попытки. Раньше их не сохраняли: тогда верный ответ даёт полный балл. */
export function pointsOf(attempt: Attempt): number | undefined {
  const tasks = findVariant(attempt.subject, attempt.variant)?.tasks;
  if (!tasks || !markScales[attempt.subject]) return;
  return attempt.results.reduce((sum, { points, correct }, index) => sum + (points ?? (correct ? maxPoints(tasks[index]) : 0)), 0);
}

/** Оценка за баллы попытки. Её нет, если для предмета мы не нашли перевода баллов. */
export function markFor({ subject }: Attempt, points?: number): number | undefined {
  const scale = markScales[subject];
  return points === undefined || !scale ? undefined : markOf(points, scale).current.mark;
}

/** Ответы стали сохранять не сразу: открыть можно только попытку, где они есть. */
export function hasAnswers(attempt: Attempt): boolean {
  return attempt.results.every(({ answered, answer }) => answered === false || (answered && answer !== undefined));
}

export function totalPoints(attempt: Attempt): number {
  return (findVariant(attempt.subject, attempt.variant)?.tasks ?? []).reduce((sum, task) => sum + maxPoints(task), 0);
}

/**
 * Вклад одного ответа в долю верных. По русскому за задание дают до 7 баллов, поэтому считаем баллы,
 * по математике верный ответ или есть, или нет. Непроверенные ответы не считаем.
 */
function creditOf({ correct, points = 0, unchecked }: TaskResult, task?: Task): { right: number; total: number } {
  if (unchecked) return { right: 0, total: 0 };
  return task?.points === undefined ? { right: correct ? 1 : 0, total: 1 } : { right: correct ? task.points : points, total: task.points };
}

function withTasks(attempts: Attempt[]): { result: TaskResult; task?: Task }[] {
  return attempts.flatMap(({ subject, variant, results }) => {
    const tasks = findVariant(subject, variant)?.tasks;
    return results.map((result, index) => ({ result, task: tasks?.[index] }));
  });
}

function sumCredits(answers: { result: TaskResult; task?: Task }[]): { right: number; total: number } {
  return answers.reduce(
    (sum, { result, task }) => {
      const { right, total } = creditOf(result, task);
      return { right: sum.right + right, total: sum.total + total };
    },
    { right: 0, total: 0 },
  );
}

export function rightShare(attempts: Attempt[]): number {
  const { right, total } = sumCredits(withTasks(attempts));
  return total === 0 ? 0 : Math.round((right / total) * 100);
}

export function totalSeconds(attempts: Attempt[]): number {
  return attempts.reduce((sum, attempt) => sum + attempt.seconds, 0);
}

export function countVariants(attempts: Attempt[]): number {
  return new Set(attempts.map(({ subject, variant }) => `${subject}/${variant}`)).size;
}

/** Предметы, по которым есть результаты, в порядке первой попытки. */
export function subjectsOf(attempts: Attempt[]): SubjectId[] {
  return [...new Set(attempts.map((attempt) => attempt.subject))];
}

function groupByTopic(attempts: Attempt[]): [topic: string, answers: { result: TaskResult; task?: Task }[]][] {
  const groups = new Map<string, { result: TaskResult; task?: Task }[]>();
  for (const answer of withTasks(attempts)) groups.set(answer.result.topic, [...(groups.get(answer.result.topic) ?? []), answer]);
  return [...groups];
}

/** Сначала то, что получается хуже. */
export function topicResults(attempts: Attempt[]): { topic: string; right: number; total: number }[] {
  return groupByTopic(attempts)
    .map(([topic, answers]) => ({ topic, ...sumCredits(answers) }))
    .filter(({ total }) => total > 0)
    .sort((a, b) => a.right / a.total - b.right / b.total);
}

/** Темы этого предмета считаем в баллах, а не в верных ответах. */
export function countsPoints({ subject, variant }: Attempt): boolean {
  return findVariant(subject, variant)?.tasks[0].points !== undefined;
}

/** Среднее время на задание по темам, сначала самые долгие. Пропущенные задания не считаем: на них почти не тратят времени. */
export function topicTimes(attempts: Attempt[]): { topic: string; seconds: number }[] {
  return groupByTopic(attempts)
    .map(([topic, answers]) => {
      const times = answers.flatMap(({ result: { answered, seconds } }) => (answered && seconds !== undefined ? [seconds] : []));
      return { topic, times };
    })
    .filter(({ times }) => times.length > 0)
    .map(({ topic, times }) => ({ topic, seconds: Math.round(times.reduce((sum, time) => sum + time, 0) / times.length) }))
    .sort((a, b) => b.seconds - a.seconds);
}

export function outcomeOf({ correct, answered, points = 0, unchecked }: TaskResult): Outcome {
  if (correct) return "right";
  if (answered === false) return "empty";
  if (unchecked) return "unchecked";
  return points > 0 ? "partial" : "wrong";
}

/** Тема посреди фразы: строчная только первая буква, «История России» остаётся с большой «Р». */
export const topicInText = (topic: string) => topic.charAt(0).toLowerCase() + topic.slice(1);

/** Строка на каждый номер задания, в ней исход каждой попытки. Темы одного номера могут меняться от варианта к варианту. */
export function taskMap(attempts: Attempt[]): { label: string; topics: string; outcomes: (Outcome | undefined)[] }[] {
  const tasks = findVariant(attempts[0].subject, attempts[0].variant)?.tasks;
  const size = Math.max(...attempts.map((attempt) => attempt.results.length));
  return Array.from({ length: size }, (_, index) => {
    const results = attempts.map((attempt) => attempt.results.at(index));
    const topics = [...new Set(results.flatMap((result) => result?.topic ?? []))].map((topic, place) => (place === 0 ? topic : topicInText(topic))).join(", ");
    return {
      label: tasks?.[index]?.label ?? String(index + 1),
      topics,
      outcomes: results.map((result) => result && outcomeOf(result)),
    };
  });
}
