import Image from "next/image";
import Link from "next/link";
import { findSubject, type SubjectId } from "@/data/catalog";
import { findVariant, variants } from "@/data/variants";
import { markScales, plural, toneOf } from "@/lib/marks";
import { formatSpan, formatTime, score, wholeMinutes, type Attempt } from "@/lib/progress";
import type { Outcome } from "@/lib/solution";
import { countsPoints, countVariants, hasAnswers, markFor, pointsOf, rightShare, subjectsOf, taskMap, topicResults, topicTimes, totalPoints, totalSeconds } from "@/lib/stats";
import { Columns, monthOf } from "./Columns";
import { CalendarIcon, CheckIcon, ClockIcon, PencilIcon, SheetIcon, StopwatchIcon } from "./icons";
import { MarkRing } from "./MarkRing";
import styles from "./StatsView.module.css";

const dayFormat = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });
export const dayOf = (attempt: Attempt) => dayFormat.format(new Date(attempt.finishedAt));
const modeOf = ({ mode }: Attempt) => (mode === "exam" ? "пробная работа" : "тренировка");
const pointsText = (points: number) => plural(points, "балл", "балла", "баллов");
const variantsText = (count: number) => plural(count, "вариант", "варианта", "вариантов");

/** Параметр адреса с открытой попыткой. */
export const OPENED = "popytka";

/** Сколько последних попыток помещается на график и в карту заданий. */
const SHOWN = 10;

/** Все предметы сразу: сколько занимался и где получается лучше. */
export function AllSubjects({ attempts, onOpen }: { attempts: Attempt[]; onOpen: (subject: SubjectId) => void }) {
  const days = new Set(attempts.map((attempt) => new Date(attempt.finishedAt).toDateString())).size;
  return (
    <>
      <Summary
        facts={[
          ["Решено", variantsText(countVariants(attempts))],
          ["Верных ответов", `${rightShare(attempts)}%`],
          ["Время", formatSpan(totalSeconds(attempts))],
          ["Занятия", plural(days, "день", "дня", "дней")],
        ]}
      />
      <div className={styles.columns}>
        <History attempts={attempts} named />
        <section>
          <h2>Предметы</h2>
          <p className={styles.hint}>Доля верных ответов. Нажми на предмет, чтобы увидеть подробности.</p>
          <ul className={styles.subjects}>
            {subjectsOf(attempts).map((id) => {
              const subject = findSubject(id);
              const own = attempts.filter((attempt) => attempt.subject === id);
              return subject && (
                <li key={id}>
                  <button type="button" onClick={() => onOpen(id)}>
                    <Image src={subject.image} alt="" sizes="56px" />
                    <span className={styles.name}>{subject.name}</span>
                    <span className={styles.count}>{rightShare(own)}%</span>
                    <Bar share={rightShare(own) / 100} tone={toneOf(rightShare(own))} />
                    <span className={styles.about}>{variantsText(countVariants(own))}, {formatSpan(totalSeconds(own))}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}

export function SubjectStats({ subject, attempts }: { subject: SubjectId; attempts: Attempt[] }) {
  const ready = variants.filter((variant) => variant.subject === subject).length;
  const solved = countVariants(attempts);
  const points = attempts.map(pointsOf).filter((value) => value !== undefined);
  const best = Math.max(...points);
  const bestMark = points.length > 0 ? markFor(attempts[0], best)! : 0;
  return (
    <>
      <Summary
        facts={[
          ["Решено вариантов", ready > 0 ? `${solved} из ${ready}` : String(solved)],
          points.length > 0
            ? ["Лучший результат", pointsText(best), bestMark > 2 ? `примерно «${bestMark}»` : undefined]
            : ["Лучший результат", `${Math.max(...attempts.map((attempt) => rightShare([attempt])))}%`],
          ["Верных ответов", `${rightShare(attempts)}%`],
          ["Время", formatSpan(totalSeconds(attempts))],
        ]}
      />
      <div className={styles.columns}>
        <div className={styles.column}>
          <History attempts={attempts} />
          <Topics attempts={attempts} />
          <TaskMap attempts={attempts.slice(-SHOWN)} />
        </div>
        <div className={styles.column}>
          <Charts attempts={attempts.slice(-SHOWN)} />
          <TopicTimes attempts={attempts} />
        </div>
      </div>
    </>
  );
}

function Summary({ facts }: { facts: [name: string, value: string, note?: string][] }) {
  return (
    <dl className={styles.summary}>
      {facts.map(([name, value, note]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}{note && <span>{note}</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

function Charts({ attempts }: { attempts: Attempt[] }) {
  const last = attempts[attempts.length - 1];
  const points = attempts.map(pointsOf);
  const inPoints = points.every((value) => value !== undefined);
  const minutes = findVariant(last.subject, last.variant)?.minutes;
  const longest = Math.max(...attempts.map((attempt) => attempt.seconds / 60), minutes ?? 0, 1);

  const common = (attempt: Attempt) => ({
    key: attempt.finishedAt,
    date: new Date(attempt.finishedAt),
    tone: attempt.mode === "exam" ? ("exam" as const) : undefined,
  });
  const summary = (attempt: Attempt, value: string) => `${value}, вариант ${attempt.variant}, ${modeOf(attempt)}, ${dayOf(attempt)}`;

  return (
    <section className={styles.charts}>
      {new Set(attempts.map((attempt) => attempt.mode)).size > 1 && (
        <ul className={styles.modes}>
          <li>Тренировка</li>
          <li data-tone="exam">Пробная работа</li>
        </ul>
      )}
      <div className={styles.column}>
        <div>
          <h2>{inPoints ? "Баллы" : "Верные ответы, %"}</h2>
          <Columns
            label={inPoints ? "Баллы по попыткам" : "Доля верных ответов по попыткам"}
            max={inPoints ? totalPoints(last) : 100}
            lines={inPoints ? markScales[last.subject]!.slice(1).map(({ mark, from }) => ({ value: from, label: `«${mark}»` })) : []}
            columns={attempts.map((attempt, index) => {
              const value = points[index] ?? rightShare([attempt]);
              const text = inPoints ? `${value} из ${pointsText(totalPoints(attempt))}` : `${value}% верно`;
              return {
                ...common(attempt),
                value,
                cap: String(value),
                summary: summary(attempt, text),
                tip: <AttemptTip attempt={attempt} value={text} marked={points[index] !== undefined} />,
              };
            })}
          />
        </div>
        <div>
          <h2>Время на вариант, минуты</h2>
          <Columns
            label="Время по попыткам"
            max={longest}
            lines={minutes ? [{ value: minutes, label: `${minutes} мин` }] : []}
            columns={attempts.map((attempt) => ({
              ...common(attempt),
              value: attempt.seconds / 60,
              cap: String(wholeMinutes(attempt.seconds)),
              summary: summary(attempt, formatSpan(attempt.seconds)),
              tip: <AttemptTip attempt={attempt} value={formatSpan(attempt.seconds)} />,
            }))}
          />
        </div>
      </div>
    </section>
  );
}

function AttemptTip({ attempt, value, marked }: { attempt: Attempt; value: string; marked?: boolean }) {
  return (
    <>
      <div className={styles.tipHead}>
        {marked && <MarkRing attempt={attempt} />}
        <p>{value}</p>
      </div>
      <ul className={styles.tipFacts}>
        <li><SheetIcon />Вариант {attempt.variant}</li>
        <li><ModeFact attempt={attempt} /></li>
        <li><CalendarIcon />{dayOf(attempt)}</li>
      </ul>
    </>
  );
}

function ModeFact({ attempt }: { attempt: Attempt }) {
  return attempt.mode === "exam" ? <><StopwatchIcon />Пробная работа</> : <><PencilIcon />Тренировка</>;
}

function Topics({ attempts }: { attempts: Attempt[] }) {
  return (
    <section>
      <h2>Что получается</h2>
      <p className={styles.hint}>{countsPoints(attempts[0]) ? "Баллы" : "Верные ответы"} по темам. Сверху то, что стоит повторить в первую очередь.</p>
      <ul className={styles.topics}>
        {topicResults(attempts).map(({ topic, right, total }, index) => (
          <li key={topic}>
            <span>{topic}</span>
            <span className={styles.count}>{right} из {total}</span>
            <Bar share={right / total} order={index} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function TopicTimes({ attempts }: { attempts: Attempt[] }) {
  const times = topicTimes(attempts);
  const { subject, variant: number } = attempts[attempts.length - 1];
  const variant = findVariant(subject, number);
  const norm = variant && (variant.minutes * 60) / variant.tasks.length;
  const longest = Math.max(...times.map(({ seconds }) => seconds), norm ?? 0);
  return (
    <section>
      <h2>На что уходит время</h2>
      {times.length === 0 ? (
        <p className={styles.hint}>Здесь будет видно, какие темы решаются дольше всего. Реши ещё один вариант.</p>
      ) : (
        <>
          <p className={styles.hint}>
            Сколько в среднем занимает одно задание, минуты и секунды.
            {norm && ` Черта стоит на ${formatTime(Math.round(norm))}: столько выходит на задание на ВПР.`}
          </p>
          <ul className={styles.topics}>
            {times.map(({ topic, seconds }, index) => (
              <li key={topic}>
                <span>{topic}</span>
                <span className={styles.count}>{formatTime(seconds)}</span>
                <Bar share={seconds / longest} order={index} tone="time" mark={norm && norm / longest} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Bar({ share, order = 0, tone, mark }: { share: number; order?: number; tone?: "time" | number; mark?: number }) {
  return (
    <span className={styles.bar} data-tone={tone} aria-hidden="true">
      <span style={{ width: `${share * 100}%`, "--order": order } as React.CSSProperties} />
      {mark !== undefined && <i style={{ left: `${mark * 100}%` }} />}
    </span>
  );
}

const outcomes: Record<Outcome, { name: string; path: string }> = {
  right: { name: "Верно", path: "M4 8.5 7 11.5 12 5" },
  partial: { name: "Частично", path: "M4 9.5C6 6 7.5 6 8.5 8S11 10 12.5 6.5" },
  wrong: { name: "С ошибкой", path: "M5 5 11 11M11 5 5 11" },
  empty: { name: "Без ответа", path: "M5 8H11" },
  unchecked: { name: "Не проверено", path: "M6 6.2C6 4 10 4 10 6.4 10 8 8 8 8 9.6M8 12v.01" },
};

function OutcomeCell({ outcome }: { outcome: Outcome }) {
  return (
    <span className={styles.cell} data-outcome={outcome}>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d={outcomes[outcome].path} /></svg>
    </span>
  );
}

function TaskMap({ attempts }: { attempts: Attempt[] }) {
  const rows = taskMap(attempts);
  const all = rows.flatMap((row) => row.outcomes);
  return (
    <section>
      <h2>Карта заданий</h2>
      <p className={styles.hint}>Строка — номер задания, столбец — попытка. Видно, какие ошибки повторяются, а какие уже ушли.</p>
      <ul className={styles.legend}>
        {(Object.keys(outcomes) as Outcome[]).map((outcome) => {
          const count = all.filter((item) => item === outcome).length;
          return count > 0 && <li key={outcome}><OutcomeCell outcome={outcome} />{outcomes[outcome].name}: {count}</li>;
        })}
      </ul>
      <table className={styles.map}>
        <thead>
          <tr>
            <th scope="col" colSpan={2}>Задание</th>
            {attempts.map((attempt) => {
              const date = new Date(attempt.finishedAt);
              return (
                <th key={attempt.finishedAt} scope="col" aria-label={`${dayOf(attempt)}, вариант ${attempt.variant}`}>
                  {date.getDate()}<br />{monthOf(date)}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{row.topics}</td>
              {row.outcomes.map((outcome, index) => (
                <td key={attempts[index].finishedAt}>
                  {outcome && <><OutcomeCell outcome={outcome} /><span className={styles.hidden}>{outcomes[outcome].name}</span></>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** Длинный список прокручивается внутри своего места. named — писать ли предмет: на его собственной странице он и так понятен. */
function History({ attempts, named = false }: { attempts: Attempt[]; named?: boolean }) {
  return (
    <section>
      <h2 className={styles.title}>Решённые варианты</h2>
      <ul className={styles.attempts}>
        {attempts.toReversed().map((attempt) => {
          const points = pointsOf(attempt);
          const opens = hasAnswers(attempt) && findVariant(attempt.subject, attempt.variant) !== undefined;
          const title = named ? `${findSubject(attempt.subject)?.name}, вариант ${attempt.variant}` : `Вариант ${attempt.variant}`;
          return (
            <li key={attempt.finishedAt} className={styles.attempt} data-opens={opens}>
              <MarkRing attempt={attempt} />
              <div>
                <h3>{opens ? <Link href={`?${OPENED}=${attempt.finishedAt}`}>{title}</Link> : title}</h3>
                <p className={styles.day}>{dayOf(attempt)}</p>
              </div>
              {points !== undefined && (
                <p className={styles.score}>{points} <span>из {pointsText(totalPoints(attempt))}</span></p>
              )}
              <ul className={styles.facts}>
                <li><ModeFact attempt={attempt} /></li>
                <li><ClockIcon />{formatSpan(attempt.seconds)}</li>
                <li><CheckIcon />Верно {score(attempt)} из {attempt.results.length}</li>
                {opens && <li className={styles.open} aria-hidden="true">Ответы</li>}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
