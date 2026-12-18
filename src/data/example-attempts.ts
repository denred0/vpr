import type { Attempt } from "@/lib/progress";
import type { SubjectId } from "./catalog";
import { rightAnswerOf } from "@/lib/russian";
import { resultOf } from "@/lib/solution";
import { rightWorldAnswer } from "@/lib/world";
import { findVariant, isRussian, isWorld, maxPoints, mirrorPattern, needsModel, type Review, type Task } from "./variants";

const DAY = 24 * 60 * 60 * 1000;

/** Для предметов, вариантов которых ещё нет, темы придуманы. */
const exampleTopics: Partial<Record<SubjectId, string[]>> = {
  russkiy: ["Диктант", "Однородные члены", "Разбор предложения", "Ударение", "Звуки и буквы", "Орфограммы", "Основная мысль", "План текста", "Вопрос к тексту", "Значение слова", "Синонимы и антонимы", "Состав слова", "Части речи", "Формы прилагательного", "Пословицы"],
};

type Example = {
  subject: SubjectId;
  variant: number;
  daysAgo: number;
  mode: Attempt["mode"];
  minutes: number;
  /** Какие по счёту задания решены с ошибкой и какие пропущены. */
  wrong: number[];
  empty?: number[];
};

const examples: Example[] = [
  { subject: "matematika", variant: 1, daysAgo: 47, mode: "practice", minutes: 58, wrong: [3, 4, 5, 6, 8, 10], empty: [11, 13] },
  { subject: "matematika", variant: 2, daysAgo: 39, mode: "practice", minutes: 54, wrong: [5, 6, 10, 13], empty: [11] },
  { subject: "russkiy", variant: 1, daysAgo: 37, mode: "practice", minutes: 74, wrong: [2, 4, 8, 14] },
  { subject: "matematika", variant: 3, daysAgo: 30, mode: "exam", minutes: 45, wrong: [6, 10], empty: [12, 13] },
  { subject: "okruzhayushchiy-mir", variant: 1, daysAgo: 24, mode: "practice", minutes: 31, wrong: [2, 6, 9, 15] },
  { subject: "matematika", variant: 4, daysAgo: 22, mode: "practice", minutes: 47, wrong: [4, 6, 13] },
  { subject: "russkiy", variant: 2, daysAgo: 16, mode: "practice", minutes: 70, wrong: [4, 8] },
  { subject: "matematika", variant: 5, daysAgo: 9, mode: "practice", minutes: 43, wrong: [6, 13] },
  { subject: "russkiy", variant: 3, daysAgo: 8, mode: "exam", minutes: 66, wrong: [4] },
  { subject: "matematika", variant: 6, daysAgo: 2, mode: "exam", minutes: 39, wrong: [13] },
];

function rightAnswer(task: Task): string {
  if (task.kind === "pattern") return mirrorPattern(task);
  if (isRussian(task)) return rightAnswerOf(task);
  if (isWorld(task)) return rightWorldAnswer(task);
  return task.kind === "number" ? task.fields.map((field) => field.answer).join(";") : task.answer;
}

function wrongAnswer(task: Task): string {
  const right = rightAnswer(task);
  switch (task.kind) {
    case "number":
      return task.fields.map((field, index) => field.answer + (index === 0 ? 10 : 0)).join(";");
    case "choice":
      return task.options.find((option) => option !== right) ?? "";
    case "word":
      return [...right].reverse().join("");
    case "pattern":
      return right.replace(/[#.]/, (cell) => (cell === "#" ? "." : "#"));
    case "dictation":
      return "3;1";
    case "sentence":
      return right.split("\n")[0];
    case "stress":
      return right.replace(/^\d+/, "0");
    case "morphemes":
      return right.replace("|", "");
    case "adjective":
      return right.replace(/[^;]+$/, "именительный");
    case "digits":
      return right.length > 1 ? right[0] : String((Number(right) % task.options.length) + 1);
    case "map":
      return right.replace(task.name, "Африка");
    case "animals":
      return right.replace(/[а-яё]+/, "");
    case "chain":
      return [...right].reverse().join("");
    case "body":
      return right.replace(/[^;]+$/, "10,10");
    case "compare":
      return right.replaceAll("d", "s");
    case "century":
      return task.centuries[0];
    case "match":
    case "order":
    case "quiz":
      // Первые две цифры меняются местами.
      return right.replace(/^(\d);(\d)/, "$2;$1");
    case "region":
      return "Нижний Новгород";
    case "form":
      return right.replace(/^[^;]+/, "");
    case "free":
      return right.split("\n")[0];
  }
}

/** Будто модель уже прочитала ответ. */
function exampleReview(task: Task, correct: boolean): Review {
  return correct
    ? { points: maxPoints(task), comment: "Ответ точный и понятный.", mistakes: [] }
    : { points: 0, comment: "Ответ неполный. Перечитай задание и добавь то, чего не хватает.", mistakes: [] };
}

/** Вычисления из нашего разбора, будто их записал ученик. */
function exampleSolution({ explanation = "" }: Task): string {
  return explanation.split(/(?<=\.)\s/).filter((sentence) => sentence.includes("=")).join("\n") || explanation;
}

/** Придуманные попытки для кнопки «Показать пример». Даты отсчитываем от сегодня, чтобы пример не старел. */
export function exampleAttempts(): Attempt[] {
  return examples.map(({ subject, variant, daysAgo, mode, minutes, wrong, empty = [] }) => {
    const tasks = findVariant(subject, variant)?.tasks;
    const topics = tasks?.map((task) => task.topic) ?? exampleTopics[subject] ?? [];
    // К концу работы задания сложнее, на пропущенные время почти не уходит.
    const weights = topics.map((_, index) => (empty.includes(index + 1) ? 0.1 : 1 + index * 0.22 + ((index * 7) % 5) * 0.3));
    const whole = weights.reduce((sum, weight) => sum + weight, 0);
    return {
      subject,
      variant,
      mode,
      finishedAt: new Date(Date.now() - daysAgo * DAY).toISOString(),
      seconds: minutes * 60,
      results: topics.map((topic, index) => {
        const answered = !empty.includes(index + 1);
        const correct = answered && !wrong.includes(index + 1);
        const result = { topic, correct, answered, seconds: Math.round((weights[index] / whole) * minutes * 60) };
        const task = tasks?.[index];
        if (!task || !answered) return result;
        const answer = correct ? rightAnswer(task) : wrongAnswer(task);
        const solution = correct && task.needsSolution ? exampleSolution(task) : "";
        const review = needsModel(task, answer) ? exampleReview(task, correct) : undefined;
        return { ...result, answer, solution, points: resultOf(task, { answer, solution, review }).points, ...(review && { review }) };
      }),
    };
  });
}
