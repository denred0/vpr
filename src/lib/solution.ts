import { isAnswered, isCorrect, isRussian, isWorld, maxPoints, needsModel, pointsWithoutSolution, type Review, type Task } from "../data/variants.ts";
import { gradeRussian, isChecked, isNotebook } from "./russian.ts";
import { gradeWorld } from "./world.ts";

/**
 * Проверка решения, которое ученик записал своими словами. Находим в тексте равенства
 * («95 + 35 = 130»), пересчитываем их и смотрим, ведут ли они от условия к ответу.
 * Слова не понимаем: если уверенности нет, так и говорим и балл не снижаем.
 */
export type SolutionCheck = {
  status: "empty" | "full" | "slip" | "wrong" | "unsure";
  message: string;
  /** Неверные равенства и то, что должно было получиться. */
  mistakes: { text: string; right?: number }[];
};

type Sign = "+" | "-" | "*" | "/";
type Token = { kind: "number"; value: number; unit: boolean } | { kind: Sign | "(" | ")" | "=" | "rest" | "break" };
type Substitute = (value: number) => number;
type Expression = {
  text: string;
  numbers: number[];
  /** Число без действий. */
  bare: boolean;
  evaluate: (substitute: Substitute) => number;
  /** Частное и остаток, если это деление двух чисел. */
  divide?: { by: number };
};
type Chain = { parts: Expression[]; rest?: number };

const signs: Record<Sign, string> = { "+": "+", "-": "−", "*": "·", "/": ":" };
const asWritten: Substitute = (value) => value;
/** Во сколько раз отличаются соседние единицы измерения. */
const unitRatios = [10, 60, 100, 1000, 10000];

export function checkSolution(task: Task, solution = "", answer = ""): SolutionCheck {
  const result = (status: SolutionCheck["status"], message: string, mistakes: SolutionCheck["mistakes"] = []) => ({ status, message, mistakes });
  if (task.kind !== "number" || solution.trim() === "") return result("empty", "Поле для решения пустое.");

  const right = isCorrect(task, answer);
  const target = task.fields[0].answer;
  const chains = readChains(solution);
  const reference = follow(readChains(task.explanation), () => true);
  const given = new Set([...(task.text.match(/\d+/g) ?? []).map(Number), ...reference.data, ...unitRatios]);
  const work = follow(chains, (value) => given.has(value));
  const { mistakes } = work;

  if (mistakes.length > 1) return result("wrong", "В вычислениях несколько ошибок.", mistakes);
  if (mistakes.length === 1) {
    // Если исправить единственную ошибку и прийти к верному ответу, ход решения правильный.
    const sound = right || work.trueResults.includes(target);
    return sound
      ? result("slip", "Ход решения верный, но в вычислениях одна ошибка.", mistakes)
      : result("wrong", "В вычислениях ошибка, и к верному ответу решение не ведёт.", mistakes);
  }
  if (chains.length === 0) return result("unsure", "Сайт проверяет только действия с числами, а в решении их не нашёл. Записывай так: 12 + 8 = 20.");
  if (task.label === "11") return result("unsure", "Ошибок в вычислениях нет. Рассуждение сайт проверить не может.");
  if (!right) {
    return work.results.at(-1) === target
      ? result("unsure", `В решении получилось ${target}, а в ответе записано другое число.`)
      : result("wrong", "Посчитано без ошибок, но к верному ответу решение не ведёт.");
  }
  if (work.unknown !== undefined) return result("unsure", `Непонятно, откуда взялось число ${work.unknown}. Нужно записать и то действие, где оно получилось.`);
  if (!work.results.includes(target)) return result("unsure", "Вычисления верны, но решение не доведено до ответа.");
  const missing = reference.data.find((value) => !work.used.has(value) && !work.used.has(reference.converted.get(value) ?? value));
  if (missing !== undefined) return result("unsure", `Вычисления верны, но в решении не видно числа ${missing}.`);
  return result("full", "Решение верное.");
}

/** Что ученик оставил в задании и что об этом сказала модель. */
export type Given = { answer?: string; solution?: string; review?: Review };
/** unchecked — ответ есть, но модель до него не добралась или работу в тетради ещё не проверили. */
export type Outcome = "right" | "partial" | "wrong" | "empty" | "unchecked";

/** Итог любого задания: баллы и как его показывать. */
export function resultOf(task: Task, { answer = "", solution = "", review }: Given): { points: number; outcome: Outcome; assumed: boolean } {
  if (needsModel(task, answer)) {
    if (!review) return { points: 0, outcome: "unchecked", assumed: false };
    return { points: review.points, outcome: review.points === maxPoints(task) ? "right" : review.points > 0 ? "partial" : "wrong", assumed: false };
  }
  if (isNotebook(task) && isAnswered(task, answer) && !isChecked(task, answer)) return { points: 0, outcome: "unchecked", assumed: false };
  const { points, assumed } = isRussian(task)
    ? { ...gradeRussian(task, answer), assumed: false }
    : isWorld(task)
      ? { ...gradeWorld(task, answer), assumed: false }
      : pointsFor(task, answer, solution);
  const outcome = !isAnswered(task, answer) ? "empty" : isCorrect(task, answer) ? "right" : points > 0 ? "partial" : "wrong";
  return { points, outcome, assumed };
}

/** Баллы за задание. assumed — решение не проверено, поверили, что оно верное. */
export function pointsFor(task: Task, answer = "", solution = ""): { points: number; assumed: boolean } {
  const right = isCorrect(task, answer);
  if (!task.needsSolution) return { points: right ? maxPoints(task) : 0, assumed: false };
  const { status } = checkSolution(task, solution, answer);
  if (status === "slip") return { points: 1, assumed: false };
  if (status === "wrong" || !right) return { points: 0, assumed: false };
  return { points: maxPoints(task), assumed: status !== "full" };
}

/** Сколько будет баллов, если непроверенного решения на самом деле нет. */
export function surePoints(task: Task, answer = "", solution = ""): number {
  const { points, assumed } = pointsFor(task, answer, solution);
  return assumed ? pointsWithoutSolution(task) : points;
}

/** Проходит равенства по порядку: что из чего получилось и где ошибка. */
function follow(chains: Chain[], isGiven: (value: number) => boolean) {
  const mistakes: SolutionCheck["mistakes"] = [];
  const derived = new Set<number>();
  const used = new Set<number>();
  const data: number[] = [];
  const converted = new Map<number, number>();
  const results: number[] = [];
  const trueResults: number[] = [];
  /** Ошибочный результат и верный: дальше считаем, как если бы ошибки не было. */
  const corrections = new Map<number, number>();
  const correct: Substitute = (value) => corrections.get(value) ?? value;
  let unknown: number | undefined;

  function consume({ numbers, bare, text }: Expression) {
    if (bare) return;
    for (const value of numbers) {
      if (!derived.has(value) && !data.includes(value)) data.push(value);
      if (!derived.has(value) && !isGiven(value)) unknown ??= value;
      used.add(value);
      if (converted.has(value)) used.add(converted.get(value)!);
      // Сложение одинаковых чисел вместо умножения: «36 + 36 + 36» использует и число 3.
      const repeats = numbers.filter((other) => other === value).length;
      if (repeats > 1 && text.includes("+")) used.add(repeats);
    }
  }

  function record(claimed: number, actual: number) {
    derived.add(claimed);
    results.push(claimed);
    trueResults.push(actual);
    if (claimed !== actual && !isGiven(claimed)) corrections.set(claimed, actual);
  }

  for (const { parts, rest } of chains) {
    consume(parts[0]);
    for (let i = 1; i < parts.length; i++) {
      const [left, right] = [parts[i - 1], parts[i]];
      if (left.bare && right.bare) {
        // «6 м = 600 см»
        const [small, large] = [left.numbers[0], right.numbers[0]].sort((a, b) => a - b);
        if (unitRatios.includes(large / small)) {
          derived.add(right.numbers[0]);
          converted.set(right.numbers[0], left.numbers[0]);
        }
        continue;
      }
      const hasRest = rest !== undefined && i === parts.length - 1 && left.divide !== undefined;
      const value = left.evaluate(asWritten);
      const written = right.evaluate(asWritten);
      const equal = hasRest ? written === Math.floor(value) && Math.round((value - written) * left.divide!.by) === rest : value === written;
      // «95 + 35 = 130 + 10 = 140»: запись неточная, но посчитано верно.
      const runOn = !right.bare && value === right.numbers[0];
      if (!equal && !runOn) mistakes.push({ text: `${left.text} = ${right.text}`, right: right.bare && Number.isInteger(value) ? value : undefined });
      if (runOn) derived.add(value);
      consume(right);
      if (right.bare) record(written, hasRest && equal ? written : left.evaluate(correct));
      else if (left.bare) record(value, right.evaluate(correct));
    }
  }
  // Переведённое число («600») само по себе данное из условия.
  for (const value of converted.keys()) if (used.has(value) && !data.includes(value)) data.push(value);
  return { mistakes, derived, used, data, converted, results, trueResults, unknown };
}

/** Достаёт из текста цепочки равенств, слова и единицы измерения пропускает. */
function readChains(text: string): Chain[] {
  const tokens = tokenize(text);
  const chains: Chain[] = [];
  let at = 0;

  function factor(): Expression | undefined {
    const token = tokens[at];
    if (token?.kind === "number") {
      at++;
      const { value } = token;
      return { text: String(value), numbers: [value], bare: true, evaluate: (substitute) => substitute(value) };
    }
    if (token?.kind !== "(") return undefined;
    const start = at++;
    const inner = operation(["+", "-"], () => operation(["*", "/"], factor));
    if (!inner || tokens[at]?.kind !== ")") {
      at = start;
      return undefined;
    }
    at++;
    return { ...inner, text: `(${inner.text})` };
  }

  function operation(kinds: Sign[], operand: () => Expression | undefined): Expression | undefined {
    let left = operand();
    while (left && kinds.includes(tokens[at]?.kind as Sign)) {
      const sign = tokens[at++].kind as Sign;
      const right = operand();
      if (!right) {
        at--;
        break;
      }
      left = combine(left, sign, right);
    }
    return left;
  }
  const expression = () => operation(["+", "-"], () => operation(["*", "/"], factor));

  while (at < tokens.length) {
    const first = expression();
    if (!first) {
      at++;
      continue;
    }
    const parts = [first];
    while (tokens[at]?.kind === "=") {
      at++;
      const next = expression();
      if (!next) break;
      parts.push(next);
    }
    let rest: number | undefined;
    const after = tokens[at + 1];
    if (tokens[at]?.kind === "rest" && after?.kind === "number") {
      rest = after.value;
      at += 2;
    }
    // «= 3 м 20 см»: составную величину не разбираем, такое равенство пропускаем.
    const [last, next] = [tokens[at - 1], tokens[at]];
    const compound = parts.length > 1 && last?.kind === "number" && last.unit && next?.kind === "number" && next.unit && !isSign(tokens[at + 1]);
    if (compound) {
      at++;
      parts.pop();
    }
    if (parts.length > 1) chains.push({ parts, rest });
  }
  return chains;
}

const isSign = (token?: Token) => token !== undefined && token.kind in signs;

function combine(left: Expression, sign: Sign, right: Expression): Expression {
  return {
    text: `${left.text} ${signs[sign]} ${right.text}`,
    numbers: [...left.numbers, ...right.numbers],
    bare: false,
    divide: sign === "/" && left.bare && right.bare ? { by: right.numbers[0] } : undefined,
    evaluate(substitute) {
      const [a, b] = [left.evaluate(substitute), right.evaluate(substitute)];
      return sign === "+" ? a + b : sign === "-" ? a - b : sign === "*" ? a * b : a / b;
    },
  };
}

function tokenize(text: string): Token[] {
  const clean = withoutStepNumbers(
    text
      .toLowerCase()
      .replace(/[  \t]/g, " ")
      .replace(/[−–—]/g, "-")
      .replace(/[·•∙⋅×]/g, "*")
      .replace(/÷/g, ":")
      .replace(/(\d) *[xх] *(?=[\d(])/g, "$1*")
      // «км/ч» — единица, а не деление
      .replace(/([а-яёa-z]\.?)\/(?=[а-яёa-z])/g, "$1")
      .replace(/\(? *ост[а-яё]*\.? *(\d+) *\)?/g, " ~ $1 ")
      .replace(/\(([^()\d]*[а-яёa-z][^()\d]*)\)/g, " $1 "),
  )
    // «1 800» — одно число, а «= 70 200 − 70» — конец одного действия и начало другого
    .replace(/(=? *)(?<!\d)(?<!\d )(\d{1,2}) (\d{3})(?!\d)( *[-+*:/])?/g, (whole, before: string, head: string, tail: string, after = "") =>
      before.includes("=") && after ? whole : `${before}${head}${tail}${after}`,
    );

  const tokens: Token[] = [];
  for (const [piece] of clean.matchAll(/\d+|[а-яёa-z]+:?|[-+*/:()=~]|[\n;,?!<>]/g)) {
    const last = tokens.at(-1);
    if (/^\d/.test(piece)) tokens.push({ kind: "number", value: Number(piece), unit: false });
    else if (/^[а-яёa-z]/.test(piece)) {
      if (last?.kind === "number") last.unit = true;
      // «130 — стоила покупка»: тире перед словом не вычитание
      else if (last && (isSign(last) || last.kind === "=")) tokens[tokens.length - 1] = { kind: "break" };
      if (piece.endsWith(":")) tokens.push({ kind: "break" });
    } else if (/[\n;,?!<>]/.test(piece)) tokens.push({ kind: "break" });
    else if (piece === "~") tokens.push({ kind: "rest" });
    else tokens.push({ kind: (piece === ":" ? "/" : piece) as Sign });
  }
  return tokens;
}

/** Убирает номера действий «1)» и «1.», не трогая скобки выражений. */
function withoutStepNumbers(text: string): string {
  return text
    .split("\n")
    .map((line) => {
      let depth = 0;
      return line.replace(/^ *\d{1,2}\. +/, "").replace(/(?<=^|[\s;,.])\d{1,2} ?\)|[()]/g, (found) => {
        if (found === "(") depth++;
        else if (depth > 0) depth--;
        else if (found !== ")") return "\n";
        return found;
      });
    })
    .join("\n");
}
