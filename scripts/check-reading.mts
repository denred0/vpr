// Проверяет варианты по литературному чтению: структуру, тексты и подсчёт баллов.
// Запуск: node scripts/check-reading.mts
import { formatAnswer, isAnswered, isComplete, isCorrect, maxPoints, questionText, variants, type PatternTask, type WorldTask } from "../src/data/variants.ts";
import { gradeWorld, rightWorldAnswer } from "../src/lib/world.ts";

const problems: string[] = [];
// По образцу 2027 года: 13 заданий, 19 баллов.
const labels = Array.from({ length: 13 }, (_, index) => String(index + 1));
const kinds = ["digits", "digits", "free", "match", "digits", "free", "digits", "digits", "order", "match", "digits", "digits", "free"];
const points = [1, 1, 2, 1, 2, 2, 1, 1, 1, 2, 1, 2, 2];
const options: Record<string, number> = { 1: 3, 2: 4, 5: 4, 7: 4, 8: 4, 11: 4, 12: 5 };
const reading = variants.filter((variant) => variant.subject === "chtenie");
const seen = new Map<string, string>();

for (const variant of reading) {
  const { number, tasks, minutes, texts } = variant;
  const say = (label: string, problem: string) => problems.push(`Вариант ${number}, задание ${label}: ${problem}`);
  if (tasks.map((task) => task.label).join() !== labels.join()) say("все", "не те номера");
  if (tasks.map((task) => task.kind).join() !== kinds.join()) say("все", "не те виды заданий");
  if (tasks.map(maxPoints).join() !== points.join() || tasks.some((task) => task.points === undefined)) say("все", "не те баллы");
  if (minutes !== 45) say("все", "не то время");
  if (texts?.from !== "8" || texts.to !== "13" || texts.parts.length !== 2) say("8–13", "нужны два текста");
  const story = texts?.parts.map(({ paragraphs }) => paragraphs.join(" ")).join(" ") ?? "";

  for (const task of tasks) {
    if (seen.has(task.id)) say(task.label, `повтор: ${seen.get(task.id)}`);
    seen.set(task.id, `${number}/${task.label}`);
    if (task.kind !== "free") {
      const right = rightWorldAnswer(task as WorldTask);
      if (!isAnswered(task, right) || !isComplete(task, right) || !isCorrect(task, right)) say(task.label, "верный ответ не засчитан");
      if (!formatAnswer(task as Exclude<WorldTask, PatternTask>)) say(task.label, "нет ответа словами");
    }
    switch (task.kind) {
      case "digits": {
        const count = options[task.label];
        if (task.options.length !== count) say(task.label, `вариантов ${task.options.length}, а нужно ${count}`);
        const many = task.points === 2;
        if (many ? task.answer.length !== 2 : task.answer.length !== 1) say(task.label, "не столько верных номеров");
        if ([...task.answer].some((digit) => !task.options[Number(digit) - 1]) || [...task.answer].sort().join("") !== task.answer) say(task.label, "ответ не по списку");
        // Неверная цифра вместо верной — одна ошибка: у двухбалльного задания остаётся балл.
        const wrong = String(([...Array(task.options.length).keys()].map((index) => index + 1).find((digit) => !task.answer.includes(String(digit)))));
        const swapped = task.answer.slice(0, -1) + wrong;
        if (gradeWorld(task, swapped).points !== (many ? 1 : 0)) say(task.label, "одна ошибка считается не так");
        break;
      }
      case "match": {
        const most = task.options?.length ?? (task.figure?.kind === "library" ? task.figure.books.length : 0);
        if (task.answer.length !== task.rows.length || [...task.answer].some((digit) => Number(digit) < 1 || Number(digit) > most)) say(task.label, "ответ не по списку");
        if (task.label === "4" && (task.figure?.kind !== "library" || task.figure.shelves.join() !== task.rows.join() || new Set(task.answer).size !== task.rows.length)) say(task.label, "полки и книги не сходятся");
        if (task.label === "10") {
          if (task.options?.length !== task.rows.length + 1) say(task.label, "значений должно быть на одно больше, чем слов");
          for (const word of task.rows) if (!story.toLowerCase().includes(word.toLowerCase())) say(task.label, `слова «${word}» нет в тексте`);
        }
        const one = [...task.answer].map((digit, index) => (index === 0 ? String((Number(digit) % most) + 1) : digit)).join(";");
        if (gradeWorld(task, one).points !== task.points! - 1) say(task.label, "одна ошибка считается не так");
        break;
      }
      case "order": {
        const sorted = [...task.answer].sort().join("");
        if (sorted !== labels.slice(0, task.sentences.length).join("") || task.answer[task.first] !== "1") say(task.label, "порядок не перестановка с 1 на месте");
        break;
      }
      case "free": {
        const text = questionText(variant, task);
        const { free, figure } = task;
        if (free.kind === "dispute" && (figure?.kind !== "dispute" || !figure.people.some(({ name }) => name === free.right) || !text.includes("«"))) say(task.label, "спор не описан");
        if (free.kind === "authors" && free.examples.some((works) => works.length < 5)) say(task.label, "мало примеров произведений");
        if (free.kind === "reasoning" && !text.includes(texts?.parts[1].paragraphs[0] ?? "—")) say(task.label, "модель не получит текст");
        // При неполном ответе разбор показывает образец и под ним объяснение. Объяснение должно подсказывать, а не пересказывать образец.
        const sampleWords = wordsOf(free.sample);
        const repeated = [...sampleWords].filter((word) => wordsOf(task.explanation).has(word)).length;
        if (repeated / sampleWords.size > 0.4) say(task.label, "объяснение повторяет образец ответа");
        break;
      }
    }
  }
}

/** Слова от четырёх букв: короткие предлоги и союзы при сравнении текстов не считаем. */
function wordsOf(text: string): Set<string> {
  return new Set(text.toLowerCase().replaceAll("ё", "е").match(/[а-я]{4,}/g) ?? []);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Литературное чтение: вариантов ${reading.length}, заданий ${reading.reduce((sum, { tasks }) => sum + tasks.length, 0)}`);
