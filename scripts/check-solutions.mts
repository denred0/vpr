// Проверяет программу, которая проверяет решения учеников.
// Запуск: node scripts/check-solutions.mts
import { variants, type Task } from "../src/data/variants.ts";
import { checkSolution, pointsFor, type SolutionCheck } from "../src/lib/solution.ts";

const problems: string[] = [];
const taskOf = (variant: number, label: string) => variants.find(({ number }) => number === variant)!.tasks.find((task) => task.label === label)!;
const answerOf = (task: Task) => (task.kind === "number" ? String(task.fields[0].answer) : "");

// Наши собственные решения обязаны проходить проверку, а в задании 11 не иметь ошибок.
let samples = 0;
for (const { number, tasks } of variants) {
  for (const task of tasks.filter(({ needsSolution }) => needsSolution)) {
    samples++;
    const { status, message } = checkSolution(task, task.explanation, answerOf(task));
    if (status !== (task.label === "11" ? "unsure" : "full")) problems.push(`Образец ${number}/${task.label}: ${status}. ${message}`);
  }
}

type Case = [variant: number, label: string, answer: string, solution: string, status: SolutionCheck["status"], points: number];
// 5/3: скакалка 145, обруч 240, дали 500, сдача 115. 1/8: забор 6 м, щиты 80 и 40 см, широких 4, узких 7.
const cases: Case[] = [
  // Разная запись верного решения
  [5, "3", "115", "145+240=385\n500-385=115", "full", 2],
  [5, "3", "115", "1) 145 + 240 = 385 (руб.) — стоит покупка. 2) 500 – 385 = 115 (руб.) — сдача.", "full", 2],
  [5, "3", "115", "1)145+240=385 2)500-385=115", "full", 2],
  [5, "3", "115", "145+240=385 500-385=115", "full", 2],
  [5, "3", "115", "1. 145 руб. + 240 руб. = 385 руб.\n2. 500 руб. - 385 руб. = 115 руб.\nОтвет: 115 руб.", "full", 2],
  [5, "3", "115", "500-(145+240)=115", "full", 2],
  [5, "3", "115", "500 - 145 - 240 = 115", "full", 2],
  [5, "3", "115", "500-145=355-240=115", "full", 2],
  [5, "3", "115", "Сдача: 500 - 145 = 355, 355 - 240 = 115", "full", 2],
  [5, "3", "115", "115 = 500 - 385, 385 = 145 + 240", "unsure", 2],
  [1, "8", "7", "6 м = 600 см\n80*4=320\n600-320=280\n280:40=7", "full", 2],
  [1, "8", "7", "6м=60дм, 80см=8дм, 40см=4дм. 8·4=32 60−32=28 28:4=7", "full", 2],
  [1, "8", "7", "80 х 4 = 320 см, 600 - 320 = 280 см, 280 ÷ 40 = 7 щитов", "full", 2],
  [1, "8", "7", "80+80+80+80=320, 600-320=280, 280:40=7", "full", 2],
  [1, "8", "7", "80·4=320 см = 3 м 20 см. 600-320=280. 280:40=7", "full", 2],
  [4, "8", "10", "150 · 12 = 1 800 (м)\n3 000 − 1 800 = 1 200 (м)\n1 200 : 120 = 10 (мин)", "full", 2],
  [3, "9", "300", "70 км/ч · 3 ч = 210 км; 45 км/ч · 2 ч = 90 км; 210 км + 90 км = 300 км", "full", 2],
  // Одна ошибка в вычислениях
  [5, "3", "125", "145+240=375\n500-375=125", "slip", 1],
  [5, "3", "105", "145+240=385\n500-385=105", "slip", 1],
  [5, "3", "115", "145+240=375\n500-385=115", "slip", 1],
  // Несколько ошибок или неверный ход
  [5, "3", "135", "145+240=375\n500-375=135", "wrong", 0],
  [5, "3", "385", "145+240=385", "wrong", 0],
  [5, "3", "355", "500-145=355", "wrong", 0],
  [5, "3", "340", "500-145=340", "wrong", 0],
  // Не хватает действий: не хвалим, но и балл не снимаем
  [5, "3", "115", "500-385=115", "unsure", 2],
  [5, "3", "115", "145+240=385", "unsure", 2],
  [5, "3", "115", "115+0=115", "unsure", 2],
  [5, "3", "115", "посчитал в уме", "unsure", 2],
  [5, "3", "15", "145+240=385\n500-385=115", "unsure", 0],
  [5, "3", "115", "  ", "empty", 2],
  [5, "3", "100", "", "empty", 0],
  // Задание 11: проверяем только вычисления
  [1, "11", "2", "7·2=14, 38-14=24, 24:4=6, подходит", "unsure", 2],
  [1, "11", "2", "38 : 4 = 9 (ост. 2)\n38-14=24\n24:4=6", "unsure", 2],
  [1, "11", "2", "38 : 4 = 9 (ост. 3)", "slip", 1],
  [2, "11", "3", "Две дыни весят 2+4=6 кг, одна 6:2=3 кг", "unsure", 2],
  [2, "11", "4", "2+4=8, 8:2=4", "slip", 1],
];
for (const [variant, label, answer, solution, status, points] of cases) {
  const task = taskOf(variant, label);
  const found = checkSolution(task, solution, answer);
  const scored = pointsFor(task, answer, solution).points;
  if (found.status !== status || scored !== points) {
    problems.push(`${variant}/${label} «${solution.replaceAll("\n", " / ")}»: ${found.status}, баллов ${scored}; ждали ${status}, ${points}. ${found.message} ${JSON.stringify(found.mistakes)}`);
  }
}

console.log(problems.length ? problems.join("\n") : `Проверка решений работает: образцов ${samples}, случаев ${cases.length}`);
process.exitCode = problems.length ? 1 : 0;
