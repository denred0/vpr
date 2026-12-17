import type { AdjectiveTask, DictationTask, MorphemesTask, RussianTask, SentenceTask, SpeechPart, StressTask, Task } from "../data/variants.ts";

/**
 * Проверка заданий по русскому языку, для которых хватает программы.
 * Баллы по системе оценивания ВПР-2027, см. docs/vpr-russkiy-4.md.
 */

export function readWords(text: string): string[] {
  return text.match(/[а-яёa-z0-9]+(?:-[а-яёa-z0-9]+)*/gi) ?? [];
}

const fold = (word: string) => word.toLowerCase().replaceAll("ё", "е");

/** Сколько букв надо поменять, чтобы из одного слова получить другое. */
export function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

// Диктант и предложения с разбором пишут в тетради, а потом проверяют себя сами.
// Пока проверяют, впереди ответа стоит «?».

/** Всё уже в тетради, но ещё не проверено. */
export const inNotebook = "written";

export function isNotebook(task: Task): task is DictationTask | SentenceTask {
  return task.kind === "dictation" || task.kind === "sentence";
}

export function startChecking(task: DictationTask | SentenceTask): string {
  return task.kind === "dictation" ? "?0;0" : "?;;0;0";
}

export const isChecking = (answer: string) => answer.startsWith("?");

/** Ученик ответил на все вопросы о своей работе. */
export function isChecked(task: DictationTask | SentenceTask, answer: string): boolean {
  return (task.kind === "dictation" ? /^\d+;\d+$/ : /^(n;|y;[yn]);\d+;\d+$/).test(answer);
}

// Диктант. Ответ: «2;1», ошибок в словах и в знаках.

export function dictationText({ title, sentences }: DictationTask): string {
  return `${title}\n${sentences.join(" ")}`;
}

export function checkDictation(answer: string) {
  const [spelling, punctuation] = /^\??\d+;\d+$/.test(answer) ? answer.replace("?", "").split(";").map(Number) : [0, 0];
  const literacy = spelling === 0 ? 4 : spelling <= 2 ? 3 : spelling <= 4 ? 2 : spelling === 5 ? 1 : 0;
  return { spelling, punctuation, literacy, marks: Math.max(0, 3 - punctuation) };
}

// Предложение с разбором. Ответ: «y;n;1;0». То ли предложение выписано, так ли подчёркнуто, сколько ошибок.
// Ошибки: в словах и в знаках, а когда просят части речи, то слова с неверной частью речи, второе число не нужно.

export type SentenceMarks = { same?: boolean; underlined?: boolean; mistakes: number; punctuation: number };

export function readSentence(answer: string): SentenceMarks {
  const [same, underlined, mistakes, punctuation] = answer.replace("?", "").split(";");
  const yes = (value?: string) => (value === "y" ? true : value === "n" ? false : undefined);
  return { same: yes(same), underlined: yes(underlined), mistakes: Number(mistakes) || 0, punctuation: Number(punctuation) || 0 };
}

export function writeSentence({ same, underlined, mistakes, punctuation }: SentenceMarks): string {
  const letter = (value?: boolean) => (value === undefined ? "" : value ? "y" : "n");
  return same === false ? "n;;0;0" : [letter(same), letter(underlined), mistakes, punctuation].join(";");
}

export function pointsForSentence(task: SentenceTask, answer: string): number {
  const { same, underlined, mistakes, punctuation } = readSentence(answer);
  if (!same) return 0;
  if (task.ask === "parse") return (underlined ? 1 : 0) + Math.max(0, 3 - mistakes);
  if (!underlined) return 0;
  const all = mistakes + punctuation;
  return all === 0 ? 3 : all === 1 ? 2 : (mistakes <= 2 && punctuation <= 1) || (mistakes === 0 && punctuation === 2) ? 1 : 0;
}

/** Помета слова при разборе. */
export type WordNote = { role?: "subject" | "predicate"; speech?: SpeechPart };

/** Пометы, которые должны стоять у слов. */
export function rightNotes(task: SentenceTask): WordNote[] {
  return readWords(task.sentence).map((text, index) => {
    if (task.ask === "homogeneous") return task.words.includes(text) ? { role: task.role } : {};
    const role = task.subject.includes(text) ? "subject" : task.predicate.includes(text) ? "predicate" : undefined;
    return { ...(role && { role }), speech: task.speech[index] };
  });
}

// Ударение. Ответ: номер ударной буквы каждого слова через «;».

export const stressedAt = (word: string) => word.search(/[АЕЁИОУЫЭЮЯ]/);

export function readStress(answer: string, task: StressTask): (number | undefined)[] {
  const parts = answer.split(";");
  return task.words.map((_, index) => (parts[index] ? Number(parts[index]) : undefined));
}

/** Слово со знаком ударения над буквой. */
export function withStress(word: string, at = stressedAt(word)): string {
  const letters = [...word.toLowerCase()];
  return letters.map((letter, index) => (index === at ? `${letter}́` : letter)).join("");
}

// Состав слова. Ответ: «нит|к|и».

export function checkMorphemes(task: MorphemesTask, answer: string): { sameWord: boolean; mistakes: number; points: number } {
  const whole = (parts: string) => fold(parts.replaceAll("|", "").trim());
  if (whole(answer) !== whole(task.answer)) return { sameWord: false, mistakes: 0, points: 0 };
  const cuts = (parts: string) => parts.split("|").map((_, index, all) => all.slice(0, index).join("").length).slice(1);
  const [right, given] = [cuts(task.answer), cuts(answer.trim())];
  const missed = right.filter((cut) => !given.includes(cut)).length;
  const mistakes = Math.max(missed, given.filter((cut) => !right.includes(cut)).length);
  return { sameWord: true, mistakes, points: Math.max(0, 2 - mistakes) };
}

// Прилагательное. Ответ: «странной затеей;единственное;женский;творительный».

export const adjectiveForms = {
  number: { name: "Число", options: ["единственное", "множественное"] },
  gender: { name: "Род", options: ["мужской", "женский", "средний", "нет"] },
  case: { name: "Падеж", options: ["именительный", "родительный", "дательный", "винительный", "творительный", "предложный"] },
} as const;
export type FormName = keyof typeof adjectiveForms;
export const formNames = Object.keys(adjectiveForms) as FormName[];

export function checkAdjective({ phrase, form }: AdjectiveTask, answer: string) {
  const [given = "", ...values] = answer.split(";");
  const wrong = formNames.filter((name, index) => values[index] !== (form[name] ?? "нет"));
  const clean = (text: string) => readWords(text).map(fold).join(" ");
  if (clean(given) !== clean(phrase)) return { samePhrase: false, wrong, points: 0 };
  // У множественного числа рода нет, поэтому признаков там два.
  const missed = wrong.filter((name) => name !== "gender" || form.gender).length;
  return { samePhrase: true, wrong, points: 1 + (missed === 0 && wrong.length === 0 ? 2 : missed <= 1 ? 1 : 0) };
}

// Общее для всех заданий

export function isRussianAnswered(task: RussianTask, answer: string): boolean {
  if (isNotebook(task)) return answer === inNotebook || isChecked(task, answer.replace("?", ""));
  if (task.kind === "adjective") return Boolean(answer.split(";")[0].trim());
  // Любой текст можно проверить. Точки с запятой и черты наши, служебные.
  return /[^\s;|]/.test(answer);
}

/** Заполнено всё, что нужно для проверки: у прилагательного ещё и число, род и падеж. */
export function isComplete(kind: string, answer: string): boolean {
  return kind !== "adjective" || [0, 1, 2, 3].every((index) => answer.split(";")[index]?.trim());
}

/** Баллы, для которых модель не нужна. */
export function gradeRussian(task: RussianTask, answer: string): { points: number } {
  if (!isRussianAnswered(task, answer) || (isNotebook(task) && !isChecked(task, answer))) return { points: 0 };
  switch (task.kind) {
    case "dictation": {
      const { literacy, marks } = checkDictation(answer);
      return { points: literacy + marks };
    }
    case "sentence":
      return { points: pointsForSentence(task, answer) };
    case "stress": {
      const right = readStress(answer, task).filter((at, index) => at === stressedAt(task.words[index])).length;
      const missed = task.words.length - right;
      return { points: Math.max(0, 2 - missed) };
    }
    case "morphemes":
      return checkMorphemes(task, answer);
    case "adjective":
      return checkAdjective(task, answer);
    case "free":
      return { points: 0 };
  }
}

/** Верный ответ словами. */
export function sampleOf(task: RussianTask): string {
  switch (task.kind) {
    case "dictation":
      return dictationText(task);
    case "sentence":
      return task.sentence;
    case "stress":
      return task.words.map((word) => withStress(word)).join(", ");
    case "morphemes":
      return task.answer.replaceAll("|", "-");
    case "adjective":
      return [task.phrase, `${task.form.number} число`, ...(task.form.gender ? [`${task.form.gender} род`] : []), `${task.form.case} падеж`].join(", ");
    case "free":
      return task.free.sample;
  }
}

/** Верный ответ в том же виде, в каком его хранит плеер. */
export function rightAnswerOf(task: RussianTask): string {
  switch (task.kind) {
    case "dictation":
      return "0;0";
    case "sentence":
      return "y;y;0;0";
    case "stress":
      return task.words.map(stressedAt).join(";");
    case "morphemes":
      return task.answer;
    case "adjective":
      return [task.phrase, ...formNames.map((name) => task.form[name] ?? "нет")].join(";");
    default:
      return sampleOf(task);
  }
}
