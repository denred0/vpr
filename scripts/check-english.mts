// Проверяет варианты по английскому: структуру по образцу 2027 года, записи и подсчёт баллов.
// Запуск: node scripts/check-english.mts
import { existsSync } from "node:fs";
import { formatAnswer, isAnswered, isComplete, isCorrect, maxPoints, variants, type FormTask, type QuizTask } from "../src/data/variants.ts";
import { checkForm, markField, quizLetters, quizNotes } from "../src/lib/english.ts";
import { markScales } from "../src/lib/marks.ts";
import { gradeWorld, rightWorldAnswer } from "../src/lib/world.ts";

const problems: string[] = [];
// 4 задания, 25 баллов, 45 минут.
const kinds = ["quiz", "quiz", "quiz", "form"];
const points = [5, 5, 5, 10];
// Ответы образца ФИОКО: свои варианты не должны их повторять.
const demo = ["13113", "13222", "21312"];
const numbers = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const english = variants.filter((variant) => variant.subject === "angliyskiy");
const seen = new Set<string>();
// Ответы одного задания в разных вариантах не повторяются, иначе их легко запомнить.
const answers = new Map<string, number>();

for (const variant of english) {
  const { number, tasks, minutes } = variant;
  const say = (label: string, problem: string) => problems.push(`Вариант ${number}, задание ${label}: ${problem}`);
  if (tasks.map((task) => task.label).join() !== "1,2,3,4") say("все", "не те номера");
  if (tasks.map((task) => task.kind).join() !== kinds.join()) say("все", "не те виды заданий");
  if (tasks.map(maxPoints).join() !== points.join()) say("все", "не те баллы");
  if (minutes !== 45) say("все", "не то время");

  for (const task of tasks) {
    if (seen.has(task.id)) say(task.label, "повтор номера задания");
    seen.add(task.id);
    if (task.kind === "quiz") {
      const key = `${task.label}:${task.answer}`;
      if (answers.has(key)) say(task.label, `ответ ${task.answer} как в варианте ${answers.get(key)}`);
      answers.set(key, number);
    }
    if (task.kind !== "quiz" && task.kind !== "form") continue;
    const right = rightWorldAnswer(task);
    if (!isAnswered(task, right) || !isComplete(task, right) || !isCorrect(task, right)) say(task.label, "верный ответ не засчитан");
    if (gradeWorld(task, right).points !== maxPoints(task)) say(task.label, "за верный ответ не полный балл");
    if (gradeWorld(task, "").points !== 0) say(task.label, "за пустой ответ есть баллы");
    if (!formatAnswer(task)) say(task.label, "нет ответа словами");
    if (task.kind === "quiz") checkQuiz(task, say);
    else checkFormTask(task, say);
  }
}

function checkQuiz(task: QuizTask, say: (label: string, problem: string) => void) {
  const { label, questions, answer, listening, passage } = task;
  if (questions.length !== 5 || questions.some(({ options }) => options.length !== 3)) say(label, "нужно пять вопросов по три варианта");
  if (!/^[123]{5}$/.test(answer)) say(label, "ответ — пять цифр от 1 до 3");
  if (new Set(answer).size === 1) say(label, "все ответы под одной цифрой");
  if (demo.includes(answer)) say(label, "ответ как в образце ФИОКО");
  for (const { options } of questions) if (new Set(options).size !== 3) say(label, "варианты повторяются");
  // Неверная цифра в одном месте отнимает ровно балл.
  const one = [...answer].map((digit, index) => (index === 0 ? String((Number(digit) % 3) + 1) : digit)).join(";");
  if (gradeWorld(task, one).points !== 4) say(label, "одна ошибка считается не так");
  // Разбор показывается по пунктам: буквы по порядку, цифры как в ответе.
  const notes = quizNotes(task);
  if (notes.map(({ letter }) => letter).join("") !== quizLetters.slice(0, 5).join("")) say(label, "разбор не по буквам A–E");
  else if (notes.map(({ digit }) => digit).join("") !== answer) say(label, "цифры в разборе не совпадают с ответом");

  if (label === "1") {
    if (!listening || passage) return say(label, "нужна запись и не нужен текст");
    if (!existsSync(`public${listening.audio}`)) say(label, `нет записи ${listening.audio}: node --env-file=.env.local scripts/make-audio.mts`);
    if (listening.lines.some(({ who }) => !listening.speakers[who])) say(label, "у реплики нет голоса");
    // Двое говорящих одним голосом звучали бы как один человек.
    const voices = Object.values(listening.speakers);
    if (new Set(voices).size !== voices.length) say(label, "у двух говорящих один голос");
    // В тексте записи у каждой буквы одна реплика, где звучит ответ.
    const marked = listening.lines.map(({ answers = "" }) => answers).join("");
    if ([...marked].sort().join("") !== "ABCDE") say(label, `в тексте записи отмечены ответы «${marked}»`);
    const words = listening.lines.map(({ says }) => says).join(" ").split(/\s+/).length;
    // До минуты звучания: при нашей скорости это около 150 слов.
    if (words < 80 || words > 150) say(label, `в диалоге ${words} слов`);
    if (questions.some(({ question }) => !question)) say(label, "у вопроса нет текста");
  }
  if (label === "2") {
    if (!passage || listening) return say(label, "нужен текст");
    const words = passage.paragraphs.join(" ").split(/\s+/).length;
    // Описание ВПР: текст для чтения до 160 слов.
    if (words < 100 || words > 160) say(label, `в тексте ${words} слов`);
    if (questions.some(({ question }) => !question)) say(label, "у вопроса нет текста");
  }
  if (label === "3") {
    if (!passage) return say(label, "нужен рассказ с пропусками");
    const gaps = passage.paragraphs.join(" ").match(/[A-E](?=_{3,})/g)?.join("") ?? "";
    if (gaps !== "ABCDE") say(label, `пропуски по порядку: ${gaps}`);
    if (questions.some(({ question }) => question)) say(label, "в грамматике вопросы не нужны");
  }
}

function checkFormTask(task: FormTask, say: (label: string, problem: string) => void) {
  const { label, fields, passage } = task;
  if (fields.length !== 8) say(label, "в анкете восемь пунктов");
  const text = passage.paragraphs.join(" ").toLowerCase();
  for (const { name, answers, not = [] } of fields) {
    const word = answers[0];
    if (/\s/.test(word)) say(label, `${name}: ответ не одно слово`);
    if (!numbers.includes(word.toLowerCase()) && !text.includes(word.toLowerCase())) say(label, `${name}: слова «${word}» нет в тексте`);
    if (markField(word, answers) !== "right") say(label, `${name}: ответ из ключа не засчитан`);
    for (const other of not) if (markField(other, answers, not) !== "wrong") say(label, `${name}: «${other}» засчитано`);
  }
  // Ошибки в написании: до двух не снижают К2, три-четыре — минус балл, пять и больше — минус два.
  const misspelled = (count: number) => fields.map(({ answers }, index) => (index < count ? answers[0] + "x" : answers[0])).join(";");
  for (const [count, total] of [[2, 10], [3, 9], [5, 8]]) {
    if (checkForm(task, misspelled(count)).points !== total) say(label, `${count} ошибки в написании дают не ${total}`);
  }
  if (checkForm(task, fields.map(() => "zzz").join(";")).points !== 0) say(label, "без верных пунктов есть баллы за орфографию");
}

// Правила проверки слова в анкете.
const cases: [written: string, answers: string[], mark: string, not?: string[]][] = [
  ["Russia", ["Russia"], "right"],
  ["russia", ["Russia"], "spelling"],
  ["Rusia", ["Russia"], "spelling"],
  ["Russian", ["Russia"], "wrong", ["Russian"]],
  ["Kazan", ["Russia"], "wrong"],
  ["10", ["ten", "Ten"], "number"],
  ["a parrot", ["parrot"], "right"],
  ["the parrot.", ["parrot"], "right"],
  ["two sisters", ["three"], "words"],
  ["two", ["three"], "wrong"],
  ["Alnia", ["Alina"], "spelling"],
  ["dog", ["cat"], "wrong"],
  ["  ", ["cat"], "empty"],
];
for (const [written, answers, mark, not] of cases) {
  const got = markField(written, answers, not);
  if (got !== mark) problems.push(`Анкета: «${written}» оценено как ${got}, а нужно ${mark}`);
}

const scale = markScales.angliyskiy;
if (!scale || scale.at(-1)!.from > 25) problems.push("Нет шкалы оценок по английскому");

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
const count = english.reduce((sum, variant) => sum + variant.tasks.length, 0);
console.log(`Английский язык: вариантов ${english.length}, заданий ${count}`);
