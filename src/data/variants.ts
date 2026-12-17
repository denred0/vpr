import type { SubjectId } from "./catalog";
import { mathVariant1 } from "./math/variant-1.ts";
import { mathVariant2 } from "./math/variant-2.ts";
import { mathVariant3 } from "./math/variant-3.ts";
import { mathVariant4 } from "./math/variant-4.ts";
import { mathVariant5 } from "./math/variant-5.ts";
import { mathVariant6 } from "./math/variant-6.ts";
import { mathVariant7 } from "./math/variant-7.ts";
import { mathVariant8 } from "./math/variant-8.ts";
import { mathVariant9 } from "./math/variant-9.ts";
import { mathVariant10 } from "./math/variant-10.ts";
import { russianVariant1 } from "./russian/variant-1.ts";
import { russianVariant2 } from "./russian/variant-2.ts";
import { russianVariant3 } from "./russian/variant-3.ts";
import { russianVariant4 } from "./russian/variant-4.ts";
import { russianVariant5 } from "./russian/variant-5.ts";
import { russianVariant6 } from "./russian/variant-6.ts";
import { russianVariant7 } from "./russian/variant-7.ts";
import { russianVariant8 } from "./russian/variant-8.ts";
import { russianVariant9 } from "./russian/variant-9.ts";
import { russianVariant10 } from "./russian/variant-10.ts";
import { gradeRussian, isRussianAnswered, sampleOf } from "../lib/russian.ts";

export type Picture =
  | "album" | "paints" | "pen" | "ruler" | "notebook"
  | "carrotSeeds" | "cucumberSeeds" | "tomatoSeeds" | "pumpkinSeeds" | "sunflowerSeeds"
  | "ball" | "rope" | "racket" | "hoop" | "skittles";

/** Где ученик видит отражённую надпись. */
export type MirrorScene = "shirt" | "door" | "plate" | "water" | "book";

export type Figure =
  /** Фигура на клетчатой бумаге: вершины по порядку обхода, в клетках. */
  | { kind: "grid"; outline: [x: number, y: number][] }
  | { kind: "prices"; items: { picture: Picture; name: string; price: number }[] }
  | { kind: "mirror"; scene: MirrorScene; word: string }
  | { kind: "table"; head: string[]; rows: string[][] }
  /** Столбчатая диаграмма. step — цена одного деления, подписано каждое второе. */
  | { kind: "bars"; axis: string; step: number; items: { name: string; value: number }[] };

type TaskBase = {
  id: string;
  /** Номер задания в работе, он же номер типа ВПР: «5.1». */
  label: string;
  /** Тема: по ней считаем, что получается, а что повторить. */
  topic: string;
  text: string;
  /** Слова или предложение, с которыми работают в задании. Показываем отдельно от вопроса. */
  quote?: string;
  figure?: Figure;
  /** Сколько баллов дают за задание. По математике это считается по номеру. */
  points?: number;
  /** На ВПР в этом задании просят записать не только ответ, но и решение. */
  needsSolution?: boolean;
  explanation: string;
};

export type NumberTask = TaskBase & { kind: "number"; fields: { answer: number; unit?: string }[] };
export type ChoiceTask = TaskBase & { kind: "choice"; options: string[]; answer: string };
export type WordTask = TaskBase & {
  kind: "word";
  answer: string;
  /** Другие верные ответы. */
  also?: string[];
  /** Слово не из нашего списка сверяет модель. */
  free?: FreeCheck;
};
/** Узор по клеткам. half — готовая половина: левая или, если ось горизонтальная, верхняя. */
export type PatternTask = TaskBase & { kind: "pattern"; axis: "vertical" | "horizontal"; half: string[] };
/** Что спросить у модели. Текст для чтения она получает из варианта. */
export type FreeCheck =
  | { kind: "idea" | "plan" | "question"; sample: string }
  | { kind: "meaning" | "synonym" | "antonym"; word: string; sentence: number; sample: string }
  | { kind: "proverb"; proverb: string; sample: string };

export type DictationTask = Omit<TaskBase, "explanation"> & {
  kind: "dictation";
  title: string;
  sentences: string[];
  /** Папка с записями: text.mp3 целиком, 0.mp3 заголовок, дальше по номерам предложений. */
  audio: string;
  /** Места, где легко ошибиться: название, правило и примеры из текста. */
  tricky: { name: string; rule: string; examples: string[] }[];
  /** Вместо него трудные места. */
  explanation?: undefined;
};

export const speechParts = ["сущ.", "прил.", "гл.", "мест.", "нареч.", "числ.", "предл.", "союз", "част."] as const;
export type SpeechPart = (typeof speechParts)[number];

/** Выписать предложение из диктанта и разобрать его. */
export type SentenceTask = TaskBase & { kind: "sentence"; sentence: string } & (
    | { ask: "homogeneous"; role: "subject" | "predicate"; words: string[] }
    | { ask: "parse"; subject: string[]; predicate: string[]; speech: SpeechPart[] }
  );

/** Ударная гласная стоит в слове заглавной: «взялА». */
export type StressTask = TaskBase & { kind: "stress"; words: string[] };

export type Morpheme = "prefix" | "root" | "suffix" | "ending";
/** Части слова через «|»: «петель|к|и». */
export type MorphemesTask = TaskBase & { kind: "morphemes"; scheme: Morpheme[]; answer: string };

/** Прилагательное с существительным и три признака прилагательного. */
export type AdjectiveTask = TaskBase & { kind: "adjective"; phrase: string; form: { number: string; gender?: string; case: string } };

/** Ответ своими словами, его оценивает модель. */
export type FreeTask = TaskBase & { kind: "free"; free: FreeCheck };

export type RussianTask = DictationTask | SentenceTask | StressTask | MorphemesTask | AdjectiveTask | FreeTask;
export type Task = NumberTask | ChoiceTask | WordTask | PatternTask | RussianTask;

/** Что ответила модель. Хранится вместе с ответом ученика. */
export type Review = {
  points: number;
  comment: string;
  /** Из чего сложились баллы. Нет у заданий на один балл и у старых оценок. */
  criteria?: Criterion[];
  /** Недочёты в построении предложений и выборе слов. */
  flaws?: Fix[];
  /** Ошибки в правописании. */
  mistakes: Fix[];
};
export type Fix = { written: string; correct: string };
/** Баллов нет там, где официальные критерии на части не делятся. */
export type Criterion = { name: string; note: string; ok: boolean; points?: number; most?: number };

export type Variant = {
  subject: SubjectId;
  number: number;
  /** Откуда задания. Чужие тексты и рисунки сюда не попадают. */
  source: string;
  /** Сколько минут дают на работу на самой ВПР. */
  minutes: number;
  /** Если работу пишут в разные дни: сколько заданий и минут в каждой части. */
  parts?: { tasks: number; minutes: number }[];
  /** Текст для чтения и номера заданий, к которым он нужен. */
  reading?: { title: string; sentences: string[]; from: string; to: string };
  tasks: Task[];
};

/** Сколько вариантов показываем в списке, включая ещё не готовые. */
export const plannedVariants = 10;

export const variants: Variant[] = [
  mathVariant1, mathVariant2, mathVariant3, mathVariant4, mathVariant5,
  mathVariant6, mathVariant7, mathVariant8, mathVariant9, mathVariant10,
  russianVariant1, russianVariant2, russianVariant3, russianVariant4, russianVariant5,
  russianVariant6, russianVariant7, russianVariant8, russianVariant9, russianVariant10,
];

export function findVariant(subject: string, number: number): Variant | undefined {
  return variants.find((variant) => variant.subject === subject && variant.number === number);
}

/** Ответ ученика хранится строкой. В заданиях с несколькими полями части разделены «;». */
export function splitAnswer(answer: string): string[] {
  return answer.split(";");
}

// По описанию ВПР-2027: за эти задания до 2 баллов, за остальные по 1, всего 18.
const twoPointLabels = new Set(["3", "8", "9", "10", "11"]);

export function maxPoints(task: Task): number {
  return task.points ?? (twoPointLabels.has(task.label) ? 2 : 1);
}

/** Сколько баллов по критериям ВПР-2027 дают за верный ответ, если решение не записано. */
export function pointsWithoutSolution(task: Task): number {
  if (!task.needsSolution) return maxPoints(task);
  return task.label === "11" ? 1 : 0;
}

/** Вторая половина узора: ряды из «#» и «.» через «/», в таком же виде хранится ответ ученика. */
export function mirrorPattern({ axis, half }: PatternTask): string {
  const mirrored = axis === "horizontal" ? half.toReversed() : half.map((row) => [...row].reverse().join(""));
  return mirrored.join("/");
}

export function isAnswered(task: Task, answer = ""): boolean {
  if (task.kind === "pattern") return answer.includes("#");
  if (isRussian(task)) return isRussianAnswered(task, answer);
  if (task.kind !== "number") return answer.trim() !== "";
  const parts = splitAnswer(answer);
  return task.fields.every((_, index) => Boolean(parts[index]?.trim()));
}

export function isCorrect(task: Task, answer = ""): boolean {
  if (!isAnswered(task, answer)) return false;
  switch (task.kind) {
    case "choice":
      return answer === task.answer;
    case "word":
      return [task.answer, ...(task.also ?? [])].some((word) => normalizeWord(answer) === normalizeWord(word));
    case "pattern":
      return answer === mirrorPattern(task);
    case "number": {
      const parts = splitAnswer(answer);
      return task.fields.every((field, index) => Number(parts[index].replace(/\s/g, "")) === field.answer);
    }
    default:
      return gradeRussian(task, answer).points === maxPoints(task);
  }
}

/** Регистр, пробелы и похожие латинские буквы (в номере машины) ошибкой не считаем. */
function normalizeWord(word: string): string {
  const latin = "ABEKMHOPCTYX";
  const cyrillic = "АВЕКМНОРСТУХ";
  return word
    .toUpperCase()
    .replace(/\s/g, "")
    .replaceAll("Ё", "Е")
    .replace(/[A-Z]/g, (letter) => cyrillic[latin.indexOf(letter)] ?? letter);
}

export function isRussian(task: Task): task is RussianTask {
  return !["number", "choice", "word", "pattern"].includes(task.kind);
}

/** Ответ своими словами и слово не из нашего списка может оценить только модель. */
export function needsModel(task: Task, answer = ""): boolean {
  return "free" in task && task.free !== undefined && isAnswered(task, answer) && !isCorrect(task, answer);
}

/** Текст, который даём модели: с номерами предложений, как его видит ученик. */
export function numbered(sentences: string[]): string {
  return sentences.map((sentence, index) => `(${index + 1})${sentence}`).join(" ");
}

export function formatAnswer(task: Exclude<Task, PatternTask>): string {
  if (isRussian(task)) return sampleOf(task);
  if (task.kind !== "number") return task.answer;
  return task.fields.map(({ answer, unit }) => withUnit(answer.toLocaleString("ru-RU"), unit)).join(" ");
}

function withUnit(value: string, unit?: string): string {
  return unit ? `${value} ${unit}` : value;
}
