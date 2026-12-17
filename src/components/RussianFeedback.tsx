import type { Fix, Review, RussianTask, SentenceTask, Task } from "@/data/variants";
import { plural } from "@/lib/marks";
import {
  checkAdjective, checkDictation, checkMorphemes, isChecked, isRussianAnswered, readSentence, readStress, sampleOf, stressedAt, withStress,
} from "@/lib/russian";
import { MorphemeWord } from "./MorphemeWord";
import { NotedSentence } from "./RussianAnswer";
import styles from "./RussianFeedback.module.css";

const mistakesText = (count: number) => (count === 0 ? "Без ошибок" : plural(count, "ошибка", "ошибки", "ошибок"));

/** Одна сторона ответа: клетка на каждый балл. Без points видно только, выполнено или нет. */
function Score({ name, note, points, most = 0, ok = points === most }: { name: string; note: string; points?: number; most?: number; ok?: boolean }) {
  return (
    <div className={styles.score} data-missed={!ok || undefined}>
      <p>{name}{most > 0 && <span><b>{points}</b> из {most}</span>}</p>
      <p>
        {most > 0 && (
          <span className={styles.cells} aria-hidden="true">
            {Array.from({ length: most }, (_, index) => <i key={index} data-full={index < points!} />)}
          </span>
        )}
        {note}
      </p>
    </div>
  );
}

/** Что именно верно и что нет. */
export function RussianFeedback({ task, answer, review }: { task: RussianTask; answer: string; review?: Review }) {
  const answered = isRussianAnswered(task, answer);
  switch (task.kind) {
    case "dictation": {
      const compared = isChecked(task, answer);
      const { spelling, punctuation, literacy, marks } = checkDictation(answer);
      const flawless = compared && spelling + punctuation === 0;
      return (
        <>
          {compared && (
            <div className={styles.scores}>
              <Score name="Слова" note={mistakesText(spelling)} points={literacy} most={4} />
              <Score name="Знаки" note={mistakesText(punctuation)} points={marks} most={3} />
            </div>
          )}
          {answered && !compared && <p>Баллов пока нет: диктант в тетради ещё не проверили по тексту.</p>}
          <div className={styles.dictation}>
            <div className={styles.page}>
              <p>{task.title}</p>
              <p>{task.sentences.join(" ")}</p>
            </div>
            <div className={styles.tricky}>
              <p>Трудные места в тексте</p>
              {!flawless && <p>Если ошибка в таком месте, запомни правило.</p>}
              <dl>
                {task.tricky.map(({ name, rule, examples }) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{rule}</dd>
                    <dd className={styles.examples}>{examples.map((example) => <span key={example}>{example}</span>)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </>
      );
    }
    case "sentence":
      return (
        <>
          {isChecked(task, answer) ? <SentenceResult task={task} answer={answer} /> : answered && <p>Баллов пока нет: задание в тетради ещё не проверили.</p>}
          <NotedSentence task={task} />
        </>
      );
    case "stress": {
      const given = readStress(answer, task);
      const right = given.every((at, index) => at === stressedAt(task.words[index]));
      return right ? null : (
        <ul className={styles.stress}>
          {task.words.map((word, index) => <li key={word} data-right={given[index] === stressedAt(word)}>{withStress(word)}</li>)}
        </ul>
      );
    }
    case "morphemes": {
      const { sameWord, mistakes } = checkMorphemes(task, answer);
      if (sameWord && mistakes === 0) return null;
      return (
        <>
          {answered && <p>{sameWord ? "Слово найдено верно, а границы частей другие." : "К схеме подходит другое слово."}</p>}
          <MorphemeWord parts={task.answer.split("|")} scheme={task.scheme} />
        </>
      );
    }
    case "adjective": {
      const { samePhrase, wrong } = checkAdjective(task, answer);
      if (samePhrase && wrong.length === 0) return null;
      return (
        <>
          {answered && !samePhrase && <p>Прилагательное и существительное надо выписать вместе, без других слов.</p>}
          <p className={styles.label}>{sampleOf(task)}</p>
        </>
      );
    }
    case "free":
      return <FreeFeedback task={task} review={review} answered={answered} />;
  }
}

/** За что дали баллы и за что сняли. */
function SentenceResult({ task, answer }: { task: SentenceTask; answer: string }) {
  const { same, underlined, mistakes, punctuation } = readSentence(answer);
  if (!same) return <p>В тетради другое предложение, за него баллов не дают.</p>;
  if (task.ask === "parse") {
    return (
      <div className={styles.scores}>
        <Score name="Главные члены" note={underlined ? "Верно" : "Неверно"} points={underlined ? 1 : 0} most={1} />
        <Score name="Части речи" note={mistakesText(mistakes)} points={Math.max(0, 3 - mistakes)} most={3} />
      </div>
    );
  }
  if (!underlined) return <p>Подчёркнуты не те слова, поэтому за всё задание баллов нет.</p>;
  return mistakes + punctuation > 0 && <p>Слова подчёркнуты верно. Баллы сняты за ошибки в предложении: {mistakes + punctuation}.</p>;
}

/** Оценка по критериям, комментарий модели, что поправить и образец. Подходит и для слова не из нашего списка. */
export function FreeFeedback({ task, review, answered }: { task: Task; review?: Review; answered: boolean }) {
  const free = "free" in task ? task.free : undefined;
  /** В этих заданиях правописание на баллы не влияет. */
  const lenient = free?.kind === "idea" || free?.kind === "plan";
  return (
    <>
      {answered && !review && <p>Проверить сейчас не получилось. Сравни свой ответ с образцом: слова могут быть другими, главное, чтобы совпал смысл.</p>}
      {review?.criteria && (
        <div className={styles.scores}>
          {review.criteria.map((criterion) => <Score key={criterion.name} {...criterion} />)}
        </div>
      )}
      {review?.comment && <p>{review.comment}</p>}
      {review?.flaws && <Fixes title="Недочёты" list={review.flaws} />}
      {review && <Fixes title={lenient ? "Ошибки в словах, балл за них здесь не снимают" : "Ошибки"} list={review.mistakes} />}
      {task.kind === "free" && (
        <div className={styles.sample}>
          <p>{review?.points === task.points ? "Можно написать и так" : "Можно было написать так"}</p>
          <p>{task.free.kind === "proverb" ? `…${task.free.sample}` : task.free.sample}</p>
        </div>
      )}
    </>
  );
}

function Fixes({ title, list }: { title: string; list: Fix[] }) {
  if (list.length === 0) return null;
  return (
    <div>
      <p className={styles.label}>{title}</p>
      <ul className={styles.mistakes}>
        {list.map(({ written, correct }) => <li key={written}><del>{written}</del> <ins>{correct}</ins></li>)}
      </ul>
    </div>
  );
}
