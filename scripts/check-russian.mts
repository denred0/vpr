// Проверяет варианты по русскому языку: структуру, ответы по тексту и подсчёт баллов.
// Запуск: node scripts/check-russian.mts
import { existsSync } from "node:fs";
import { isAnswered, isCorrect, maxPoints, variants, type DictationTask, type Task } from "../src/data/variants.ts";
import { dictationText, gradeRussian, readWords, rightAnswerOf, stressedAt } from "../src/lib/russian.ts";

const problems: string[] = [];
const labels = Array.from({ length: 15 }, (_, index) => String(index + 1));
const points = [7, 3, 4, 2, 1, 1, 2, 3, 2, 1, 1, 2, 1, 3, 3];
const russian = variants.filter((variant) => variant.subject === "russkiy");
const seen = new Map<string, string>();

for (const { number, tasks, reading, parts, minutes } of russian) {
  const say = (label: string, problem: string) => problems.push(`Вариант ${number}, задание ${label}: ${problem}`);
  if (tasks.map((task) => task.label).join() !== labels.join()) say("все", "не те номера");
  if (tasks.map(maxPoints).join() !== points.join()) say("все", "не те баллы");
  if (parts?.reduce((sum, part) => sum + part.tasks, 0) !== tasks.length || parts.reduce((sum, part) => sum + part.minutes, 0) !== minutes) say("все", "части не складываются в работу");

  const dictation = tasks[0] as DictationTask;
  const dictated = readWords(dictationText(dictation)).length;
  if (dictated < 75 || dictated > 85) say("1", `${dictated} слов, а нужно около 80`);
  for (const name of ["text", ...[dictation.title, ...dictation.sentences].keys()]) {
    if (!existsSync(`public${dictation.audio}/${name}.mp3`)) say("1", `нет записи ${name}.mp3`);
  }
  const read = reading ? readWords(reading.sentences.join(" ")).length : 0;
  if (read < 145 || read > 205) say("7", `в тексте ${read} слов, а нужно 150–200`);

  for (const task of tasks) {
    for (const key of [task.id, "free" in task || task.kind === "dictation" ? "" : task.kind === "sentence" ? task.sentence : JSON.stringify(rightOf(task))]) {
      if (key && seen.has(key)) say(task.label, `повтор: ${seen.get(key)}`);
      if (key) seen.set(key, `${number}/${task.label}`);
    }
    if (task.kind !== "free" && !isCorrect(task, rightOf(task))) say(task.label, "верный ответ не засчитан");
    // Предложение, на которое ссылается задание про текст для чтения.
    const sentence = reading?.sentences[parseInt(task.text.match(/(\d+)-(?:го|м) предложени/)?.[1] ?? "") - 1];
    const has = (words: string) => sentence !== undefined && sentence.includes(words);
    switch (task.kind) {
      case "sentence":
        if (dictation.sentences.filter((item) => item === task.sentence).length !== 1) say(task.label, "предложения нет в диктанте");
        if (task.ask === "parse" && task.speech.length !== readWords(task.sentence).length) say(task.label, "части речи не у всех слов");
        if (task.ask === "parse" && !task.text.includes(`${dictation.sentences.indexOf(task.sentence) + 1}-е предложение`)) say(task.label, "не тот номер предложения");
        break;
      case "stress":
        if (task.words.length !== 4 || task.words.some((word) => stressedAt(word) < 0 || word.match(/[А-ЯЁ]/g)?.length !== 1)) say(task.label, "ударение отмечено не везде");
        break;
      case "morphemes":
        if (!has(task.answer.replaceAll("|", "")) || task.answer.split("|").length !== task.scheme.length) say(task.label, "слово не подходит к предложению или схеме");
        break;
      case "adjective":
        if (!has(task.phrase)) say(task.label, "пары нет в предложении");
        break;
      case "word":
        if (task.label === "13" && !has(task.answer)) say(task.label, "слова нет в предложении");
        if (task.label === "5" && !task.quote?.toLowerCase().includes(task.answer)) say(task.label, "слова нет в списке");
        if (task.label === "6" && readWords(task.quote ?? "").includes(task.answer)) say(task.label, "слово в предложении написано без ошибки");
    }
    if ("free" in task && task.free && "word" in task.free && !has(task.free.word)) {
      const place = reading?.sentences[task.free.sentence - 1];
      if (!place?.includes(task.free.word)) say(task.label, "слова нет в предложении");
    }
  }
  console.log(`Вариант ${number}: диктант ${dictated} слов, текст ${read} слов`);
}

function rightOf(task: Task): string {
  if (task.kind === "word") return task.answer;
  return "audio" in task || "free" in task || ["sentence", "stress", "morphemes", "adjective"].includes(task.kind) ? rightAnswerOf(task as Parameters<typeof rightAnswerOf>[0]) : "";
}

const task = (label: string) => russian[0].tasks.find((item) => item.label === label) as Parameters<typeof gradeRussian>[0];
const answers: [label: string, answer: string, points: number][] = [
  ["1", "0;0", 7], ["1", "1;0", 6], ["1", "3;0", 5], ["1", "5;2", 2], ["1", "6;3", 0], ["1", "0;9", 4],
  ["1", "?0;0", 0], ["1", "written", 0], ["1", "Лесная столовая", 0],
  ["2", "y;y;0;0", 3], ["2", "y;y;1;0", 2], ["2", "y;y;0;1", 2], ["2", "y;y;2;0", 1], ["2", "y;y;0;2", 1], ["2", "y;y;2;1", 1],
  ["2", "y;y;1;2", 0], ["2", "y;y;3;0", 0], ["2", "y;n;0;0", 0], ["2", "n;;0;0", 0],
  ["2", "?y;y;0;0", 0], ["2", "y;;0;0", 0], ["2", "written", 0], ["2", "Утром к ней прилетели синицы", 0],
  ["3", "y;y;0;0", 4], ["3", "y;y;1;0", 3], ["3", "y;n;0;0", 3], ["3", "y;y;2;0", 2], ["3", "y;n;6;0", 0], ["3", "n;;0;0", 0],
  ["4", "4;3;4;3", 2], ["4", "4;3;4;1", 1], ["4", "1;3;4;1", 0], ["4", "4;3", 0],
  ["12", "нит|к|и", 2], ["12", "нитк|и", 1], ["12", "нитки", 0], ["12", "разн|ы|е", 0],
  ["14", "странной затеей;единственное;женский;творительный", 3],
  ["14", "Странной затеей.;единственное;женский;предложный", 2],
  ["14", "странной затеей;единственное;мужской;предложный", 1],
  ["14", "затеей;единственное;женский;творительный", 0],
];
for (const [label, answer, expected] of answers) {
  const found = isAnswered(task(label), answer) ? gradeRussian(task(label), answer).points : 0;
  if (found !== expected) problems.push(`Задание ${label}, ответ «${answer.slice(0, 60)}»: баллов ${found}, а должно быть ${expected}`);
}

console.log(problems.length ? problems.join("\n") : `Всё сошлось: вариантов ${russian.length}, случаев ${answers.length}`);
process.exitCode = problems.length ? 1 : 0;
