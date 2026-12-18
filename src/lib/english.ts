import type { FormTask, QuizTask } from "../data/variants.ts";

// Проверка заданий по английскому. Критерии — по образцу ВПР-2027, см. docs/vpr-angliyskiy-4.md.

/** Буквы вопросов латинские, как на ВПР. */
export const quizLetters = ["A", "B", "C", "D", "E"];

/** Пункт разбора: «A — 3: бабушка говорит…». */
export type QuizNote = { letter: string; digit: string; text: string };

/** Разбор вопросов по буквам. В данных он одной строкой: «A — 3: …. B — 2: …». */
export function quizNotes(task: QuizTask): QuizNote[] {
  return task.explanation
    .split(/(?=\b[A-E] — \d: )/)
    .map((piece) => piece.trim().match(/^([A-E]) — (\d): ([\s\S]+)$/))
    .filter((match) => match !== null)
    .map(([, letter, digit, text]) => ({ letter, digit, text: text[0].toUpperCase() + text.slice(1) }));
}

/** Ответ на вопросы: номера через «;», по одному на букву. */
export function checkQuiz(task: QuizTask, answer: string): boolean[] {
  const parts = answer.split(";");
  return task.questions.map((_, index) => (parts[index] ?? "").trim() === task.answer[index]);
}

/**
 * Пункт анкеты. spelling — смысл верный, но слово написано с ошибкой: за содержание балл есть, а в орфографии это ошибка.
 * number — записано цифрами, words — больше одного слова: так по условию нельзя.
 */
export type FieldMark = "right" | "spelling" | "wrong" | "number" | "words" | "empty";

export type FormCheck = {
  marks: FieldMark[];
  /** К1: сколько пунктов заполнено по смыслу верно. */
  content: number;
  /** Сколько слов с орфографическими ошибками. */
  spelling: number;
  /** К2: 0–2 ошибки — 2 балла, 3–4 — 1, больше — 0. Если по К1 ноль, то и здесь ноль. */
  language: number;
  points: number;
};

export function checkForm(task: FormTask, answer: string): FormCheck {
  const parts = answer.split(";");
  const marks = task.fields.map((field, index) => markField(parts[index] ?? "", field.answers, field.not));
  const content = marks.filter((mark) => mark === "right" || mark === "spelling").length;
  const spelling = marks.filter((mark) => mark === "spelling").length;
  const language = content === 0 ? 0 : spelling <= 2 ? 2 : spelling <= 4 ? 1 : 0;
  return { marks, content, spelling, language, points: content + language };
}

/** Артикль и точку в конце ошибкой не считаем. Регистр важен: в ключе ВПР «Russia» только с большой буквы. */
export function markField(written: string, answers: string[], not: string[] = []): FieldMark {
  const word = written.trim().replace(/^(a|an|the)\s+/i, "").replace(/[.,!]+$/, "");
  if (!word) return "empty";
  if (answers.includes(word)) return "right";
  if (/\d/.test(word)) return "number";
  if (/\s/.test(word)) return "words";
  const lower = word.toLowerCase();
  if (not.some((other) => other.toLowerCase() === lower)) return "wrong";
  const close = answers.some((right) => typos(lower, right.toLowerCase()) <= allowedTypos(right));
  return close ? "spelling" : "wrong";
}

/** Сколько опечаток ещё считаем тем же словом: в коротком слове одна, в длинном две. В слове из двух букв ни одной. */
function allowedTypos(word: string): number {
  return word.length >= 6 ? 2 : word.length >= 3 ? 1 : 0;
}

/**
 * Расстояние между словами: вставка, удаление, замена буквы и перестановка соседних букв считаются за одну опечатку.
 * distance из russian.ts перестановку считает за две, а дети часто путают порядок букв: «frist».
 */
function typos(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const change = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + change);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
    }
  }
  return rows[a.length][b.length];
}
