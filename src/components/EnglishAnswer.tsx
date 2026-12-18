import { useEffect, useRef, useState } from "react";
import type { FormTask, Listening, QuizTask } from "@/data/variants";
import { checkForm, checkQuiz, markField, quizLetters, quizNotes, type FieldMark } from "@/lib/english";
import { plural } from "@/lib/marks";
import { readParts, writeParts } from "@/lib/world";
import { PauseIcon, PlayIcon } from "./icons";
import { noHelp } from "./RussianAnswer";
import styles from "./EnglishAnswer.module.css";

type FieldProps<T> = { task: T; value: string; locked: boolean; onChange: (value: string) => void };

/** Вопросы A–E: вариант выбирают нажатием, а цифры сами встают в таблицу, как на бланке ВПР. */
export function QuizField({ task, value, locked, onChange }: FieldProps<QuizTask>) {
  const digits = readParts(value, task.questions.length);
  const right = checkQuiz(task, value);
  // В грамматике вопроса нет, только буква пропуска: варианты стоят в строку, как в таблице ВПР.
  const short = task.questions.every(({ question }) => !question);
  return (
    <div className={styles.quiz}>
      {task.listening && <ListeningPlayer listening={task.listening} />}
      <div className={styles.questions}>
        {task.questions.map(({ question, options }, index) => (
          <fieldset key={index} className={styles.question} data-short={short || undefined} disabled={locked}>
            <legend lang="en">
              <b>{quizLetters[index]}</b>
              {question && `. ${question}`}
            </legend>
            <div className={styles.options}>
              {options.map((option, number) => {
                const digit = String(number + 1);
                return (
                  <label key={option} data-answer={locked && task.answer[index] === digit ? "" : undefined}>
                    <input type="radio" name={`${task.id}-${index}`} checked={digits[index] === digit} onChange={() => onChange(writeParts(digits, index, digit))} />
                    <span lang="en">{digit}) {option}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      {/* Повторяет выбор выше, поэтому читалке экрана не нужна. */}
      <div className={styles.table} aria-hidden="true">
        <span>Ответ</span>
        <div>
          {task.questions.map((_, index) => (
            <span key={index}>
              <b>{quizLetters[index]}</b>
              <span className={styles.cell} data-right={locked && digits[index] ? right[index] : undefined}>{digits[index]}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const notes: Record<Exclude<FieldMark, "right">, string> = {
  spelling: "Ошибка в написании, верно:",
  wrong: "Верно:",
  number: "Числа пишут словами:",
  words: "Нужно одно слово:",
  empty: "Верно:",
};

/** Анкета: в каждой строке одно слово. Браузер не должен подсказывать написание. */
export function FormField({ task, value, locked, onChange }: FieldProps<FormTask>) {
  const words = readParts(value, task.fields.length);
  const { marks } = checkForm(task, value);
  return (
    <div className={styles.form} role="group" aria-label="Анкета">
      {task.fields.map(({ name, answers }, index) => (
        <div key={name} className={styles.row}>
          <label htmlFor={`${task.id}-${index}`} lang="en">{name}</label>
          <div>
            <span className={styles.number}>
              {index + 1}.
              <input
                id={`${task.id}-${index}`}
                lang="en"
                {...noHelp}
                maxLength={30}
                value={words[index]}
                readOnly={locked}
                data-mark={locked ? marks[index] : undefined}
                onChange={(event) => onChange(writeParts(words, index, event.target.value))}
              />
            </span>
            {locked && marks[index] !== "right" && (
              <small data-mark={marks[index]}>
                {notes[marks[index] as Exclude<FieldMark, "right">]} <span lang="en">{answers[0]}</span>
              </small>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Запись к аудированию. На ВПР её включают два раза подряд, здесь можно слушать сколько нужно. */
function ListeningPlayer({ listening }: { listening: Listening }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [plays, setPlays] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = audio.current;
    return () => element?.pause();
  }, []);

  function toggle() {
    const element = audio.current!;
    setFailed(false);
    if (!element.paused) return element.pause();
    element.play().catch((error: DOMException) => {
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  return (
    <div className={styles.player}>
      <ol className={styles.steps}>
        <li>Прочитай вопросы A–E</li>
        <li>Послушай запись и отметь ответы</li>
        <li>Послушай ещё раз и проверь себя</li>
      </ol>
      {/* Дорожка сверху, кнопка под ней. */}
      <div className={styles.controls}>
        <div className={styles.track}>
          <progress value={time} max={length || 1} aria-label="Сколько прослушано" />
          <span>{clock(time)} / {clock(length)}</span>
        </div>
        <button type="button" className={styles.play} data-playing={playing} onClick={toggle}>
          {playing ? <PauseIcon /> : <PlayIcon />}
          {playing ? "Пауза" : plays > 0 ? "Слушать ещё раз" : time > 0 ? "Дальше" : "Слушать запись"}
        </button>
      </div>
      <p className={styles.count}>На ВПР запись звучит два раза.{plays > 0 && ` Прослушано раз: ${plays}.`}</p>
      {failed && <p className={styles.failed} role="alert">Звук не включился. Проверь интернет и нажми ещё раз.</p>}
      <audio
        ref={audio}
        src={listening.audio}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlays((count) => count + 1)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setLength(event.currentTarget.duration)}
      />
    </div>
  );
}

/** Текст записи: показываем после проверки, чтобы было видно, где прозвучал ответ. */
/** Разбор после проверки: по пункту на вопрос или на строку анкеты, а под аудированием — текст записи. */
export function EnglishReview({ task, answer }: { task: QuizTask | FormTask; answer: string }) {
  return task.kind === "quiz" ? <QuizReview task={task} answer={answer} /> : <FormReview task={task} answer={answer} />;
}

function QuizReview({ task, answer }: { task: QuizTask; answer: string }) {
  const notes = quizNotes(task);
  const given = readParts(answer, task.questions.length);
  const right = checkQuiz(task, answer);
  // Если разбор записан не по буквам, показываем его как есть.
  if (notes.length !== task.questions.length) return <p>{task.explanation}</p>;
  return (
    <>
      <ol className={styles.review}>
        {notes.map(({ letter, digit, text }, index) => {
          const { question, options } = task.questions[index];
          return (
            <li key={letter} data-right={right[index]}>
              <b className={styles.letter} aria-hidden="true">{letter}</b>
              <div>
                <p className={styles.asked}>
                  {question ? (
                    <>
                      <span className={styles.hidden}>{letter}. </span>
                      <span lang="en">{question}</span>
                    </>
                  ) : (
                    `Пропуск ${letter}`
                  )}
                </p>
                <p className={styles.answers}>
                  <Pill tone="right" label="Ответ">{digit}) {options[Number(digit) - 1]}</Pill>
                  {!right[index] && (given[index] ? <Pill tone="wrong" label="У тебя">{given[index]}) {options[Number(given[index]) - 1]}</Pill> : <Pill tone="wrong" label="Ответа нет" />)}
                </p>
                <p className={styles.why}>{text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      {task.listening && <Transcript listening={task.listening} />}
    </>
  );
}

function FormReview({ task, answer }: { task: FormTask; answer: string }) {
  const given = readParts(answer, task.fields.length);
  return (
    <>
      <p>{task.explanation}</p>
      <ol className={styles.review}>
        {task.fields.map(({ name, answers, not, why }, index) => {
          const written = given[index]?.trim() ?? "";
          const mark = markField(written, answers, not);
          // Ошибка в написании засчитывается по содержанию, поэтому она не красная.
          const state = mark === "right" ? "true" : mark === "spelling" ? "spelling" : "false";
          return (
            <li key={name} data-right={state}>
              <b className={styles.letter} aria-hidden="true">{index + 1}</b>
              <div>
                <p className={styles.asked} lang="en">{name}</p>
                <p className={styles.answers}>
                  <Pill tone="right" label="Ответ">{answers[0]}</Pill>
                  {mark !== "right" && (written === "" ? <Pill tone="wrong" label="Пусто" /> : <Pill tone={mark === "spelling" ? "spelling" : "wrong"} label="У тебя">{written}</Pill>)}
                </p>
                {mark === "spelling" && <p className={styles.why}>Засчитано, но с ошибкой в написании.</p>}
                {why && <p className={styles.why}>{why}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

/** Баллы за анкету: две плитки, за содержание и за орфографию, как в критериях ВПР. */
export function FormScore({ task, answer }: { task: FormTask; answer: string }) {
  const { content, spelling, language } = checkForm(task, answer);
  const fields = task.fields.length;
  const spellingNote =
    content === 0
      ? "Если по содержанию ноль, за орфографию баллов тоже не дают."
      : spelling === 0
        ? "Ошибок в написании нет."
        : `${plural(spelling, "слово", "слова", "слов")} с ошибками. ${spelling <= 2 ? "До двух ошибок балл не снижают." : "За три-четыре ошибки дают 1 балл, за пять и больше — 0."}`;
  return (
    <div className={styles.score}>
      <ScoreTile name="Содержание" points={content} max={fields}>
        Верно заполнено {content} из {fields}. За каждую строку — балл.
      </ScoreTile>
      <ScoreTile name="Орфография" points={language} max={2}>
        {spellingNote}
      </ScoreTile>
    </div>
  );
}

function ScoreTile({ name, points, max, children }: { name: string; points: number; max: number; children: React.ReactNode }) {
  const tone = points === max ? "right" : points === 0 ? "wrong" : "spelling";
  return (
    <section className={styles.tile} data-tone={tone}>
      <h3 className={styles.tileName}>{name}</h3>
      <p className={styles.tilePoints}>
        <b>{points}</b> из {max} <span className={styles.hidden}>{plural(points, "балл", "балла", "баллов").replace(/^\d+ /, "")}</span>
      </p>
      <p className={styles.tileNote}>{children}</p>
    </section>
  );
}

/** Плашка с ответом: подпись по-русски, сам ответ по-английски. */
function Pill({ tone, label, children }: { tone: "right" | "wrong" | "spelling"; label: string; children?: React.ReactNode }) {
  return (
    <span className={styles.pill} data-tone={tone}>
      <span className={styles.pillLabel}>{label}</span>
      {children && <span lang="en">{children}</span>}
    </span>
  );
}

/** Текст записи по ролям. Буквы у реплик — где звучит ответ на вопрос. */
export function Transcript({ listening }: { listening: Listening }) {
  const speakers = Object.keys(listening.speakers);
  return (
    <details className={styles.transcript}>
      <summary>Текст записи</summary>
      <ol className={styles.dialogue} lang="en">
        {listening.lines.map(({ who, says, answers }, index) => (
          <li key={index} data-side={speakers.indexOf(who) % 2 === 0 ? "left" : "right"}>
            <span className={styles.speaker}>{who}</span>
            <p className={styles.bubble}>
              {answers?.split("").map((letter) => (
                <b key={letter} className={styles.mark} lang="ru" title={`Ответ на вопрос ${letter}`}>
                  {letter}
                  <span className={styles.hidden}> — ответ на вопрос</span>
                </b>
              ))}
              {says}
            </p>
          </li>
        ))}
      </ol>
    </details>
  );
}
