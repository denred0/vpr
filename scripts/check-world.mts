// Проверяет варианты по окружающему миру: структуру, рисунки и подсчёт баллов.
// Запуск: node scripts/check-world.mts
import { isAnswered, isComplete, isCorrect, maxPoints, variants, type Task, type WorldTask } from "../src/data/variants.ts";
import { continents, type Continent } from "../src/data/world/map.ts";
import { regions } from "../src/data/world/regions.ts";
import { naturalZones, zoneMiddles, type NaturalZone } from "../src/data/world/zones.ts";
import { bodyParts } from "../src/data/world/body.ts";
import { checkBody, findRegion, gradeWorld, isInNaturalZone, isOnContinent, rightWorldAnswer } from "../src/lib/world.ts";

const problems: string[] = [];
const labels = ["1", "2.1", "2.2", "2.3", "3", "4", "5", "6.1", "6.2", "7.1", "7.2", "8.1", "8.2", "9.1", "9.2", "10.1", "10.2"];
const kinds = ["digits", "map", "animals", "digits", "chain", "body", "digits", "free", "free", "compare", "free", "digits", "free", "digits", "century", "region", "free"];
const points = [2, 1, 2, 2, 1, 2, 2, 1, 2, 2, 1, 1, 3, 1, 1, 1, 3];
const world = variants.filter((variant) => variant.subject === "okruzhayushchiy-mir");
const seen = new Map<string, string>();

for (const { number, tasks, minutes } of world) {
  const say = (label: string, problem: string) => problems.push(`Вариант ${number}, задание ${label}: ${problem}`);
  if (tasks.map((task) => task.label).join() !== labels.join()) say("все", "не те номера");
  if (tasks.map((task) => task.kind).join() !== kinds.join()) say("все", "не те виды заданий");
  if (tasks.map(maxPoints).join() !== points.join() || tasks.some((task) => task.points === undefined)) say("все", "не те баллы");
  if (minutes !== 45) say("все", "не то время");

  for (const task of tasks) {
    if (seen.has(task.id)) say(task.label, `повтор: ${seen.get(task.id)}`);
    seen.set(task.id, `${number}/${task.label}`);
    if (task.kind !== "free") {
      const right = rightWorldAnswer(task as WorldTask);
      if (!isAnswered(task, right) || !isComplete(task, right) || !isCorrect(task, right)) say(task.label, "верный ответ не засчитан");
    }
    switch (task.kind) {
      case "digits": {
        const many = task.points === 2;
        // В 8.1 либо пять отраслей к одной фотографии, либо три фотографии.
        const count = task.label === "8.1" && task.figure?.kind === "photos" ? 3 : { 1: 4, 2.3: 4, 5: 5, 8.1: 5, 9.1: 4 }[task.label];
        if (task.options.length !== count) say(task.label, `утверждений ${task.options.length}, а нужно ${count}`);
        if (many ? task.answer.length < 2 || task.answer.length >= task.options.length : task.answer.length !== 1) say(task.label, "не столько верных номеров");
        if ([...task.answer].some((digit) => !task.options[Number(digit) - 1]) || [...task.answer].sort().join("") !== task.answer) say(task.label, "ответ не по списку");
        break;
      }
      case "animals":
        if (task.items.length !== 4 || task.items.filter(({ fits }) => fits).length !== 2) say(task.label, "нужно 4 фотографии, подходят 2");
        if (task.items.some(({ name }) => !task.text.includes(name))) say(task.label, "в условии названы не все животные");
        break;
      case "chain":
        if (task.items.length !== 6 || task.chains.some((chain) => !/^[1-6]{3}$/.test(chain)) || new Set(task.chains.join("")).size !== 6) say(task.label, "из названий должны складываться две цепи");
        break;
      case "body":
        if (task.parts.length !== 3 || task.parts.some(({ name }) => !task.text.includes(name))) say(task.label, "слова не те, что в условии");
        break;
      case "compare":
        if (task.rows.length !== 5 || task.rows.filter(({ same }) => !same).length !== 1) say(task.label, "отличаться должно одно условие из пяти");
        break;
      case "century":
        if (task.centuries.length !== 5 || !task.centuries.includes(task.answer)) say(task.label, "на ленте нет нужного века");
        break;
      case "free":
        if (task.free.kind === "signs") {
          const { figure, free } = task;
          if (figure?.kind !== "signs" || free.signs.some(({ letter }) => !figure.signs.some((sign) => sign.letter === letter))) say(task.label, "знака нет на рисунке");
        }
    }
  }
  const signs = tasks.flatMap((task) => (task.kind === "free" && task.free.kind === "signs" ? task.free.signs.map(({ letter }) => letter) : []));
  if (signs.sort().join("") !== "АБВ") say("6", "вместе вопросы должны касаться всех трёх знаков");
  const weather = tasks[0].figure;
  if (weather?.kind !== "weather" || weather.days.length !== 3 || weather.days.some(({ parts }) => parts.length !== 4)) say("1", "в таблице не трое суток");
}

// Подсчёт баллов на первом варианте
const find = (label: string) => world[0].tasks.find((task: Task) => task.label === label) as WorldTask;
const cases: [label: string, answer: string, points: number][] = [
  ["1", "14", 2], ["1", "41", 2], ["1", "1", 1], ["1", "124", 1], ["1", "12", 1], ["1", "23", 0], ["1", "1234", 0], ["1", "", 0],
  ["8.1", "5", 1], ["8.1", "4", 0],
  ["2.1", "австралия;860,340", 1], ["2.1", "материк Автралия;860,340", 1], ["2.1", "Австрия;860,340", 0], ["2.1", "Австралия;545,250", 0], ["2.1", "Австралия;", 0], ["2.1", ";860,340", 0],
  ["2.2", ";коала;;кенгуру", 2], ["2.2", ";каала;;Кенгуру", 2], ["2.2", ";коала;;", 1], ["2.2", "жираф;коала;;кенгуру", 1], ["2.2", "жираф;;белый медведь;", 0], ["2.2", ";кенгуру;;коала", 0],
  ["3", "водоросли;карась;щука", 1], ["3", "4;5;1", 1], ["3", "капустные листя;слизень;еж", 1], ["3", "щука;карась;водоросли", 0], ["3", "4;5;", 0], ["3", "2;5;1", 0],
  ["4", "311,250;238,330;302,697", 2], ["4", "390,250;702,332;855,697", 2], ["4", "311,250;238,330;", 1], ["4", "311,250;;", 0], ["4", "347,265;238,330;302,697", 1], ["4", "311,250;238,330;302,540", 1],
  ["7.1", "s;s;s;d;s", 2], ["7.1", "s;s;s;s;s", 1], ["7.1", "s;d;s;s;s", 0], ["7.1", "s;s;s;d;", 1],
  ["9.2", "XIX", 1], ["9.2", "XVIII", 0],
];
for (const [label, answer, expected] of cases) {
  const { points: got } = gradeWorld(find(label), answer);
  if (got !== expected) problems.push(`Задание ${label}, ответ «${answer}»: ${got}, а должно быть ${expected}`);
}

// Буква на карте: каждый материк принимает свою точку и не принимает чужую
const spots: Record<Continent, [number, number]> = { africa: [545, 250], antarctica: [600, 500], australia: [860, 340], eurasia: [700, 110], northAmerica: [250, 130], southAmerica: [350, 290] };
for (const spot of Object.keys(spots) as Continent[]) {
  for (const name of Object.keys(continents) as Continent[]) if (isOnContinent(spots[spot], name) !== (spot === name)) problems.push(`Карта: точка ${spot}, материк ${name}`);
}

// Природные зоны: точка-пример лежит только в своей зоне. Горы и субтропики — узкие полоски, их в заданиях не спрашивают.
for (const spot of (Object.keys(zoneMiddles) as NaturalZone[]).filter((zone) => zone !== "mountains" && zone !== "subtropics")) {
  for (const name of Object.keys(naturalZones) as NaturalZone[]) if (isInNaturalZone(zoneMiddles[spot], name) !== (spot === name)) problems.push(`Зоны: точка ${spot}, зона ${name}`);
}
const zoneTask = (number: number) => world[number - 1].tasks[1] as WorldTask;
const at = (zone: NaturalZone) => zoneMiddles[zone].join(",");
const zoneCases: [variant: number, answer: string, points: number][] = [
  [3, `тундра;${at("tundra")}`, 1], [3, `Зона тундры;${at("tundra")}`, 1], [3, `тундра;${at("taiga")}`, 0], [3, `тайга;${at("tundra")}`, 0],
  [5, `тайга;${at("taiga")}`, 1], [5, `Тайга;${at("mixedForest")}`, 0], [8, `степь;${at("steppe")}`, 1], [8, `степи;${at("steppe")}`, 1], [8, `степь;${at("desert")}`, 0],
  [10, `зона арктических пустынь;${at("arcticDesert")}`, 1], [10, `Арктика;${at("arcticDesert")}`, 1], [10, `ледяная зона;${at("arcticDesert")}`, 1], [10, `арктическая пустыня;${at("tundra")}`, 0],
];
for (const [number, answer, expected] of zoneCases) {
  const { points: got } = gradeWorld(zoneTask(number), answer);
  if (got !== expected) problems.push(`Вариант ${number}, задание 2.1, ответ «${answer}»: ${got}, а должно быть ${expected}`);
}

const places: [given: string, region: string | undefined][] = [
  ...regions.map((region): [string, string] => [region, region]),
  ["нижегородская область", "Нижегородская область"], ["Нижнегородская область", "Нижегородская область"], ["г. Москва", "Москва"], ["город федерального значения Санкт-Петербург", "Санкт-Петербург"],
  ["Республика Северная Осетия", "Республика Северная Осетия — Алания"], ["Ханты-Мансийский автономный округ", "Ханты-Мансийский автономный округ — Югра"], ["Республика Саха", "Республика Саха (Якутия)"],
  ["Татарстан республика", "Республика Татарстан"], ["Республика Чувашия", "Чувашская Республика"], ["Кемеровская область", "Кемеровская область — Кузбасс"],
  ["Нижний Новгород", undefined], ["Россия", undefined], ["область", undefined], ["Нижегородская", undefined], ["", undefined],
];
for (const [given, region] of places) if (findRegion(given) !== region) problems.push(`Регион «${given}»: ${findRegion(given)}, а должно быть ${region}`);

// Лодыжку показывают на любой ноге и часто тычут в косточку сбоку, а не в середину.
const ankle = { kind: "body", parts: bodyParts("лодыжка") } as Parameters<typeof checkBody>[0];
const ankles: [point: string, right: boolean][] = [["303,778", true], ["285,782", true], ["377,770", true], ["408,782", true], ["748,780", true], ["866,778", true], ["303,700", false], ["303,820", false]];
for (const [point, right] of ankles) if (checkBody(ankle, point)[0] !== right) problems.push(`Лодыжка в точке ${point}: ${right ? "не засчитана" : "засчитана"}`);

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Окружающий мир: вариантов ${world.length}, ответов ${cases.length + zoneCases.length}, регионов ${places.length}`);
