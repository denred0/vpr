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
  "Погода": (
    <>
      <circle cx="20.5" cy="11" r="6" fill={mustard} />
      <path d="M20.5 1.5v1M30 11h-1M27.5 4l-.7.7" />
      <path d="M9 24.5a6 6 0 0 1 .4-12 8 8 0 0 1 14.8 2.5 5 5 0 0 1-.7 9.5z" fill={white} />
      <path d="M10.5 28.5v1M16.5 28.5v1M22.5 28.5v1" />
    </>
  ),
  "Материки и природные зоны": (
    <>
      <circle cx="16" cy="16" r="12.5" fill={sky} />
      <path d="M8 6.5c4-.5 8 1 7.5 4.5s-5 2.5-5 6-4 1.5-6.5-2M20 14.5c3-2 6-1.5 8.5 0-.5 6-3.5 10-8 12-2-3 .5-4.5 0-7s-2.5-3.5-.5-5z" fill={leaf} />
    </>
  ),
  "Цепи питания": (
    <>
      <path d="M4 19C3 11 8 6 15 6c0 8-4 13-11 13zM4 19l5.5-6.5" fill={leaf} />
      <path d="M11 23.5c3-5 9-5 12.5-1.5l4.5-3v9.5l-4.5-3c-3.5 3-9.5 3-12.5-2z" fill={sky} />
      <path d="M20 7.5c3.5 0 5.5 1.5 5.5 5.5M22.5 10.5l3 3 3-3" />
    </>
  ),
  "Организм человека": (
    <>
      <circle cx="16" cy="7.5" r="4.5" fill={white} />
      <path d="M8 28.5V19a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v9.5z" fill={white} />
      <path d="M16 25.5c-3-2-4.5-3.5-4.5-5.2 0-2.6 3.3-3.2 4.5-1 1.2-2.2 4.5-1.6 4.5 1 0 1.7-1.5 3.2-4.5 5.2z" fill="var(--brick)" stroke="none" />
    </>
  ),
  "Знаки и правила": (
    <>
      <path d="M16 3.5 29.5 27h-27z" fill={mustard} />
      <path d="M16 12v7M16 23v.1" />
    </>
  ),
  "Опыты": (
    <>
      <path d="M12.5 4v8L5 25.5A2 2 0 0 0 6.8 28.5h18.4a2 2 0 0 0 1.8-3L19.5 12V4" fill={white} />
      <path d="M9 19h14l4 6.5a2 2 0 0 1-1.8 3H6.8a2 2 0 0 1-1.8-3z" fill={leaf} />
      <path d="M10.5 4h11M14 23.5v.1M18.5 24.5v.1" />
    </>
  ),
  "Экономика и профессии": (
    <>
      <path d="M5 20.5a11 11 0 0 1 22 0z" fill={mustard} />
      <path d="M13 10V7h6v3M2.5 20.5h27v5h-27zM11 20v-5M21 20v-5" />
    </>
  ),
  "История России": (
    <>
      <path d="M6.5 28.5V13l3-3 3 3v4h7v-4l3-3 3 3v15.5z" fill={white} />
      <path d="M13 28.5V24a3 3 0 0 1 6 0v4.5" fill={mustard} />
      <path d="M9.5 10V4h5l-1.5 2 1.5 2h-5M3.5 28.5h25" />
    </>
  ),
  "Родной край": (
    <>
      <path d="M3.5 9 12 5.5l8 3.5 8.5-3.5V24L20 27.5 12 24l-8.5 3.5z" fill={leaf} />
      <path d="M16 22c-4-4.5-5.5-7-5.5-9.5a5.5 5.5 0 0 1 11 0C21.5 15 20 17.5 16 22z" fill={white} />
      <path d="M16 12.5v.1" />
    </>
  ),
  // Литературное чтение
  "Виды сказок и жанры фольклора": (
    <>
      <path d="M7 13h18v10H7z" fill={mustard} />
      <path d="M4.5 13.5 16 4l11.5 9.5z" fill="var(--brick)" />
      <path d="M13 16h6v4h-6z" fill={white} strokeWidth="2" />
      <path d="M12 23v3.5l-2.5 2M12 26.5l2.5 2M20 23v3.5l-2.5 2M20 26.5l2.5 2" strokeWidth="2" />
    </>
  ),
  "Литературные жанры": (
    <>
      <path d="M4 21h24v6.5H4z" fill={sky} />
      <path d="M6.5 14.5h20V21h-20z" fill={mustard} />
      <path d="M5 8h21v6.5H5z" fill={leaf} />
      <path d="M24 21v6.5M10 14.5V21M21.5 8v6.5" strokeWidth="2" />
    </>
  ),
  "Рассуждение о жанре": (
    <>
      <path d="M16 6.5v21M10 28h12M6 9h20M6 9l-3.5 9M6 9l3.5 9M26 9l-3.5 9M26 9l3.5 9" strokeWidth="2" />
      <path d="M2.5 18h7a3.5 3.5 0 0 1-7 0z" fill={mustard} />
      <path d="M22.5 18h7a3.5 3.5 0 0 1-7 0z" fill={sky} />
      <circle cx="16" cy="5" r="2" fill={white} strokeWidth="2" />
    </>
  ),
  "Книги в библиотеке": (
    <>
      <path d="M5 8h5v19.5H5z" fill={sky} />
      <path d="M10 5h5v22.5h-5z" fill={mustard} />
      <path d="M15 10h5v17.5h-5z" fill={white} />
      <path d="M21 27.5h5l3.8-14.9-4.8-1.3z" fill={leaf} />
      <path d="M3 27.5h26" />
    </>
  ),
  "Виды текстов": (
    <>
      <path d="M10 3.5h17v21H10z" fill={leaf} />
      <path d="M5 8h17v20.5H5z" fill={white} />
      <path d="M9 14h9M9 18.5h9M9 23h5.5" strokeWidth="2" />
    </>
  ),
  "Писатели и поэты": (
    <>
      <path d="M13 18c1-8 7-14 15.5-14.5C28 12 22 17 13 18z" fill={white} />
      <path d="M13 18 24 7.5" strokeWidth="2" />
      <path d="M10 16.5h6V20h-6z" fill={white} />
      <path d="M6.5 20h13v8.5h-13z" fill={sky} />
    </>
  ),
  "Средства выразительности": (
    <>
      <path d="M16 4C8.5 4 3.5 9 3.5 15.5S8.5 28 15 28c2.5 0 3-1.7 2-3.3-1-1.7 0-3.7 2.2-3.7H23c3.5 0 5.5-2.5 5.5-6C28.5 8.8 23 4 16 4z" fill={white} />
      <circle cx="10" cy="11.5" r="2.3" fill={mustard} strokeWidth="2" />
      <circle cx="16.5" cy="9" r="2.3" fill={sky} strokeWidth="2" />
      <circle cx="22.5" cy="11.5" r="2.3" fill={leaf} strokeWidth="2" />
      <circle cx="9" cy="18.5" r="2.3" fill="#e08a75" strokeWidth="2" />
    </>
  ),
  "Верные и неверные утверждения": (
    <>
      <rect x="3" y="6" width="12" height="20" rx="2" fill={leaf} />
      <rect x="17" y="6" width="12" height="20" rx="2" fill={white} />
      <path d="m5.5 16.5 3 3 4-6M20 12.5l6 7M26 12.5l-6 7" />
    </>
  ),
  "Порядок событий": (
    <>
      <path d="M6 7.5h16a4.5 4.5 0 0 1 0 9H10a4.5 4.5 0 0 0 0 9h16" strokeWidth="2" strokeDasharray="3 3" />
      <circle cx="6" cy="7.5" r="3.25" fill={mustard} />
      <circle cx="16" cy="16.5" r="3.25" fill={white} />
      <circle cx="26" cy="25.5" r="3.25" fill={leaf} />
    </>
  ),
  "Вопрос по тексту": (
    <>
      <path d="M4 3.5h18v25H4z" fill={white} />
      <path d="M8 9.5h10M8 14h10M8 18.5h5" strokeWidth="2" />
      <circle cx="23" cy="22" r="6.5" fill={mustard} />
      <path d="M20.8 20.3c0-2.7 4.4-2.7 4.4-.2 0 1.6-2.2 1.6-2.2 3.3M23 25.7v.01" strokeWidth="2" />
    </>
  ),
  "Содержание текста": (
    <>
      <path d="M3.5 4.5h7v7h-7zM3.5 20.5h7v7h-7z" fill={leaf} />
      <path d="M3.5 12.5h7v7h-7z" fill={white} />
      <path d="m5 8 1.5 1.5L9 6.5M5 24l1.5 1.5L9 22.5" strokeWidth="1.8" />
      <path d="M14.5 8h14M14.5 16h14M14.5 24h14" />
    </>
  ),
  "Рассуждение по тексту": (
    <>
      <path d="M9 19a5 5 0 0 1-1-9.8A6.5 6.5 0 0 1 19.5 6.5a5.5 5.5 0 0 1 7.5 6.2 4 4 0 0 1-2 6.3z" fill={sky} />
      <path d="M12.5 13h.01M17 13h.01M21.5 13h.01" strokeWidth="3" />
      <circle cx="8.5" cy="24" r="2.25" fill={white} strokeWidth="2" />
      <circle cx="4.5" cy="28.5" r="1.25" fill={white} strokeWidth="2" />
    </>
  ),
  // Английский язык
  "Аудирование": (
    <>
      <path d="M6 19v-3a10 10 0 0 1 20 0v3" />
      <rect x="3.5" y="17.5" width="7" height="10" rx="2.5" fill={mustard} />
      <rect x="21.5" y="17.5" width="7" height="10" rx="2.5" fill={mustard} />
    </>
  ),
  "Чтение": (
    <>
      <path d="M16 8.5C12.5 6 7.5 5.5 3.5 6.5v19c4-1 9-.5 12.5 2z" fill={sky} />
      <path d="M16 8.5c3.5-2.5 8.5-3 12.5-2v19c-4-1-9-.5-12.5 2z" fill={white} />
      <path d="M20 12.5h5M20 17h5M20 21.5h3" strokeWidth="2" />
    </>
  ),
  "Грамматика": (
    <>
      <rect x="10.5" y="3.5" width="11" height="11" rx="1.5" fill={mustard} />
      <rect x="3.5" y="17.5" width="11" height="11" rx="1.5" fill={leaf} />
      <rect x="17.5" y="17.5" width="11" height="11" rx="1.5" fill={sky} />
      <path d="m13.5 11.5 2.5-5.5 2.5 5.5M14.4 9.6h3.2M7.5 20.5v5h2.2a1.25 1.25 0 0 0 0-2.5H7.5h2a1.25 1.25 0 0 0 0-2.5zM25 21.3a2.6 2.6 0 1 0 0 3.4" strokeWidth="1.8" />
    </>
  ),
  "Анкета": (
    <>
      <rect x="5.5" y="5.5" width="21" height="23" rx="2" fill={white} />
      <path d="M12 3.5h8v4.5h-8z" fill={mustard} />
      <rect x="16" y="11.5" width="7" height="4.5" rx="1" fill={sky} strokeWidth="2" />
      <rect x="16" y="19.5" width="7" height="4.5" rx="1" fill={sky} strokeWidth="2" />
      <path d="M9.5 13.75h3M9.5 21.75h3" strokeWidth="2" />
    </>
  ),
};

export function TopicIcon({ topic }: { topic: string }) {
  return drawings[topic] ? <Icon>{drawings[topic]}</Icon> : null;
}
