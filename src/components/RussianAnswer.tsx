import { useEffect, useRef, useState } from "react";
import type { AdjectiveTask, DictationTask, FreeTask, MorphemesTask, RussianTask, SentenceTask, StressTask } from "@/data/variants";
import {
  adjectiveForms, checkDictation, formNames, isChecking, readSentence, readStress, readWords, rightNotes, withStress, writeSentence, type SentenceMarks,
} from "@/lib/russian";
import { ArrowIcon, PauseIcon, PlayIcon, SignIcon } from "./icons";
import { MorphemeWord } from "./MorphemeWord";
import { NotedWord } from "./NotedWord";
import styles from "./RussianAnswer.module.css";

type FieldProps<T> = { task: T; value: string; locked: boolean; onChange: (value: string) => void };

/** Клавиатура и браузер не должны исправлять ошибки за ученика. */
export const noHelp = { autoComplete: "off", autoCorrect: "off", autoCapitalize: "none", spellCheck: false } as const;
/** Фокус остаётся в поле, чтобы на телефоне не пряталась клавиатура. */
const keepFocus = (event: React.PointerEvent) => event.preventDefault();

/** canPeek — в диктанте можно открыть текст до проверки. */
export function RussianAnswer({ task, canPeek, ...props }: FieldProps<RussianTask> & { canPeek?: boolean }) {
  switch (task.kind) {
    case "dictation":
      return <DictationField task={task} canPeek={canPeek} {...props} />;
    case "sentence":
      return <SentenceField task={task} {...props} />;
    case "stress":
      return <StressField task={task} {...props} />;
    case "morphemes":
      return <MorphemesField task={task} {...props} />;
    case "adjective":
      return <AdjectiveField task={task} {...props} />;
    case "free":
      return <FreeField task={task} {...props} />;
  }
}

function DictationField({ task, value, canPeek, onChange }: FieldProps<DictationTask> & { canPeek?: boolean }) {
  if (isChecking(value)) return <DictationCheck task={task} value={value} onChange={onChange} />;
  return <DictationPlayer task={task} canPeek={canPeek} />;
}

/** Текст и счёт ошибок. Считает ученик или взрослый, как учитель по тетради. */
export function DictationCheck({ task, value, onChange }: Omit<FieldProps<DictationTask>, "locked">) {
  const { spelling, punctuation } = checkDictation(value);
  const speech = useSpeech(task);
  return (
    <div className={styles.stack}>
      <p>Сравни с тетрадью каждое слово и каждый знак. Лучше позови взрослого: свои ошибки трудно заметить.</p>
      <div className={styles.original}>
        <DictationText task={task} speech={speech} onPlay={speech.play} />
      </div>
      {speech.sound}
      <div className={styles.counters}>
        <Counter name="Ошибки в словах" about="Пропущенное или лишнее слово тоже считается" value={spelling} onChange={(next) => onChange(`?${next};${punctuation}`)} />
        <Counter name="Ошибки в знаках" about="Нет запятой или точки, стоит лишняя" value={punctuation} onChange={(next) => onChange(`?${spelling};${next}`)} />
      </div>
    </div>
  );
}

/** Весь текст, слева от каждого предложения кнопка, чтобы его послушать. */
function DictationText({ task, speech, onPlay }: { task: DictationTask; speech: Speech; onPlay: (name: string) => void }) {
  return (
    <ol className={styles.script}>
      {[task.title, ...task.sentences].map((sentence, index) => {
        const name = String(index);
        const playing = speech.playing === name;
        return (
          <li key={name} data-playing={playing}>
            <button type="button" aria-label={`${playing ? "Остановить" : "Послушать"}: ${index === 0 ? "заголовок" : `предложение ${index}`}`} onClick={() => onPlay(name)}>
              {playing ? <PauseIcon /> : <PlayIcon />}
            </button>
            <p>{sentence}</p>
          </li>
        );
      })}
    </ol>
  );
}

const MOST_MISTAKES = 30;

function Counter({ name, about, value, most = MOST_MISTAKES, onChange }: { name: string; about: string; value: number; most?: number; onChange: (value: number) => void }) {
  return (
    <div className={styles.counter} role="group" aria-label={name}>
      <p><b>{name}</b><span>{about}</span></p>
      <button type="button" aria-label="Убрать одну" disabled={value === 0} onClick={() => onChange(value - 1)}><SignIcon /></button>
      <output>{value}</output>
      <button type="button" aria-label="Добавить одну" disabled={value === most} onClick={() => onChange(value + 1)}><SignIcon plus /></button>
    </div>
  );
}

type Speech = { playing?: string; play: (name: string) => void; sound: React.ReactNode };

/** Записи диктанта: «text» целиком, «0» заголовок, дальше номера предложений. sound нужно поставить на страницу. */
function useSpeech(task: DictationTask): Speech {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState<string>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = audio.current;
    return () => element?.pause();
  }, []);

  function play(name: string) {
    const element = audio.current!;
    setFailed(false);
    if (playing === name) {
      element.pause();
      return;
    }
    element.src = `${task.audio}/${name}.mp3`;
    setPlaying(name);
    element.play().catch((error: DOMException) => {
      // Прервали сами: включили другую запись или ушли.
      if (error.name === "AbortError") return;
      setPlaying(undefined);
      setFailed(true);
    });
  }

  const stop = () => setPlaying(undefined);
  const sound = (
    <>
      <audio ref={audio} preload="none" onEnded={stop} onPause={stop} />
      {failed && <p className={styles.failed} role="alert">Звук не включился. Проверь интернет и нажми ещё раз.</p>}
    </>
  );
  return { playing, play, sound };
}

/** Вместо учителя: текст целиком и по одному предложению. Слушать можно сколько угодно раз. canPeek — можно открыть текст. */
function DictationPlayer({ task, canPeek }: { task: DictationTask; canPeek?: boolean }) {
  const speech = useSpeech(task);
  const { playing, play } = speech;
  const [sentence, setSentence] = useState(0);
  const [peeks, setPeeks] = useState(false);

  function playSentence(number: number) {
    setSentence(number);
    play(String(number));
  }

  const readsSentence = playing === String(sentence);
  return (
    <div className={styles.player}>
      <ol className={styles.steps}>
        <li>Возьми тетрадь и ручку</li>
        <li>Послушай весь текст</li>
        <li>Пиши по предложениям, начни с заголовка</li>
        <li>Послушай ещё раз и проверь себя</li>
      </ol>
      <div className={styles.controls}>
        <button type="button" className={styles.play} data-playing={playing === "text"} onPointerDown={keepFocus} onClick={() => play("text")}>
          {playing === "text" ? <PauseIcon /> : <PlayIcon />}Весь текст
        </button>
        <div className={styles.stepper} role="group" aria-label="По предложениям">
          <button type="button" aria-label="Предыдущее предложение" disabled={sentence === 0} onPointerDown={keepFocus} onClick={() => playSentence(sentence - 1)}><ArrowIcon back /></button>
          <button type="button" className={styles.play} data-playing={readsSentence} onPointerDown={keepFocus} onClick={() => playSentence(sentence)}>
            {readsSentence ? <PauseIcon /> : <PlayIcon />}
            {sentence === 0 ? "Заголовок" : `Предложение ${sentence}`}
          </button>
          <button type="button" aria-label="Следующее предложение" disabled={sentence === task.sentences.length} onPointerDown={keepFocus} onClick={() => playSentence(sentence + 1)}><ArrowIcon /></button>
        </div>
        <p className={styles.count}>Всего предложений: {task.sentences.length}</p>
      </div>
      {speech.sound}
      {canPeek && (
        <button type="button" className={styles.peek} aria-expanded={peeks} onClick={() => setPeeks(!peeks)}>{peeks ? "Скрыть текст" : "Посмотреть текст"}</button>
      )}
      {peeks && <DictationText task={task} speech={speech} onPlay={(name) => playSentence(Number(name))} />}
    </div>
  );
}

function SentenceField({ task, value, onChange }: FieldProps<SentenceTask>) {
  if (isChecking(value)) return <SentenceCheck task={task} value={value} onChange={onChange} />;
  return (
    <div className={styles.player}>
      <ol className={styles.steps}>
        <li>Возьми тетрадь и ручку</li>
        <li>Выпиши предложение</li>
        {task.ask === "homogeneous" ? (
          <li>Подчеркни слова, которые просят в задании</li>
        ) : (
          <>
            <li>Подчеркни главные члены</li>
            <li>Подпиши части речи, можно коротко: сущ., прил., гл.</li>
          </>
        )}
      </ol>
    </div>
  );
}

/** Верное предложение и вопросы о том, что получилось в тетради. */
export function SentenceCheck({ task, value, onChange }: Omit<FieldProps<SentenceTask>, "locked">) {
  const marks = readSentence(value);
  const set = (change: Partial<SentenceMarks>) => onChange(`?${writeSentence({ ...marks, ...change })}`);
  return (
    <div className={styles.stack}>
      <p>Вот как должно быть. Сравни с тетрадью и ответь на вопросы.</p>
      <NotedSentence task={task} />
      <div className={styles.questions}>
        <YesNo question="Выписано это же предложение?" value={marks.same} onChange={(same) => set({ same })} />
        {marks.same && (
          <>
            <YesNo question={task.ask === "parse" ? "Главные члены подчёркнуты так\u00a0же?" : "Подчёркнуты эти же слова?"} value={marks.underlined} onChange={(underlined) => set({ underlined })} />
            {task.ask === "parse" ? (
              <Counter name="Ошибки в частях речи" about="Сколько слов подписано неверно или без подписи" value={marks.mistakes} most={task.speech.length} onChange={(mistakes) => set({ mistakes })} />
            ) : marks.underlined && (
              // Подчёркнуто неверно — баллов уже нет, ошибки считать незачем.
              <>
                <Counter name="Ошибки в словах" about="Пропущенное или лишнее слово тоже считается" value={marks.mistakes} onChange={(mistakes) => set({ mistakes })} />
                <Counter name="Ошибки в знаках" about="Нет запятой или точки, стоит лишняя" value={marks.punctuation} onChange={(punctuation) => set({ punctuation })} />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** Предложение, как оно должно выглядеть в тетради. */
export function NotedSentence({ task }: { task: SentenceTask }) {
  const notes = rightNotes(task);
  // Знаки остаются при своих словах: их тоже сравнивают с тетрадью.
  const pieces = task.sentence.split(" ");
  return (
    <p className={styles.noted} data-labelled={task.ask === "parse" || undefined}>
      {readWords(task.sentence).map((word, index) => (
        <span key={index}>
          <NotedWord word={word} note={notes[index]} labelled={task.ask === "parse"} />
          {pieces[index]?.slice(pieces[index].indexOf(word) + word.length)}
        </span>
      ))}
    </p>
  );
}

function YesNo({ question, value, onChange }: { question: string; value?: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className={styles.question} role="group" aria-label={question}>
      <p>{question}</p>
      <div className={styles.choices}>
        <button type="button" aria-pressed={value === true} onClick={() => onChange(true)}>Да</button>
        <button type="button" aria-pressed={value === false} onClick={() => onChange(false)}>Нет</button>
      </div>
    </div>
  );
}

function StressField({ task, value, locked, onChange }: FieldProps<StressTask>) {
  const given = readStress(value, task);
  const choose = (word: number, at: number) => onChange(given.map((old, index) => (index === word ? (old === at ? "" : at) : (old ?? ""))).join(";"));
  return (
    <div className={styles.stack}>
      {!locked && <p className={styles.hint}>Нажми на ударную гласную в каждом слове.</p>}
      <ul className={styles.stress}>
        {task.words.map((source, index) => {
          const word = source.toLowerCase();
          return (
            <li key={word} aria-label={withStress(word, given[index] ?? -1)}>
              {[...word].map((letter, at) =>
                !locked && /[аеёиоуыэюя]/.test(letter) ? (
                  <button key={at} type="button" aria-pressed={given[index] === at} aria-label={`Ударение на ${letter}, слово ${word}`} onClick={() => choose(index, at)}>{letter}</button>
                ) : (
                  <span key={at} data-stressed={given[index] === at}>{letter}</span>
                ),
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function MorphemesField({ task, value, locked, onChange }: FieldProps<MorphemesTask>) {
  const word = value.replaceAll("|", "");
  const parts = value.split("|");
  const cuts = new Set(parts.slice(1).map((_, index) => parts.slice(0, index + 1).join("").length));
  const complete = parts.length === task.scheme.length;

  function toggle(cut: number) {
    const next = new Set(cuts);
    if (!next.delete(cut)) next.add(cut);
    onChange([...word].map((letter, index) => (next.has(index) ? `|${letter}` : letter)).join(""));
  }

  return (
    <div className={styles.stack}>
      <label className={styles.field}>
        Слово
        <input {...noHelp} className={styles.line} maxLength={20} value={word} readOnly={locked} onChange={(event) => onChange(event.target.value.replace(/[^\p{L}-]/gu, ""))} />
      </label>
      {!locked && word.length > 1 && (
        <>
          <p className={styles.hint}>Раздели слово на части, чтобы получилось как на схеме. Нажимай на пунктирные линии там, где одна часть заканчивается и начинается другая.</p>
          <div className={styles.letters} role="group" aria-label="Границы частей слова">
            {[...word].map((letter, index) => (
              <span key={index}>
                {index > 0 && <button type="button" aria-pressed={cuts.has(index)} aria-label={`Граница между «${word.slice(0, index)}» и «${word.slice(index)}»`} onClick={() => toggle(index)} />}
                {letter}
              </span>
            ))}
          </div>
        </>
      )}
      {parts.length > 1 && (
        complete
          ? <MorphemeWord parts={parts} scheme={task.scheme} />
          : <p className={styles.hint}>Получилось частей: {parts.length}. На схеме их {task.scheme.length}.</p>
      )}
    </div>
  );
}

function AdjectiveField({ task, value, locked, onChange }: FieldProps<AdjectiveTask>) {
  const parts = value.split(";");
  const set = (index: number, part: string) => onChange(Array.from({ length: 4 }, (_, position) => (position === index ? part : (parts[position] ?? ""))).join(";"));
  return (
    <div className={styles.stack}>
      <label className={styles.field}>
        Прилагательное с существительным
        <input {...noHelp} className={styles.line} maxLength={60} value={parts[0]} readOnly={locked} onChange={(event) => set(0, event.target.value.replaceAll(";", ""))} />
      </label>
      <div className={styles.forms}>
        {formNames.map((name, index) => (
          <label key={name} className={styles.field} data-wrong={locked && parts[index + 1] !== (task.form[name] ?? "нет") ? "" : undefined}>
            {adjectiveForms[name].name}
            <select disabled={locked} value={parts[index + 1] ?? ""} onChange={(event) => set(index + 1, event.target.value)}>
              <option value="">Выбери</option>
              {adjectiveForms[name].options.map((option) => <option key={option} value={option}>{option === "нет" ? "рода нет" : option}</option>)}
            </select>
          </label>
        ))}
      </div>
    </div>
  );
}

const freeLabels: Record<FreeTask["free"]["kind"], string> = {
  idea: "Основная мысль", question: "Вопрос", meaning: "Объяснение", synonym: "Слово", antonym: "Слово", plan: "План", proverb: "", signs: "",
  measure: "Ответ", profession: "Ответ", monuments: "Ответ", dispute: "Ответ", authors: "", reasoning: "Ответ",
};

function FreeField({ task: { free }, value, locked, onChange }: FieldProps<FreeTask>) {
  if (free.kind === "plan") {
    const items = value.split("\n");
    const set = (index: number, item: string) => {
      const next = [0, 1, 2].map((position) => (position === index ? item : (items[position] ?? "")));
      onChange(next.some((line) => line.trim()) ? next.join("\n") : "");
    };
    return (
      <ol className={styles.plan}>
        {[0, 1, 2].map((index) => (
          <li key={index}>
            <input {...noHelp} autoCapitalize="sentences" className={styles.line} aria-label={`Пункт ${index + 1}`} maxLength={150} value={items[index] ?? ""} readOnly={locked} onChange={(event) => set(index, event.target.value)} />
          </li>
        ))}
      </ol>
    );
  }
  if (free.kind === "authors") {
    const titles = value.split(";");
    const set = (index: number, title: string) => {
      const next = [0, 1].map((position) => (position === index ? title.replaceAll(";", ",") : (titles[position] ?? "")));
      onChange(next.some((line) => line.trim()) ? next.join(";") : "");
    };
    return (
      <div className={styles.plan}>
        {free.authors.map((author, index) => (
          <label key={author} className={styles.field}>
            {author}
            <input {...noHelp} autoCapitalize="sentences" className={styles.line} maxLength={150} value={titles[index] ?? ""} readOnly={locked} onChange={(event) => set(index, event.target.value)} />
          </label>
        ))}
      </div>
    );
  }
  return (
    <label className={styles.field}>
      {free.kind === "proverb" ? <span className={styles.start}>Выражение «{free.proverb}» будет уместно в ситуации, когда…</span> : freeLabels[free.kind]}
      <textarea {...noHelp} className={styles.paper} rows={1} data-size={locked ? undefined : ["monuments", "dispute", "reasoning"].includes(free.kind) ? "story" : "line"} maxLength={free.kind === "monuments" ? 1000 : 500} value={value} readOnly={locked} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
