import type { AnimalsTask, BodyTask, ChainTask, CompareTask, Figure, MapTask, MatchTask, OrderTask, WorldTask, Zone } from "../data/variants.ts";
import { continents, type Continent } from "../data/world/map.ts";
import { naturalZones, zoneMiddles, type NaturalZone } from "../data/world/zones.ts";
import { regions } from "../data/world/regions.ts";
import { checkForm, checkQuiz, quizLetters } from "./english.ts";
import { distance } from "./russian.ts";

/**
 * Проверка заданий по окружающему миру, для которых хватает программы.
 * Баллы по системе оценивания ВПР-2027, см. docs/vpr-okruzhayushchiy-mir-4.md.
 * Ответ хранится строкой, части разделены «;».
 */

const fold = (text: string) => text.toLowerCase().replaceAll("ё", "е").replace(/[^а-яa-z0-9]+/g, " ").trim();

/** То же слово, может быть с опиской. В коротком прощаем одну букву, в длинном две. */
export function sameName(given: string, name: string): boolean {
  const right = fold(name);
  return distance(fold(given), right) <= (right.length < 5 ? 0 : right.length < 10 ? 1 : 2);
}

/** Части ответа: всегда столько, сколько полей. Точка с запятой в самом ответе сломала бы запись. */
export function readParts(answer: string, count: number): string[] {
  const parts = answer.split(";");
  return Array.from({ length: count }, (_, index) => parts[index] ?? "");
}

export function writeParts(parts: string[], index: number, value: string): string {
  const next = parts.map((part, position) => (position === index ? value.replaceAll(";", ",") : part));
  return next.some((part) => part.trim()) ? next.join(";") : "";
}

/** Одна ошибка оставляет балл. Неверное вместо верного — это одна ошибка, а не две. */
const forMistakes = (missing: number, extra: number) => Math.max(0, 2 - Math.max(missing, extra));

// Место на рисунке или карте. Ответ: «305,240».

export type Point = [x: number, y: number];

export function readPoint(text: string): Point | undefined {
  const [x, y] = text.split(",").map(Number);
  return /^\d+,\d+$/.test(text) ? [x, y] : undefined;
}

export const writePoint = ([x, y]: Point) => `${Math.round(x)},${Math.round(y)}`;

/** На телефоне в берег легко промахнуться, поэтому буква может стоять чуть дальше. */
const SHORE = 12;

/** Точка внутри контура или не дальше shore от его края. Контур — путь SVG из «M x y x y … Z», кусков может быть несколько. */
function isInsidePath([x, y]: Point, path: string, shore: number): boolean {
  let inside = false;
  for (const piece of path.split("M").filter(Boolean)) {
    const outline = (piece.match(/\d+ \d+/g) ?? []).map((pair) => pair.split(" ").map(Number));
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const [[ax, ay], [bx, by]] = [outline[i], outline[j]];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
      const along = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
      if (Math.hypot(x - ax - along * (bx - ax), y - ay - along * (by - ay)) <= shore) return true;
    }
  }
  return inside;
}

export const isOnContinent = (point: Point, continent: Continent) => isInsidePath(point, continents[continent], SHORE);

/** Зоны соседствуют, поэтому запас у края меньше, чем у материков: на телефоне полоса тундры всего в несколько точек. Острова арктических пустынь мелкие, им запас больше. */
export const isInNaturalZone = (point: Point, zone: NaturalZone) => isInsidePath(point, naturalZones[zone], zone === "arcticDesert" ? 10 : 6);

/** «Зона тундры», «тундры», «природная зона тундра» — всё это тундра. */
const zoneWords = /материк|природн[а-я]*|зон[а-я]*/gi;

/** Название и буква на карте. Ответ: «Австралия;905,340». */
export function checkMap(task: MapTask, answer: string): { named: boolean; placed: boolean } {
  const [name, place] = readParts(answer, 2);
  const point = readPoint(place);
  const given = name.replace(zoneWords, " ");
  const placed = point !== undefined && (task.zone ? isInNaturalZone(point, task.zone) : isOnContinent(point, task.continent));
  return { named: [task.name, ...(task.also ?? [])].some((right) => sameName(given, right.replace(zoneWords, " "))), placed };
}

const isInZone = ([x, y]: Point, zones: Zone[]) => zones.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);

/** Верно ли показано каждое место на теле. */
export function checkBody(task: BodyTask, answer: string): boolean[] {
  const places = readParts(answer, task.parts.length);
  return task.parts.map(({ zones }, index) => {
    const point = readPoint(places[index]);
    return point !== undefined && isInZone(point, zones);
  });
}

/** empty — подпись не нужна и её нет. */
export type AnimalMark = "right" | "missing" | "extra" | "empty";

export function checkAnimals(task: AnimalsTask, answer: string): AnimalMark[] {
  const names = readParts(answer, task.items.length);
  return task.items.map(({ name, also = [], fits }, index) => (fits ? ([name, ...also].some((right) => sameName(names[index], right)) ? "right" : "missing") : names[index].trim() ? "extra" : "empty"));
}

/** Номера объектов в цепи: писать можно и названия, и номера. */
export function readChain(task: ChainTask, answer: string): (number | undefined)[] {
  return readParts(answer, 3).map((link) => {
    const digit = Number(link.trim().replace(/\)$/, ""));
    if (Number.isInteger(digit) && digit >= 1 && digit <= task.items.length) return digit;
    const index = task.items.findIndex((item) => sameName(link, item));
    return index < 0 ? undefined : index + 1;
  });
}

/** Верно ли выбрано слово в каждой строке. Ответ: «s;s;d», одинаково или различно. */
export function checkCompare(task: CompareTask, answer: string): boolean[] {
  const words = readParts(answer, task.rows.length);
  return task.rows.map(({ same }, index) => words[index] === (same ? "s" : "d"));
}

// Регион

/** Названия, под которыми регион тоже знают. */
const alsoRegions: Record<string, string> = {
  "Республика Удмуртия": "Удмуртская Республика",
  "Республика Чувашия": "Чувашская Республика",
  "Республика Чечня": "Чеченская Республика",
  "Республика Кабардино-Балкария": "Кабардино-Балкарская Республика",
  "Республика Карачаево-Черкесия": "Карачаево-Черкесская Республика",
  "Республика Якутия": "Республика Саха (Якутия)",
};
/** Порядок слов не важен: «Татарстан республика» тоже понятно. */
const sorted = (name: string) => fold(name).split(" ").sort().join(" ");
const regionNames = [
  ...regions.flatMap((region) => [region, region.replace(/ — .*| \(.*/, "")].map((name) => [name, region])),
  ...Object.entries(alsoRegions),
].map(([name, region]) => ({ name: fold(name), sorted: sorted(name), region }));

/** Регион по полному названию, которое написал ученик. */
export function findRegion(given: string): string | undefined {
  const text = fold(given.replace(/^\s*(?:город|гор\.|г\.)\s*(?:федерального значения)?\s*/i, ""));
  if (!text) return;
  const mistakes = ({ name, sorted: words }: (typeof regionNames)[number]) => Math.min(distance(text, name), distance(sorted(text), words));
  const best = regionNames.map((item) => ({ ...item, mistakes: mistakes(item) })).sort((a, b) => a.mistakes - b.mistakes)[0];
  return best.mistakes <= (best.name.length < 10 ? 1 : 2) ? best.region : undefined;
}

// Общее

export function isWorldAnswered(task: WorldTask, answer: string): boolean {
  return /[^\s;]/.test(answer);
}

/** Заполнены все поля, без которых проверять рано. */
export function isWorldComplete(task: WorldTask, answer: string): boolean {
  const filled = (count: number) => readParts(answer, count).every((part) => part.trim());
  switch (task.kind) {
    case "map":
      return filled(2);
    case "chain":
      return filled(3);
    case "body":
      return filled(task.parts.length);
    case "compare":
      return filled(task.rows.length);
    case "match":
      return filled(task.rows.length);
    case "order":
      return filled(task.sentences.length);
    case "quiz":
      return filled(task.questions.length);
    case "form":
      return filled(task.fields.length);
    default:
      return true;
  }
}

export function gradeWorld(task: WorldTask, answer: string): { points: number } {
  if (!isWorldAnswered(task, answer)) return { points: 0 };
  switch (task.kind) {
    case "digits": {
      const given = [...new Set(answer)];
      const missing = [...task.answer].filter((digit) => !given.includes(digit)).length;
      const extra = given.filter((digit) => !task.answer.includes(digit)).length;
      if (task.points === 1) return { points: missing + extra === 0 ? 1 : 0 };
      return { points: forMistakes(missing, extra) };
    }
    case "map": {
      const { named, placed } = checkMap(task, answer);
      return { points: named && placed ? 1 : 0 };
    }
    case "animals": {
      const marks = checkAnimals(task, answer);
      const count = (mark: AnimalMark) => marks.filter((item) => item === mark).length;
      return { points: forMistakes(count("missing"), count("extra")) };
    }
    case "chain":
      return { points: task.chains.includes(readChain(task, answer).join("")) ? 1 : 0 };
    case "body":
      return { points: Math.max(0, checkBody(task, answer).filter(Boolean).length - 1) };
    case "compare":
      return { points: forMistakes(checkCompare(task, answer).filter((right) => !right).length, 0) };
    case "century":
      return { points: answer === task.answer ? 1 : 0 };
    case "region":
      return { points: findRegion(answer) ? 1 : 0 };
    case "match": {
      const wrong = checkMatch(task, answer).filter((right) => !right).length;
      return { points: task.points === 1 ? (wrong === 0 ? 1 : 0) : forMistakes(wrong, 0) };
    }
    case "order":
      return { points: checkOrder(task, answer).every(Boolean) ? 1 : 0 };
    case "quiz":
      return { points: checkQuiz(task, answer).filter(Boolean).length };
    case "form":
      return { points: checkForm(task, answer).points };
  }
}

/** Верный ответ словами. */
export function worldSampleOf(task: WorldTask): string {
  switch (task.kind) {
    case "digits":
      // Номера через пробел, как их набирают в поле ответа.
      return [...task.answer].join(" ");
    case "century":
      return task.answer;
    case "map":
      return task.name;
    case "animals":
      return task.items.filter(({ fits }) => fits).map(({ name }) => name).join(", ");
    case "chain":
      return task.chains.map((chain) => [...chain].map((digit) => task.items[Number(digit) - 1].toLowerCase()).join(" → ")).join(" или ");
    case "body":
      return task.parts.map(({ name }) => name).join(", ");
    case "compare":
      return task.rows.map(({ name, words, same }) => `${name.toLowerCase()} ${words[same ? 0 : 1]}`).join(", ");
    case "region":
      return "полное название твоего региона";
    case "match":
      return task.rows.map((_, index) => `${matchLetters[index]} — ${task.answer[index]}`).join(", ");
    case "order":
      return [...task.answer].join(" ");
    case "quiz":
      return task.questions.map((_, index) => `${quizLetters[index]} — ${task.answer[index]}`).join(", ");
    case "form":
      return task.fields.map(({ answers }, index) => `${index + 1}. ${answers[0]}`).join(", ");
  }
}

/** Точка внутри каждого материка, туда и ставим букву в примере. */
const middles: Record<Continent, Point> = { africa: [545, 250], antarctica: [600, 500], australia: [860, 340], eurasia: [700, 110], northAmerica: [250, 130], southAmerica: [350, 290] };

/** Верный ответ в том же виде, в каком его хранит плеер. */
export function rightWorldAnswer(task: WorldTask): string {
  switch (task.kind) {
    case "map":
      return `${task.name};${writePoint(task.zone ? zoneMiddles[task.zone] : middles[task.continent])}`;
    case "animals":
      return task.items.map(({ name, fits }) => (fits ? name : "")).join(";");
    case "chain":
      return [...task.chains[0]].join(";");
    case "body":
      return task.parts.map(({ zones: [[x, y]] }) => writePoint([x, y])).join(";");
    case "compare":
      return task.rows.map(({ same }) => (same ? "s" : "d")).join(";");
    case "region":
      return "Нижегородская область";
    case "match":
    case "order":
    case "quiz":
      return [...task.answer].join(";");
    case "form":
      return task.fields.map(({ answers }) => answers[0]).join(";");
    default:
      return task.answer;
  }
}

// Знаки. Ответ: «А;правило;В;правило».

/** Модель рисунок не видит: описываем его словами, чтобы в отзыве не перепутать круг с квадратом или спорщиков. */
export function describeFigure({ figure }: { figure?: Figure }): string {
  if (figure?.kind === "signs") return `Знаки на рисунке: ${figure.signs.map(({ letter, about }) => `${letter} — ${about}`).join("; ")}.`;
  if (figure?.kind === "dispute") return figure.people.map(({ name, says }) => `${name}: «${says}»`).join("\n");
  return "";
}

export function readSigns(answer: string, count: number): { letter: string; rule: string }[] {
  const parts = readParts(answer, count * 2);
  return Array.from({ length: count }, (_, row) => ({ letter: parts[row * 2].trim(), rule: parts[row * 2 + 1].trim() }));
}

// Буквы и порядок событий. Ответ: цифры через «;», по одной на строку.

export const matchLetters = ["А", "Б", "В", "Г", "Д"];

/** Верно ли стоит цифра под каждой буквой. */
export function checkMatch(task: MatchTask, answer: string): boolean[] {
  return readParts(answer, task.rows.length).map((digit, index) => digit.trim() === task.answer[index]);
}

/** Верно ли стоит номер у каждого предложения. */
export function checkOrder(task: OrderTask, answer: string): boolean[] {
  return readParts(answer, task.sentences.length).map((digit, index) => digit.trim() === task.answer[index]);
}
