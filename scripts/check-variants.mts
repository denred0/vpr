// Решает задания всех вариантов заново и сверяет с ответами на сайте.
// Запуск: node scripts/check-variants.mts
import { isCorrect, maxPoints, variants as allVariants, type Figure, type Task } from "../src/data/variants.ts";

/** Русский язык проверяет check-russian.mts. */
const variants = allVariants.filter((variant) => variant.subject === "matematika");
const problems: string[] = [];
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);

/** Перебор: решение обязано быть ровно одно. */
function only(numbers: number[], fits: (n: number) => boolean): number {
  const found = numbers.filter(fits);
  if (found.length !== 1) throw new Error(`решений ${found.length}, а должно быть одно`);
  return found[0];
}
const positive = range(1, 2000);

function figureOf<K extends Figure["kind"]>(variant: number, label: string, kind: K) {
  const figure = taskOf(variant, label).figure;
  if (figure?.kind !== kind) throw new Error(`нет рисунка ${kind}`);
  return figure as Extract<Figure, { kind: K }>;
}
function taskOf(variant: number, label: string): Task {
  return variants.find((item) => item.number === variant)!.tasks.find((task) => task.label === label)!;
}

const price = (variant: number, name: string) =>
  figureOf(variant, "3", "prices").items.find((item) => item.name === name)!.price;
const table = (variant: number, label: string) => {
  const { head, rows } = figureOf(variant, label, "table");
  const column = (name: string) => rows.map((row) => parseInt(row[head.indexOf(name)]));
  const row = (name: string) => rows.find(([first]) => first === name)!.slice(1).map((cell) => parseInt(cell));
  return { names: rows.map(([first]) => first), columns: head.slice(1), column, row, cell: (r: string, c: string) => column(c)[rows.findIndex(([first]) => first === r)] };
};
const bar = (variant: number, label: string, name: string) => figureOf(variant, label, "bars").items.find((item) => item.name === name)!.value;
/** Имя с наибольшим (или наименьшим) числом. Ничья — ошибка в задании. */
function leader(names: string[], values: number[], best: typeof Math.max = Math.max): string {
  const found = names.filter((_, i) => values[i] === best(...values));
  if (found.length !== 1) throw new Error("ничья в таблице");
  return found[0];
}

function edgesOf(variant: number) {
  const { outline } = figureOf(variant, "5.1", "grid");
  if (figureOf(variant, "5.2", "grid").outline !== outline) throw new Error("в 5.1 и 5.2 разные фигуры");
  const edges = outline.map((point, i) => [point, outline[(i + 1) % outline.length]] as const);
  if (edges.some(([a, b]) => a[0] !== b[0] && a[1] !== b[1])) throw new Error("сторона идёт не по клеткам");
  return edges;
}
const perimeter = (variant: number) => sum(edgesOf(variant).map(([a, b]) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])));
/** Площадь поштучно: клетка внутри, если слева от её центра нечётное число вертикальных сторон. */
function area(variant: number) {
  const edges = edgesOf(variant);
  const inside = (x: number, y: number) =>
    edges.filter(([a, b]) => a[0] === b[0] && a[0] < x && Math.min(a[1], b[1]) < y && y < Math.max(a[1], b[1])).length % 2 === 1;
  return sum(range(0, 20).map((x) => range(0, 20).filter((y) => inside(x + 0.5, y + 0.5)).length));
}

const clock = (minutes: number) => `${Math.floor(minutes / 60)};${minutes % 60}`;
const at = (hours: number, minutes: number) => hours * 60 + minutes;
/** Задание 10: слово с рисунка или вторая половина узора. Узор отражаем по координатам клеток. */
function mirrored(variant: number): string {
  const task = taskOf(variant, "10");
  if (task.kind !== "pattern") return figureOf(variant, "10", "mirror").word;
  const { axis, half } = task;
  const [height, width] = [half.length, half[0].length];
  if (half.some((row) => row.length !== width)) throw new Error("ряды узора разной длины");
  const answer = range(0, height - 1).map((y) =>
    range(0, width - 1).map((x) => (axis === "vertical" ? half[y][width - 1 - x] : half[height - 1 - y][x])).join(""),
  );
  if (answer.join() === half.join()) throw new Error("узор можно просто скопировать, симметрию он не проверяет");
  return answer.join("/");
}

type Solver = () => number | string;
// Условия здесь записаны отдельно от объяснений на сайте, чтобы ошибка в одном месте не повторилась в другом.
const solvers: Record<number, Record<string, Solver>> = {
  1: {
    "1": () => 93 - 47,
    "2": () => 6 * 13 - 4 * 9,
    "3": () => 200 - price(1, "Альбом") - 2 * price(1, "Ручка"),
    "4": () => clock(at(10, 45) + at(1, 20)),
    "6.1": () => ({ Синицы: "Синиц", Воробьи: "Воробьёв", Снегири: "Снегирей" })[leader(table(1, "6.1").columns, table(1, "6.1").row("Второй"))]!,
    "6.2": () => sum(table(1, "6.2").column("Снегири")),
    "7": () => 8 * (703 - 468) - 950,
    "8": () => only(positive, (n) => 4 * 80 + n * 40 === 600),
    "9": () => only(positive, (v) => v * 4 === 8 * 3),
    "11": () => only(range(1, 9), (big) => range(1, 9).some((small) => small * 4 + big * 7 === 38)),
  },
  2: {
    "1": () => 124 - 58,
    "2": () => 64 - 5 * 9 + 17,
    "3": () => 3 * price(2, "Огурцы") + price(2, "Тыква"),
    "4": () => at(16, 35) + 50 - at(17, 10),
    "6.1": () => leader(table(2, "6.1").columns, table(2, "6.1").row("Ноябрь")),
    "6.2": () => sum(table(2, "6.2").column("4 «Б»")),
    "7": () => (1504 - 1288) / 4 + 367,
    "8": () => only(positive, (n) => 4 * 800 + n * 300 === 5000),
    "9": () => (90 / 30) * 25,
    "11": () => only(positive, (melon) => 4 * melon - 2 === 2 * melon + 4),
  },
  3: {
    "1": () => 70 - 26,
    "2": () => 3 * 16 + 42 / 7,
    "3": () => table(3, "3").cell("Аквариум", "Взрослый") + 2 * table(3, "3").cell("Аквариум", "Детский"),
    "4": () => clock(at(13, 15) - at(11, 40)),
    "6.1": () => table(3, "6.1").cell("Алина", "2-й тур"),
    "6.2": () => leader(table(3, "6.2").names, table(3, "6.2").names.map((name) => sum(table(3, "6.2").row(name).slice(0, 2)))),
    "7": () => 43 * 9 - 36000 / 400,
    "8": () => only(positive, (n) => 6 * 200 + n * 100 === 2000),
    "9": () => 3 * 70 + 2 * 45,
    "11": () => only(positive, (seats) => range(1, seats).join("").length === 69),
  },
  4: {
    "1": () => 352 - 37,
    "2": () => 54 / (15 - 6) + 8,
    "3": () => 500 - table(4, "3").cell("Суп", "Цена") - table(4, "3").cell("Блины", "Цена") - table(4, "3").cell("Компот", "Цена"),
    "4": () => {
      const weekday = (day: number) => new Date(Date.UTC(2027, 2, day)).toLocaleDateString("ru-RU", { weekday: "long", timeZone: "UTC" });
      if (weekday(9) !== "вторник") throw new Error("9 марта 2027 года не вторник");
      return weekday(26)[0].toUpperCase() + weekday(26).slice(1);
    },
    "6.1": () => leader(table(4, "6.1").names, table(4, "6.1").column("Эскимо")),
    "6.2": () => sum(table(4, "6.2").row("Суббота")),
    "7": () => (286 + 194) * 12 - 75,
    "8": () => only(positive, (n) => 12 * 150 + n * 120 === 3000),
    "9": () => only(positive, (v) => 2 * 12 + 2 * v === 42),
    "11": () => only(range(1, 59), (n) => n % 6 === 5 && n % 7 === 6),
  },
  5: {
    "1": () => 106 - 49,
    "2": () => 28 + 6 * 4 - 33,
    "3": () => 500 - price(5, "Скакалка") - price(5, "Обруч"),
    "4": () => clock(at(18, 10) - at(1, 30)),
    "6.1": () => leader(table(5, "6.1").columns, table(5, "6.1").row("Третий"), Math.min),
    "6.2": () => sum(table(5, "6.2").column("Марк").slice(-2)),
    "7": () => 5600 / 70 + 308 * 6,
    "8": () => only(positive, (n) => 8 * 60 + n * 30 === 900),
    "9": () => only(positive, (hours) => hours * 80 === 4 * 60),
    "11": () => {
      const blue = only(range(1, 100), (n) => [41, 44, 46].includes(n + 3 * n));
      return 3 * blue;
    },
  },
  6: {
    "1": () => 48 + 37 - 26,
    "2": () => (72 - 16) / 8 + 25,
    "3": () => 5 * price(6, "Тетрадь") - price(6, "Альбом"),
    "4": () => clock(at(24 + 6, 15) - at(22, 40)),
    "6.1": () => bar(6, "6.1", "Вт"),
    "6.2": () => bar(6, "6.2", "Чт") - bar(6, "6.2", "Ср"),
    "7": () => 3648 / 6 + 27 * 14,
    "8": () => only(positive, (n) => 6 * 400 + n * 200 === 5000),
    "9": () => (14 + 16) * 2,
    "11": () => only(range(0, 14), (chairs) => chairs * 4 + (14 - chairs) * 3 === 47),
  },
  7: {
    "1": () => 63 - 28 + 17,
    "2": () => 5 * (31 - 17) - 29,
    "3": () => 8 * table(7, "3").cell("Лепка", "1 занятие") - table(7, "3").cell("Лепка", "Абонемент на 8 занятий"),
    "4": () => `${Math.floor((4300 - 1850) / 1000)};${(4300 - 1850) % 1000}`,
    "6.1": () => leader(table(7, "6.1").names, table(7, "6.1").column("3-и классы"), Math.min),
    "6.2": () => sum(table(7, "6.2").row("Хор")),
    "7": () => 9000 - 246 * 35,
    "8": () => only(positive, (grams) => 20 * grams + 2000 === 17000),
    "9": () => 180 / 2 - 180 / 3,
    "11": () => (54 / (4 - 1)) * (9 - 1),
  },
  8: {
    "1": () => 300 - 84,
    "2": () => 81 / 9 + 6 * 7,
    "3": () => only(positive, (n) => 2 * price(8, "Мяч") + n * price(8, "Скакалка") === 1500),
    "4": () => clock(at(8, 30) + 40 + 15),
    "6.1": () => {
      const { items } = figureOf(8, "6.1", "bars");
      if (new Set(items.map(({ value }) => value)).size !== items.length) throw new Error("ничья на диаграмме");
      return [...items].sort((a, b) => b.value - a.value)[2].name;
    },
    "6.2": () => bar(8, "6.2", "Футбол") + bar(8, "6.2", "Хоккей") + bar(8, "6.2", "Шахматы"),
    "7": () => ((5012 - 3476) / 8) * 9,
    "8": () => only(positive, (n) => 8 * 45 + n * 15 === 600),
    "9": () => only(positive, (hours) => 4 * 5 + hours * 4 === 36),
    // Сколько наклеек было у Веры, неизвестно: ответ обязан быть одним для любого числа.
    "11": () => only([...new Set(range(0, 50).map((vera) => vera + 18 - 5 - (vera + 5)))], () => true),
  },
  9: {
    "1": () => 27 + 45 - 38,
    "2": () => 90 - (14 + 22) / 4,
    "3": () => {
      const basket = (place: string) => 2 * table(9, "3").cell("Яблоки", place) + table(9, "3").cell("Груши", place);
      return basket("Магазин") - basket("Рынок");
    },
    "4": () => {
      const last = new Date(Date.UTC(2027, 3, 24 + 13));
      if (last.getUTCMonth() !== 4) throw new Error("последний день не в мае");
      return last.getUTCDate();
    },
    "6.1": () => table(9, "6.1").cell("Свёкла", "2025 год"),
    "6.2": () => {
      const { columns, cell } = table(9, "6.2");
      return leader(columns, columns.map((year) => cell("Морковь", year) + cell("Капуста", year)));
    },
    "7": () => 7350 / 35 - 48 * 3,
    "8": () => (5 * 40 + 2 * 50) / 60,
    "9": () => 96 / 4 + 45 / 3,
    "11": () => only(range(0, 100), (years) => 38 + years === 3 * (8 + years)),
  },
  10: {
    "1": () => 91 - 54 + 29,
    "2": () => ((18 + 45) / 7) * 6,
    "3": () => 300 - 2 * price(10, "Морковь") - 2 * price(10, "Огурцы") - price(10, "Томаты"),
    "4": () => 300 - 140 - 85,
    "6.1": () => {
      const found = figureOf(10, "6.1", "bars").items.filter(({ value }) => value === bar(10, "6.1", "Апрель") + 6);
      if (found.length !== 1) throw new Error("подходит не один месяц");
      return found[0].name;
    },
    "6.2": () => 30 - bar(10, "6.2", "Июнь"),
    "7": () => 6003 - 4284 / 7,
    "8": () => only(positive, (n) => 45 * 40 + n * 25 === 3000),
    "9": () => 12 - (3 * 12) / 4,
    "11": () => only(range(1, 319), (pear) => 3 * (320 - pear) + pear === 620),
  },
};

/** Считает каждое равенство вида «93 − 47 = 46» в тексте. Записи с единицами времени пропускает. */
function wrongEqualities(text: string): string[] {
  const value = (expression: string) => {
    const js = expression.replaceAll("−", "-").replaceAll("·", "*").replaceAll(":", "/");
    return /^[\d\s+\-*/()]+$/.test(js) ? (Function(`return ${js}`)() as number) : NaN;
  };
  return [...text.matchAll(/(?:\d+(?: [−+·:] \d+)+)(?: = \d+(?: [−+·:] \d+)*)+/g)]
    .map(([equality]) => equality)
    .filter((equality) => new Set(equality.split(" = ").map(value)).size !== 1);
}

// На диаграмме каждое число должно читаться по линии сетки.
for (const { number, tasks } of variants) {
  for (const { label, figure } of tasks) {
    if (figure?.kind === "bars" && figure.items.some(({ value }) => value % figure.step !== 0)) problems.push(`Вариант ${number}, задание ${label}: столбик не доходит до линии`);
  }
}

const labels = ["1", "2", "3", "4", "5.1", "5.2", "6.1", "6.2", "7", "8", "9", "10", "11"];
const seen = new Map<string, string>();
let equalities = 0;

for (const { number, tasks } of variants) {
  const row: string[] = [];
  if (tasks.map((task) => task.label).join() !== labels.join()) problems.push(`Вариант ${number}: не те номера заданий`);
  if (sum(tasks.map(maxPoints)) !== 18) problems.push(`Вариант ${number}: в сумме не 18 баллов`);
  for (const task of tasks) {
    const where = `Вариант ${number}, задание ${task.label}`;
    const solve: Solver | undefined =
      { "5.1": () => perimeter(number), "5.2": () => area(number), "10": () => mirrored(number) }[task.label] ?? solvers[number]?.[task.label];
    try {
      const solved = String(solve!());
      if (!isCorrect(task, solved)) problems.push(`${where}: решено ${solved}, на сайте другой ответ`);
      row.push(solved);
    } catch (error) {
      problems.push(`${where}: ${(error as Error).message}`);
    }
    if (task.kind === "choice" && !task.options.includes(task.answer)) problems.push(`${where}: ответа нет среди вариантов`);
    equalities += ((task.explanation ?? "").match(/ = /g) ?? []).length;
    for (const equality of wrongEqualities(task.explanation ?? "")) problems.push(`${where}: неверно ${equality}`);
    for (const key of [task.id, ["5.1", "5.2"].includes(task.label) ? JSON.stringify(task.figure) + task.label : task.text]) {
      if (seen.has(key)) problems.push(`${where}: повтор, уже есть: ${seen.get(key)}`);
      seen.set(key, where);
    }
    if (task.kind === "number" && !task.fields.every(({ answer }) => task.explanation.includes(String(answer)))) problems.push(`${where}: в объяснении нет ответа`);
  }
  console.log(`Вариант ${number}: ${row.join(" | ")}`);
}

// Неполные и неверные ответы не засчитываются, разумная запись верного — засчитывается.
const expectations: [variant: number, label: string, answer: string, expected: boolean][] = [
  [1, "4", "12", false], [1, "4", "12;", false], [1, "4", ";5", false], [1, "4", "5;12", false], [1, "4", "12;05", true],
  [1, "1", "", false], [1, "1", " ", false], [1, "1", "47", false], [4, "7", "5 685", true],
  [1, "10", "Ракета ", true], [1, "10", "атекар", false],
  [2, "10", "...#/..##/.#.#/#.../.##./...#", false], [2, "10", "#.../##../#.#./...#/.##./....", false],
  [2, "10", "#.../##../#.#./...#/.##./#...", true], [5, "10", "#...##/..#.#./.##..#/#..#..", true],
  [3, "10", "е 274 кр", true], [3, "10", "E274KP", true], [3, "10", "РК472Е", false], [3, "10", "Z274KP", false],
];
for (const [variant, label, answer, expected] of expectations) {
  if (isCorrect(taskOf(variant, label), answer) !== expected) problems.push(`Ответ «${answer}» на ${variant}/${label} должен быть ${expected ? "верным" : "неверным"}`);
}

console.log(problems.length ? problems.join("\n") : `Всё сошлось: заданий ${seen.size / 2}, равенств в объяснениях ${equalities}`);
process.exitCode = problems.length ? 1 : 0;
