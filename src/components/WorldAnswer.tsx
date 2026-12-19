import Image from "next/image";
import { useState } from "react";
import type { AnimalsTask, BodyTask, CenturyTask, ChainTask, CompareTask, DigitsTask, FreeTask, MapTask, MatchTask, OrderTask, RegionTask, WorldTask } from "@/data/variants";
import { continents, islands, type Continent } from "@/data/world/map";
import { naturalZones, neighbours, russia, russiaArea, type NaturalZone } from "@/data/world/zones";
import { checkAnimals, checkBody, checkCompare, checkMap, checkMatch, checkOrder, matchLetters, readParts, readPoint, readSigns, writeParts, writePoint, type Point } from "@/lib/world";
import { FormField, QuizField } from "./EnglishAnswer";
import { photos } from "./photos";
import { noHelp } from "./RussianAnswer";
import styles from "./WorldAnswer.module.css";

type FieldProps<T> = { task: T; value: string; locked: boolean; onChange: (value: string) => void };

/** После проверки поля сами показывают, где верно, а где нет. */
export function WorldAnswer({ task, ...props }: FieldProps<WorldTask>) {
  switch (task.kind) {
    case "digits":
      return <DigitsField task={task} {...props} />;
    case "map":
      return <MapField task={task} {...props} />;
    case "animals":
      return <AnimalsField task={task} {...props} />;
    case "chain":
      return <ChainField task={task} {...props} />;
    case "body":
      return <BodyField task={task} {...props} />;
    case "compare":
      return <CompareField task={task} {...props} />;
    case "century":
      return <CenturyField task={task} {...props} />;
    case "region":
      return <RegionField task={task} {...props} />;
    case "match":
      return <MatchField task={task} {...props} />;
    case "order":
      return <OrderField task={task} {...props} />;
    case "quiz":
      return <QuizField task={task} {...props} />;
    case "form":
      return <FormField task={task} {...props} />;
  }
}

/** В клетке одна цифра от 1 до most: новая заменяет прежнюю. */
const oneDigit = (text: string, most: number) => [...text].filter((digit) => Number(digit) >= 1 && Number(digit) <= most).at(-1) ?? "";

/** Цифры под буквами. Если выбирают из списка, рядом с буквой стоит слово. */
function MatchField({ task, value, locked, onChange }: FieldProps<MatchTask>) {
  const digits = readParts(value, task.rows.length);
  const right = checkMatch(task, value);
  const most = task.options?.length ?? (task.figure?.kind === "library" ? task.figure.books.length : 9);
  return (
    <div className={styles.match} role="group" aria-label={task.options ? "Номера значений под буквами" : "Номера книг под буквами разделов"}>
      {task.rows.map((row, index) => (
        <label key={row}>
          <span>
            <b>{matchLetters[index]}</b>
            {task.options && `) ${row}`}
          </span>
          <input inputMode="numeric" autoComplete="off" aria-label={`${matchLetters[index]}, ${row}`} value={digits[index]} readOnly={locked} data-right={locked ? right[index] : undefined} onChange={(event) => onChange(writeParts(digits, index, oneDigit(event.target.value, most)))} />
        </label>
      ))}
    </div>
  );
}

/** Номера событий в окошках. У первого события 1 уже стоит, его не меняют. */
function OrderField({ task, value, locked, onChange }: FieldProps<OrderTask>) {
  const count = task.sentences.length;
  const digits = readParts(value, count);
  const right = checkOrder(task, value);

  function set(index: number, digit: string) {
    const next = digits.map((part, position) => (position === index ? digit : position === task.first ? "1" : part));
    // Одна готовая единица ещё не ответ.
    onChange(next.some((part, position) => position !== task.first && part) ? next.join(";") : "");
  }

  return (
    <ol className={styles.order}>
      {task.sentences.map((sentence, index) => (
        <li key={sentence}>
          {index === task.first ? (
            <span className={styles.box} data-given="">1</span>
          ) : (
            <input className={styles.box} inputMode="numeric" autoComplete="off" aria-label={`Номер события: ${sentence}`} value={digits[index]} readOnly={locked} data-right={locked ? right[index] : undefined} onChange={(event) => set(index, oneDigit(event.target.value, count).replace("1", ""))} />
          )}
          <span>{sentence}</span>
          {locked && index !== task.first && !right[index] && <small>Верно: {task.answer[index]}</small>}
        </li>
      ))}
    </ol>
  );
}

function DigitsField({ task, value, locked, onChange }: FieldProps<DigitsTask>) {
  const several = task.answer.length > 1;
  // Номера идут через пробел, и после каждой цифры пробел ставится сразу. Хранятся только цифры.
  const shown = several ? [...value].map((digit) => `${digit} `).join("") : value;

  function change(text: string) {
    let digits = [...new Set(text)].filter((digit) => Number(digit) >= 1 && Number(digit) <= task.options.length).join("");
    // Стёрли пробел за цифрой — стираем и саму цифру, иначе Backspace будто не работает.
    if (several && text.length < shown.length && digits === value) digits = digits.slice(0, -1);
    // Когда верный номер один, новая цифра заменяет прежнюю.
    onChange(several ? digits : digits.slice(-1));
  }
  return (
    <label className={styles.digits}>
      Ответ
      <input inputMode="numeric" autoComplete="off" value={locked ? shown.trim() : shown} readOnly={locked} onChange={(event) => change(event.target.value)} />
    </label>
  );
}

type Area = { x: number; y: number; width: number; height: number };

const viewBoxOf = ({ x, y, width, height }: Area) => `${x} ${y} ${width} ${height}`;
const within = (value: number, from: number, size: number) => Math.min(from + size, Math.max(from, value));
const steps: Record<string, Point> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] };

type PlaceAreaProps = { area: Area; point?: Point; locked: boolean; label: string; onPlace: (point: Point, moved?: boolean) => void; children: React.ReactNode };

/** Рисунок, на который ставят метку: нажатием или стрелками с клавиатуры. */
function PlaceArea({ area, point, locked, label, onPlace, children }: PlaceAreaProps) {
  const fit = ([x, y]: Point): Point => [within(x, area.x, area.width), within(y, area.y, area.height)];

  function press(event: React.MouseEvent<SVGSVGElement>) {
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(event.currentTarget.getScreenCTM()!.inverse());
    onPlace(fit([x, y]));
  }

  function move(event: React.KeyboardEvent) {
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const [x, y] = point ?? [area.x + area.width / 2, area.y + area.height / 2];
    onPlace(fit([x + step[0], y + step[1]]), true);
  }

  if (locked) return <svg className={styles.area} viewBox={viewBoxOf(area)} role="img" aria-label={label}>{children}</svg>;
  return (
    <svg className={styles.area} viewBox={viewBoxOf(area)} role="application" aria-label={`${label}. Метку можно двигать стрелками`} tabIndex={0} onClick={press} onKeyDown={move}>
      {children}
    </svg>
  );
}

const world: Area = { x: 0, y: 0, width: 1000, height: 520 };

function MapField({ task, value, locked, onChange }: FieldProps<MapTask>) {
  const parts = readParts(value, 2);
  const point = readPoint(parts[1]);
  const { named, placed } = checkMap(task, value);
  const what = task.zone ? "природную зону" : "материк";
  return (
    <div className={styles.stack}>
      <label className={styles.field}>
        {task.zone ? "Название природной зоны" : "Название материка"}
        <input {...noHelp} autoCapitalize="sentences" className={styles.line} maxLength={40} value={parts[0]} readOnly={locked} data-right={locked ? named : undefined} onChange={(event) => onChange(writeParts(parts, 0, event.target.value))} />
      </label>
      <div className={styles.field}>
        {!locked && <p>{point ? "Чтобы переставить букву А, нажми на другое место." : `Нажми на ${what}, чтобы поставить там букву А.`}</p>}
        <div className={styles.map}>
          <PlaceArea area={task.zone ? russiaArea : world} point={point} locked={locked} label={task.zone ? "Карта природных зон России" : "Контурная карта мира"} onPlace={(next) => onChange(writeParts(parts, 1, writePoint(next)))}>
            {task.zone ? (
              <>
                <rect className={styles.sea} {...russiaArea} />
                <path className={styles.abroad} d={neighbours} />
                {(Object.keys(naturalZones) as NaturalZone[]).map((name) => (
                  <path key={name} className={styles.zone} data-zone={name} d={naturalZones[name]} />
                ))}
                <path className={styles.border} d={russia} />
                {/* Обводка поверх соседних зон, иначе они её закроют */}
                {locked && <path className={styles.zoneRight} d={naturalZones[task.zone]} />}
                <text className={styles.ocean} x="470" y="36">Северный Ледовитый океан</text>
              </>
            ) : (
              <>
                <path className={styles.land} d={islands} />
                {(Object.keys(continents) as Continent[]).map((name) => (
                  <path key={name} className={styles.land} data-right={(locked && name === task.continent) || undefined} d={continents[name]} />
                ))}
              </>
            )}
            {point && <text className={styles.letter} x={point[0]} y={point[1]} data-right={locked ? placed : undefined}>А</text>}
          </PlaceArea>
        </div>
      </div>
    </div>
  );
}

const letters = ["А", "Б", "В", "Г"];

function AnimalsField({ task, value, locked, onChange }: FieldProps<AnimalsTask>) {
  const names = readParts(value, task.items.length);
  const marks = checkAnimals(task, value);
  return (
    <ul className={styles.animals}>
      {task.items.map(({ photo, name }, index) => (
        <li key={photo}>
          <p>{letters[index]})</p>
          <Image src={photos[photo]} alt={`Фотография ${letters[index]}`} sizes="(max-width: 760px) 50vw, 280px" />
          {(!locked || names[index].trim()) && (
            <input {...noHelp} className={styles.line} aria-label={`Подпись под фотографией ${letters[index]}`} maxLength={30} value={names[index]} readOnly={locked} data-right={locked ? marks[index] === "right" : undefined} onChange={(event) => onChange(writeParts(names, index, event.target.value))} />
          )}
          {locked && marks[index] === "missing" && <p className={styles.note} data-right="">Это {name}</p>}
          {locked && marks[index] === "extra" && <p className={styles.note}>Здесь не живёт</p>}
        </li>
      ))}
    </ul>
  );
}

function ChainField({ value, locked, onChange }: FieldProps<ChainTask>) {
  const links = readParts(value, 3);
  return (
    <div className={styles.chain} role="group" aria-label="Цепь питания">
      {links.map((link, index) => (
        <div key={index}>
          {index > 0 && <svg viewBox="0 0 32 24" aria-hidden="true"><path d="M2 12h26M20 4l8 8-8 8" /></svg>}
          <input {...noHelp} className={styles.line} aria-label={`Звено ${index + 1}`} maxLength={30} value={link} readOnly={locked} onChange={(event) => onChange(writeParts(links, index, event.target.value))} />
        </div>
      ))}
    </div>
  );
}

/** Две фигуры на одном рисунке: спереди видны органы, сзади скелет. middle — середина тела. */
const figures = [
  { name: "Человек спереди", middle: 347, area: { x: 147, y: 40, width: 400, height: 800 } },
  { name: "Человек сзади", middle: 805, area: { x: 605, y: 40, width: 400, height: 800 } },
];

function BodyField({ task, value, locked, onChange }: FieldProps<BodyTask>) {
  const { parts, example } = task;
  const places = readParts(value, parts.length);
  const points = places.map(readPoint);
  const [active, setActive] = useState(Math.max(0, points.indexOf(undefined)));
  const right = checkBody(task, value);

  function place(point: Point, moved?: boolean) {
    const next = writeParts(places, active, writePoint(point));
    onChange(next);
    const empty = readParts(next, parts.length).indexOf("");
    // Пока метку двигают стрелками, слово не меняем.
    if (!moved && empty >= 0) setActive(empty);
  }

  return (
    <div className={styles.stack}>
      {!locked && (
        <div className={styles.field}>
          <p>Выбери слово и нажми нужное место на рисунке.</p>
          <div className={styles.words}>
            {parts.map(({ name }, index) => (
              <button key={name} type="button" aria-pressed={index === active} data-placed={points[index] ? "" : undefined} onClick={() => setActive(index)}>{name}</button>
            ))}
          </div>
        </div>
      )}
      <div className={styles.bodies}>
        {figures.map(({ name, middle, area }) => {
          const isHere = (point?: Point): point is Point => point !== undefined && point[0] >= area.x && point[0] <= area.x + area.width;
          const current = points[active];
          return (
            <PlaceArea key={name} area={area} point={isHere(current) ? current : undefined} locked={locked} label={locked ? name : `${name}. Выбрано слово «${parts[active].name}»`} onPlace={place}>
              {/* Вложенный рисунок отрезает соседнюю фигуру. */}
              <svg {...area} viewBox={viewBoxOf(area)}>
                <image href={photos.body.src} width="1152" height="864" />
              </svg>
              {isHere(example.at) && <Label name={example.name} point={example.at} middle={middle} area={area} look="example" />}
              {parts.map((part, index) => {
                const point = points[index];
                const [x, y] = part.zones[0];
                return (
                  <g key={part.name}>
                    {isHere(point) && <Label name={part.name} point={point} middle={middle} area={area} look={!locked ? "placed" : right[index] ? "right" : "wrong"} />}
                    {locked && !right[index] && isHere([x, y]) && <Label name={part.name} point={[x, y]} middle={middle} area={area} look="right" />}
                  </g>
                );
              })}
            </PlaceArea>
          );
        })}
      </div>
    </div>
  );
}

type LabelProps = { name: string; point: Point; middle: number; area: Area; look: "example" | "placed" | "right" | "wrong" };

/**
 * Подпись стоит у края рисунка над нужным местом, стрелка идёт от неё.
 * От края, а не от тела: на телефоне буквы крупнее, и длинное слово иначе обрезалось бы.
 */
function Label({ name, point: [x, y], middle, area, look }: LabelProps) {
  const side = x < middle ? -1 : 1;
  const edge = side < 0 ? area.x + 8 : area.x + area.width - 8;
  const [textX, textY] = [edge, Math.max(76, y - 46)];
  const [fromX, fromY] = [edge - side * 36, textY + 12];
  const length = Math.hypot(x - fromX, y - fromY);
  const angle = (Math.atan2(y - fromY, x - fromX) * 180) / Math.PI;
  return (
    <g className={styles.label} data-look={look}>
      <path d={`M0 0H${length}m-13-8 13 8-13 8`} transform={`translate(${fromX} ${fromY}) rotate(${angle})`} />
      {/* Белая подложка отдельно: иначе её обводка ложится и на черту зачёркивания и стирает буквы над ней. */}
      {["halo", "ink"].map((layer) => (
        <text key={layer} className={styles[layer]} x={textX} y={textY} textAnchor={side < 0 ? "start" : "end"} aria-hidden={layer === "halo" || undefined}>
          {name}
        </text>
      ))}
    </g>
  );
}

function CompareField({ task, value, locked, onChange }: FieldProps<CompareTask>) {
  const words = readParts(value, task.rows.length);
  const right = checkCompare(task, value);
  return (
    <div className={styles.compare}>
      {task.rows.map((row, index) => (
        <fieldset key={row.name} disabled={locked}>
          <legend>{row.name}</legend>
          <div>
            {row.words.map((word, position) => {
              const letter = position === 0 ? "s" : "d";
              const chosen = words[index] === letter;
              const needed = row.same === (position === 0);
              return (
                <label key={word} data-mark={!locked ? undefined : needed ? (right[index] ? "right" : "needed") : chosen ? "wrong" : undefined}>
                  <input type="radio" name={`${task.id}/${index}`} checked={chosen} onChange={() => onChange(writeParts(words, index, letter))} />
                  <span>{word}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

function CenturyField({ task, value, locked, onChange }: FieldProps<CenturyTask>) {
  return (
    <fieldset className={styles.century} disabled={locked}>
      <legend>Век</legend>
      <div>
        {task.centuries.map((century) => (
          <label key={century} data-mark={!locked ? undefined : century === task.answer ? "right" : century === value ? "wrong" : undefined}>
            <input type="radio" name={task.id} checked={century === value} onChange={() => onChange(century)} />
            <span>{century}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function RegionField({ value, locked, onChange }: FieldProps<RegionTask>) {
  return (
    <label className={styles.field}>
      Мой регион
      <input {...noHelp} autoCapitalize="sentences" className={styles.line} maxLength={80} value={value} readOnly={locked} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

/** Знак и его правило. В задании 6.2 знаков два, и это таблица. */
export function SignsField({ task: { id, figure, free }, value, locked, onChange }: FieldProps<FreeTask>) {
  if (free.kind !== "signs" || figure?.kind !== "signs") return null;
  const rows = readSigns(value, free.signs.length);
  const parts = readParts(value, free.signs.length * 2);
  return (
    <div className={styles.signs}>
      {rows.map(({ letter }, row) => (
        <div key={row}>
          <fieldset disabled={locked}>
            <legend>Знак</legend>
            <div>
              {figure.signs.map((sign) => (
                <label key={sign.letter}>
                  <input type="radio" name={`${id}/${row}`} checked={letter === sign.letter} onChange={() => onChange(writeParts(parts, row * 2, sign.letter))} />
                  <span>{sign.letter}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className={styles.field}>
            Правило
            <input {...noHelp} autoCapitalize="sentences" className={styles.line} maxLength={200} value={parts[row * 2 + 1]} readOnly={locked} onChange={(event) => onChange(writeParts(parts, row * 2 + 1, event.target.value))} />
          </label>
        </div>
      ))}
    </div>
  );
}
