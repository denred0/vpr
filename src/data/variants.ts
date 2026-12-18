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
import type { Continent } from "./world/map.ts";
import type { NaturalZone } from "./world/zones.ts";
import { worldVariant1 } from "./world/variant-1.ts";
import { worldVariant2 } from "./world/variant-2.ts";
import { worldVariant3 } from "./world/variant-3.ts";
import { worldVariant4 } from "./world/variant-4.ts";
import { worldVariant5 } from "./world/variant-5.ts";
import { worldVariant6 } from "./world/variant-6.ts";
import { worldVariant7 } from "./world/variant-7.ts";
import { worldVariant8 } from "./world/variant-8.ts";
import { worldVariant9 } from "./world/variant-9.ts";
import { worldVariant10 } from "./world/variant-10.ts";
import { readingVariant1 } from "./reading/variant-1.ts";
import { readingVariant2 } from "./reading/variant-2.ts";
import { readingVariant3 } from "./reading/variant-3.ts";
import { readingVariant4 } from "./reading/variant-4.ts";
import { readingVariant5 } from "./reading/variant-5.ts";
import { readingVariant6 } from "./reading/variant-6.ts";
import { readingVariant7 } from "./reading/variant-7.ts";
import { readingVariant8 } from "./reading/variant-8.ts";
import { readingVariant9 } from "./reading/variant-9.ts";
import { readingVariant10 } from "./reading/variant-10.ts";
import { englishVariant1 } from "./english/variant-1.ts";
import { englishVariant2 } from "./english/variant-2.ts";
import { englishVariant3 } from "./english/variant-3.ts";
import { englishVariant4 } from "./english/variant-4.ts";
import { englishVariant5 } from "./english/variant-5.ts";
import { englishVariant6 } from "./english/variant-6.ts";
import { englishVariant7 } from "./english/variant-7.ts";
import { englishVariant8 } from "./english/variant-8.ts";
import { englishVariant9 } from "./english/variant-9.ts";
import { englishVariant10 } from "./english/variant-10.ts";
import { gradeRussian, isRussianAnswered, sampleOf } from "../lib/russian.ts";
import { describeFigure, gradeWorld, isWorldAnswered, isWorldComplete, readSigns, worldSampleOf } from "../lib/world.ts";

export type Picture =
  | "album" | "paints" | "pen" | "ruler" | "notebook"
  | "carrotSeeds" | "cucumberSeeds" | "tomatoSeeds" | "pumpkinSeeds" | "sunflowerSeeds"
  | "ball" | "rope" | "racket" | "hoop" | "skittles";

/** Где ученик видит отражённую надпись. */
export type MirrorScene = "shirt" | "door" | "plate" | "water" | "book";

/** Фотографии и рисунки к заданиям по окружающему миру. */
export type Photo =
  | "body" | "building" | "giraffe" | "koala" | "polarBear" | "kangaroo"
  | "zebra" | "hippo" | "bison" | "llama" | "reindeer" | "arcticFox" | "camel" | "sloth"
  | "brownBear" | "squirrel" | "saiga" | "penguin" | "seal" | "skunk" | "gopher" | "panda"
  | "harvester" | "factory" | "market" | "train" | "supermarket" | "cows" | "steel" | "port";
export type Sign =
  | "noPhone" | "noSwimming" | "voltage" | "noFire" | "noFlowers" | "noIceCream" | "noPhoto" | "noFishing" | "noTracks"
  | "children" | "crossing" | "bicycle" | "footpath" | "firstAid" | "phone" | "swimming" | "parking" | "underpass" | "handWash";
export type Sky = "clear" | "partly" | "cloudy" | "rain";
export type Wind = "С" | "СВ" | "В" | "ЮВ" | "Ю" | "ЮЗ" | "З" | "СЗ";

export type Figure =
  /** Фигура на клетчатой бумаге: вершины по порядку обхода, в клетках. */
  | { kind: "grid"; outline: [x: number, y: number][] }
  | { kind: "prices"; items: { picture: Picture; name: string; price: number }[] }
  | { kind: "mirror"; scene: MirrorScene; word: string }
  | { kind: "table"; head: string[]; rows: string[][] }
  /** Столбчатая диаграмма. step — цена одного деления, подписано каждое второе. */
  | { kind: "bars"; axis: string; step: number; items: { name: string; value: number }[] }
  /** Прогноз погоды. В каждом дне ночь, утро, день и вечер: небо, °C, откуда ветер, м/с. */
  | { kind: "weather"; days: { name: string; parts: [sky: Sky, temperature: number, wind: Wind, speed: number][] }[] }
  | { kind: "signs"; signs: { letter: string; sign: Sign; about: string }[] }
  | { kind: "photo"; photo: Photo; about: string }
  /** Несколько фотографий под номерами: ответ — номер нужной. */
  | { kind: "photos"; photos: { photo: Photo; about: string }[] }
  /** Два ученика спорят, кто прав. */
  | { kind: "dispute"; people: { name: string; says: string }[] }
  /** Разделы библиотеки под буквами и книги под номерами. */
  | { kind: "library"; shelves: string[]; books: { author?: string; title: string }[] };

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
  | { kind: "proverb"; proverb: string; sample: string }
  /** Знаки, которые нужно назвать, и их правила. */
  | { kind: "signs"; signs: { letter: string; rule: string }[]; sample: string }
  | { kind: "measure"; sample: string }
  /** Задание 10.2. Без about — памятники, как в образце 2027 года. */
  | { kind: "monuments"; sample: string; about?: Homeland }
  | { kind: "profession"; branch: string; sample: string }
  /** Литературное чтение, задание 3: кто из двух учеников прав и почему. */
  | { kind: "dispute"; right: string; sample: string }
  /** Задание 6: по названию произведения двух писателей. examples — что точно подходит. */
  | { kind: "authors"; authors: [string, string]; examples: [string[], string[]]; sample: string }
  /** Задание 13: своё мнение с опорой на текст. */
  | { kind: "reasoning"; sample: string };

/** О чём рассказать в задании 10.2, если не о памятниках. */
export type Homeland = {
  /** Что засчитывать в названиях: «музеи этого региона». */
  named: string;
  /** Подпись балла за названия: «Два музея». */
  label: string;
  /** Какие сведения нужны в рассказе. */
  facts: string;
  /** Вторая часть рассказа: впечатления, чему учит, чем знаменит. */
  second: string;
  /** Подписи в разборе: есть обе части, нет второй, нет сведений. */
  notes: [both: string, noSecond: string, noFacts: string];
};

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

/** Номера верных утверждений. Если верное одно, это выбор одного ответа из списка. */
export type DigitsTask = TaskBase & { kind: "digits"; options: string[]; answer: string };
/** Назвать материк и поставить на карте букву А. */
/** Назвать материк или природную зону России и поставить на карте букву А. also — другие верные названия. */
export type MapTask = TaskBase & { kind: "map"; name: string; also?: string[] } & ({ continent: Continent; zone?: undefined } | { zone: NaturalZone; continent?: undefined });
/** Подписать только тех животных, которые подходят. */
/** also — другие верные названия того же животного: «олень» для северного оленя. */
export type AnimalsTask = TaskBase & { kind: "animals"; items: { photo: Photo; name: string; also?: string[]; fits: boolean }[] };
/** Цепь питания из трёх звеньев. В chains номера объектов по порядку. */
export type ChainTask = TaskBase & { kind: "chain"; items: string[]; chains: string[] };
/** Место на рисунке тела: эллипс, в точках рисунка. */
export type Zone = [x: number, y: number, rx: number, ry: number];
export type BodyTask = TaskBase & { kind: "body"; example: { name: string; at: [x: number, y: number] }; parts: { name: string; zones: Zone[] }[] };
/** Условия опыта: в каждой строке одно слово из двух. */
export type CompareTask = TaskBase & { kind: "compare"; rows: { name: string; words: [same: string, different: string]; same: boolean }[] };
export type CenturyTask = TaskBase & { kind: "century"; centuries: string[]; answer: string };
/** Соотнести по буквам: под каждой буквой номер. options — то, из чего выбирают, если это не рисунок. */
export type MatchTask = TaskBase & { kind: "match"; rows: string[]; options?: string[]; answer: string };
/** Порядок событий. first — предложение, у которого уже стоит 1. В answer номера предложений по порядку показа. */
export type OrderTask = TaskBase & { kind: "order"; sentences: string[]; first: number; answer: string };
export type RegionTask = TaskBase & { kind: "region" };
/** Английский, задания 1–3: к каждой букве A–E три варианта ответа. В answer номера верных по порядку. */
export type QuizTask = TaskBase & { kind: "quiz"; questions: { question?: string; options: string[] }[]; answer: string; listening?: Listening; passage?: Passage };
/**
 * Английский, задание 4: анкета по тексту. В answers всё, что засчитывают, с тем же регистром, что в ключе ВПР.
 * not — похожие слова, которые не опечатка, а другой ответ: «Russian» вместо «Russia».
 */
export type FormTask = TaskBase & { kind: "form"; passage: Passage; fields: { name: string; answers: string[]; not?: string[]; /** Пояснение в разборе, если ответ не очевиден. */ why?: string }[] };
/** Запись для аудирования: реплики и кто их читает. Голоса подбирает scripts/make-audio.mts. answers — буквы вопросов, ответ на которые звучит в реплике. */
export type Listening = { audio: string; speakers: Record<string, Voice>; lines: { who: string; says: string; answers?: string }[] };
export type Voice = "woman" | "man" | "girl" | "boy";
/** Текст на английском. Пропуск в нём пишется буквой и подчёркиваниями: «A_____». */
export type Passage = { title: string; paragraphs: string[] };

/** Задания, которые проверяет программа без модели. Буквы и порядок событий нужны в литературном чтении, вопросы и анкета — в английском. */
export type WorldTask = DigitsTask | MapTask | AnimalsTask | ChainTask | BodyTask | CompareTask | CenturyTask | RegionTask | MatchTask | OrderTask | QuizTask | FormTask;
export type Task = NumberTask | ChoiceTask | WordTask | PatternTask | RussianTask | WorldTask;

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
  /** Литературное чтение: несколько текстов к заданиям from–to, предложения без номеров. */
  texts?: { from: string; to: string; parts: ReadingText[] };
  tasks: Task[];
};

export type ReadingText = { heading: string; title?: string; author?: string; paragraphs: string[] };

/** Сколько вариантов показываем в списке, включая ещё не готовые. */
export const plannedVariants = 10;

export const variants: Variant[] = [
  mathVariant1, mathVariant2, mathVariant3, mathVariant4, mathVariant5,
  mathVariant6, mathVariant7, mathVariant8, mathVariant9, mathVariant10,
  russianVariant1, russianVariant2, russianVariant3, russianVariant4, russianVariant5,
  russianVariant6, russianVariant7, russianVariant8, russianVariant9, russianVariant10,
  worldVariant1, worldVariant2, worldVariant3, worldVariant4, worldVariant5,
  worldVariant6, worldVariant7, worldVariant8, worldVariant9, worldVariant10,
  readingVariant1, readingVariant2, readingVariant3, readingVariant4, readingVariant5,
  readingVariant6, readingVariant7, readingVariant8, readingVariant9, readingVariant10,
  englishVariant1,
  englishVariant2,
  englishVariant3,
  englishVariant4,
  englishVariant5,
  englishVariant6,
  englishVariant7,
  englishVariant8,
  englishVariant9,
  englishVariant10,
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
  if (isWorld(task)) return isWorldAnswered(task, answer);
  if (task.kind !== "number") return answer.trim() !== "";
  const parts = splitAnswer(answer);
  return task.fields.every((_, index) => Boolean(parts[index]?.trim()));
}

/** Заполнено всё, без чего проверять рано: у прилагательного ещё и число, род и падеж, у знака правило. */
export function isComplete(task: Task, answer: string): boolean {
  if (isWorld(task)) return isWorldComplete(task, answer);
  if (task.kind === "free" && task.free.kind === "signs") return readSigns(answer, task.free.signs.length).some(({ letter, rule }) => letter && rule);
  return task.kind !== "adjective" || [0, 1, 2, 3].every((index) => answer.split(";")[index]?.trim());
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
      return (isRussian(task) ? gradeRussian(task, answer) : gradeWorld(task, answer)).points === maxPoints(task);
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
  return ["dictation", "sentence", "stress", "morphemes", "adjective", "free"].includes(task.kind);
}

export function isWorld(task: Task): task is WorldTask {
  return ["digits", "map", "animals", "chain", "body", "compare", "century", "region", "match", "order", "quiz", "form"].includes(task.kind);
}

/** Ответ своими словами и слово не из нашего списка может оценить только модель. */
export function needsModel(task: Task, answer = ""): boolean {
  return "free" in task && task.free !== undefined && isAnswered(task, answer) && !isCorrect(task, answer);
}

/** Текст, который даём модели: с номерами предложений, как его видит ученик. */
export function numbered(sentences: string[]): string {
  return sentences.map((sentence, index) => `(${index + 1})${sentence}`).join(" ");
}

/** Тексты, к которым относится задание: по ним отвечают в литературном чтении. */
export function textsFor({ texts }: Variant, task: Task): ReadingText[] | undefined {
  const number = Number(task.label);
  return texts && number >= Number(texts.from) && number <= Number(texts.to) ? texts.parts : undefined;
}

/** Что модель читает вместе с ответом: текст варианта или само задание, рисунок описан словами. */
export function questionText(variant: Variant, task: Task): string {
  if (variant.reading) return numbered(variant.reading.sentences);
  const texts = textsFor(variant, task)?.map(({ heading, title, author, paragraphs }) => [[heading, title, author && `(${author})`].filter(Boolean).join(". "), ...paragraphs].join("\n"));
  return [...(texts ?? []), task.quote, task.text, describeFigure(task)].filter(Boolean).join("\n\n");
}

export function formatAnswer(task: Exclude<Task, PatternTask>): string {
  if (isRussian(task)) return sampleOf(task);
  if (isWorld(task)) return worldSampleOf(task);
  if (task.kind !== "number") return task.answer;
  return task.fields.map(({ answer, unit }) => withUnit(answer.toLocaleString("ru-RU"), unit)).join(" ");
}

function withUnit(value: string, unit?: string): string {
  return unit ? `${value} ${unit}` : value;
}
