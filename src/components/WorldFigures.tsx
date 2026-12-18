import Image from "next/image";
import type { Figure, Sky, Wind } from "@/data/variants";
import { photos } from "./photos";
import { SignDrawing } from "./signs";
import styles from "./WorldFigures.module.css";

type FigureOf<K extends Figure["kind"]> = Extract<Figure, { kind: K }>;

const dayParts = ["Ночь", "Утро", "День", "Вечер"];
// Мягкие переносы: на телефоне первый столбец узкий.
const rowNames = ["Облач\u00adность и\u00a0атмо\u00adсфер\u00adные осадки", "Темпе\u00adратура воздуха, °C", "Направ\u00adление ветра", "Скорость ветра, м/с"];
const skyNames: Record<Sky, string> = { clear: "ясно", partly: "переменная облачность", cloudy: "облачно", rain: "дождь" };
const winds: Wind[] = ["С", "СВ", "В", "ЮВ", "Ю", "ЮЗ", "З", "СЗ"];

/** На компьютере одна таблица на трое суток, как в работе. На телефоне каждый день отдельно, иначе цифры слишком мелкие. */
export function WeatherFigure({ figure: { days } }: { figure: FigureOf<"weather"> }) {
  return (
    <div className={styles.weather} lang="ru">
      <WeatherTable days={days} />
      {days.map((day) => <WeatherTable key={day.name} days={[day]} />)}
    </div>
  );
}

function WeatherTable({ days }: { days: FigureOf<"weather">["days"] }) {
  const parts = days.flatMap((day) => day.parts.map((part, index) => ({ key: `${day.name}/${index}`, night: index === 0, part })));
  const cells: ((item: (typeof parts)[number]) => React.ReactNode)[] = [
    ({ part: [sky], night }) => <SkyIcon sky={sky} night={night} />,
    ({ part: [, temperature] }) => (temperature > 0 ? `+${temperature}` : String(temperature).replace("-", "−")),
    ({ part: [, , wind] }) => <WindArrow wind={wind} />,
    ({ part: [, , , speed] }) => speed,
  ];
  return (
    <table>
      <thead>
        <tr>
          <td />
          {days.map(({ name }) => <th key={name} scope="colgroup" colSpan={dayParts.length}>{name}</th>)}
        </tr>
        <tr>
          <td />
          {parts.map(({ key }, index) => <th key={key} scope="col">{dayParts[index % dayParts.length]}</th>)}
        </tr>
      </thead>
      <tbody>
        {rowNames.map((name, row) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {parts.map((item) => <td key={item.key}>{cells[row](item)}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const cloud = "M11 29a7 7 0 0 1-.6-14A10 10 0 0 1 29.6 13 8 8 0 0 1 30 29z";

function SkyIcon({ sky, night }: { sky: Sky; night: boolean }) {
  const light = night ? (
    <path d="M24 5a13 13 0 1 0 11 19A11 11 0 0 1 24 5z" />
  ) : (
    <>
      <circle cx="20" cy="20" r="8" />
      <path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.5 3.5M28.5 28.5 32 32M32 8l-3.5 3.5M11.5 28.5 8 32" />
    </>
  );
  return (
    <svg className={styles.sky} viewBox="0 0 40 40" role="img" aria-label={skyNames[sky]}>
      {sky === "clear" && <g className={styles.light}>{light}</g>}
      {sky === "partly" && (
        <>
          <g className={styles.light} transform="translate(12 0) scale(.7)">{light}</g>
          <path className={styles.cloud} d={cloud} transform="translate(-2 8)" data-light="" />
        </>
      )}
      {sky === "cloudy" && <path className={styles.cloud} d={cloud} />}
      {sky === "rain" && (
        <>
          <path className={styles.cloud} d={cloud} transform="translate(0 -4)" />
          <path className={styles.drops} d="m13 29-2 7M21 29l-2 7M29 29l-2 7" />
        </>
      )}
    </svg>
  );
}

/** Буквы говорят, откуда дует ветер, а стрелка показывает, куда. */
function WindArrow({ wind }: { wind: Wind }) {
  return (
    <span className={styles.wind}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21V4M6 10l6-6 6 6" transform={`rotate(${winds.indexOf(wind) * 45 + 180} 12 12)`} />
      </svg>
      {wind}
    </span>
  );
}

export function SignsFigure({ figure: { signs } }: { figure: FigureOf<"signs"> }) {
  return (
    <ul className={styles.signs}>
      {signs.map(({ letter, sign, about }) => (
        <li key={letter}>
          <svg viewBox="0 0 120 120" role="img" aria-label={about}>
            <SignDrawing sign={sign} />
          </svg>
          <b>{letter}</b>
        </li>
      ))}
    </ul>
  );
}

export function PhotoFigure({ figure: { photo, about } }: { figure: FigureOf<"photo"> }) {
  return <Image className={styles.photo} src={photos[photo]} alt={about} sizes="(max-width: 640px) 100vw, 600px" />;
}

export function PhotosFigure({ figure }: { figure: FigureOf<"photos"> }) {
  return (
    <ol className={styles.photos}>
      {figure.photos.map(({ photo, about }, index) => (
        <li key={photo}>
          <b>{index + 1}</b>
          <Image src={photos[photo]} alt={about} sizes="(max-width: 640px) 100vw, 300px" />
        </li>
      ))}
    </ol>
  );
}
