import { Icon } from "./icons";

const white = "#fff";
const mustard = "var(--mustard)";
const sky = "#8fb8e3";
const leaf = "#8cc47f";

/** Рисунок для каждой темы. Ключ совпадает с `topic` в заданиях. */
const drawings: Record<string, React.ReactNode> = {
  "Сложение и вычитание": (
    <>
      <rect x="3.5" y="3.5" width="25" height="25" rx="4" fill={mustard} />
      <path d="M28.5 3.5 3.5 28.5M11 7.5v7M7.5 11h7M18 21.5h6.5" />
    </>
  ),
  "Порядок действий": (
    <>
      <path d="M10 4C3 11 3 21 10 28h12c7-7 7-17 0-24z" fill={sky} stroke="none" />
      <path d="M10 4C3 11 3 21 10 28M22 4c7 7 7 17 0 24M12 12l8 8M20 12l-8 8" />
    </>
  ),
  "Покупки и цены": (
    <>
      <path d="M5.5 11h21l1.5 17H4z" fill={leaf} />
      <path d="M11 15V8.5a5 5 0 0 1 10 0V15" />
    </>
  ),
  "Время": (
    <>
      <circle cx="16" cy="16" r="12.5" fill={white} />
      <path d="M16 16V3.5A12.5 12.5 0 0 1 28.5 16z" fill={mustard} />
      <path d="M16 8.5V16h6" />
    </>
  ),
  "Единицы измерения": (
    <>
      <path d="M9 12h14l4.5 16h-23z" fill={sky} />
      <circle cx="16" cy="7.5" r="4.5" fill={white} />
      <path d="M12 20.5h8" />
    </>
  ),
  "Периметр": (
    <>
      <path d="M5 5h13v9h9v13H5z" fill={white} stroke="var(--brick)" strokeWidth="3" />
      {[[5, 5], [18, 5], [18, 14], [27, 14], [27, 27], [5, 27]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.75" fill={white} strokeWidth="2" />
      ))}
    </>
  ),
  "Площадь": (
    <>
      <path d="M4 4h16v8h8v16H4z" fill={sky} />
      <path d="M4 12h16M4 20h24M12 4v24M20 12v16" strokeWidth="1.75" />
    </>
  ),
  "Таблицы": (
    <>
      <rect x="3.5" y="5" width="25" height="22" rx="2" fill={white} />
      <path d="M3.5 12V7a2 2 0 0 1 2-2h21a2 2 0 0 1 2 2v5z" fill={leaf} />
      <path d="M3.5 19.5h25M12.5 12v15M20.5 12v15" strokeWidth="1.75" />
    </>
  ),
  "Многозначные числа": (
    <>
      <path d="M2.5 9h9v14h-9z" fill={mustard} />
      <path d="M11.5 9h9v14h-9z" fill={white} />
      <path d="M20.5 9h9v14h-9z" fill={sky} />
      <path d="m6 13.5 1.5-1v7M14 13.2c1.2-1.4 4-.9 3.7 1-.2 1.5-2.5 2.8-3.7 5h4M23.2 12.8h3.6l-2 2.6c2.8.2 2.6 4.1-.2 4.1-.8 0-1.4-.3-1.8-.8" strokeWidth="1.6" />
    </>
  ),
  "Текстовые задачи": (
    <>
      <path d="M6 3.5h14l6 6v19H6z" fill={white} />
      <path d="M20 3.5v6h6" fill={mustard} />
      <path d="M10.5 14.5h11M10.5 19h11M10.5 23.5h6" strokeWidth="2" />
    </>
  ),
  "Движение": (
    <>
      <path d="M3 22.5V16l3.5-1.5L10 8h10l4.5 6.5L29 16v6.5z" fill="#e08a75" />
      <path d="M6.5 14.5h18M15.5 8v6.5" strokeWidth="2" />
      <circle cx="9.5" cy="23" r="3.25" fill={white} />
      <circle cx="22.5" cy="23" r="3.25" fill={white} />
    </>
  ),
  "Скорость работы": (
    <>
      <path d="M3.5 22a12.5 12.5 0 0 1 25 0z" fill={mustard} />
      <path d="m16 22 5.5-7M16 9.5V12M6 26.5h20" />
    </>
  ),
  "Отражения и повороты": (
    <>
      <path d="M12 6v20H2.5z" fill={mustard} />
      <path d="M20 6v20h9.5z" fill={white} />
      <path d="M16 3v3M16 11v3M16 18.5v3M16 26v3" strokeWidth="2" />
    </>
  ),
  "Логика": (
    <path
      d="M4 11h6.5c-1.8-3.3.2-6.5 3.5-6.5s5.3 3.2 3.5 6.5H24v6c3.3-1.6 5.5.4 5.5 3s-2.2 4.6-5.5 3v5.5H4V23c3 1.3 4.8-.7 4.8-3S7 15.7 4 17z"
      fill={leaf}
    />
  ),
  "Диктант": (
    <>
      <path d="M16 3.5a5 5 0 0 1 5 5V15a5 5 0 0 1-10 0V8.5a5 5 0 0 1 5-5z" fill={mustard} />
      <path d="M6.5 14.5a9.5 9.5 0 0 0 19 0M16 24v4.5M11.5 28.5h9" />
    </>
  ),
  "Однородные члены": (
    <>
      <path d="M4 9h24M4 16h24M4 23h24" stroke={sky} strokeWidth="7" />
      <path d="M4 9h24M4 16h24M4 23h24" strokeDasharray="5 4.5" />
    </>
  ),
  "Разбор предложения": (
    <>
      <path d="M4 7h10v8H4zM18 7h10v8H18z" fill={white} />
      <path d="M4 21h10M18 21h10M18 26h10" />
    </>
  ),
  "Ударение": (
    <>
      <path d="M8 28 16 11l8 17M11 22h10" />
      <path d="M17 7.5 21.5 2.5" stroke="var(--brick)" strokeWidth="3.5" />
    </>
  ),
  "Звуки и буквы": (
    <>
      <path d="M4 12h6l8-7v22l-8-7H4z" fill={sky} />
      <path d="M22.5 11.5a6.5 6.5 0 0 1 0 9M26 7.5a12 12 0 0 1 0 17" />
    </>
  ),
  "Орфограммы": (
    <>
      <circle cx="13.5" cy="13.5" r="9.5" fill={white} />
      <path d="M20.5 20.5 28 28" strokeWidth="4" />
      <path d="M9.5 13.5 12.5 16.5 17.5 10.5" />
    </>
  ),
  "Основная мысль": (
    <>
      <path d="M11 22c0-3.5-4.5-5-4.5-10.5a9.5 9.5 0 0 1 19 0C25.5 17 21 18.5 21 22z" fill={mustard} />
      <path d="M12 26h8M13.5 29.5h5" />
    </>
  ),
  "План текста": (
    <>
      <path d="M5.5 3.5h21v25h-21z" fill={white} />
      <path d="M10 10h.01M10 16h.01M10 22h.01" strokeWidth="4" />
      <path d="M15 10h7M15 16h7M15 22h7" />
    </>
  ),
  "Вопрос к тексту": (
    <>
      <path d="M4 5h24v18H16l-6 5.5V23H4z" fill={leaf} />
      <path d="M13 11.5c0-4 6.5-4 6.5-.3 0 2.3-3.3 2.3-3.3 4.8M16.2 19.2v.01" />
    </>
  ),
  "Значение слова": (
    <>
      <path d="M16 8C12.5 5 8 4.5 3.5 5v20c4.5-.5 9 0 12.5 3 3.5-3 8-3.5 12.5-3V5C24 4.5 19.5 5 16 8z" fill={white} />
      <path d="M16 8v20M7.5 11h4.5M7.5 16h4.5" />
    </>
  ),
  "Синонимы и антонимы": (
    <>
      <path d="M16 4a12 12 0 0 1 0 24z" fill={mustard} stroke="none" />
      <circle cx="16" cy="16" r="12" />
      <path d="M16 4v24" />
    </>
  ),
  "Состав слова": (
    <>
      <path d="M3.5 14h15v12h-15z" fill={sky} />
      <path d="M3.5 8.5Q11 2 18.5 8.5M22.5 14h6v12h-6z" />
    </>
  ),
  "Части речи": (
    <>
      <path d="M4 4h11v11H4z" fill={leaf} />
      <path d="M17.5 4h11v11h-11zM4 17.5h11v11H4z" fill={white} />
      <path d="M17.5 17.5h11v11h-11z" fill={mustard} />
    </>
  ),
  "Формы прилагательного": (
    <>
      <path d="M16 4c3 4 8.5 5 12 4-1 10-5 17-12 20C9 25 5 18 4 8c3.5 1 9 0 12-4z" fill={sky} />
      <path d="M11 16h10M11 11.5h10" />
    </>
  ),
  "Пословицы": (
    <>
      <path d="M3.5 6h16v12h-8l-5 4.5V18h-3z" fill={white} />
      <path d="M23 12h5.5v11H26v4l-5-4h-7" />
    </>
  ),
};

export function TopicIcon({ topic }: { topic: string }) {
  return drawings[topic] ? <Icon>{drawings[topic]}</Icon> : null;
}
