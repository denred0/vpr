import { formatAnswer, isAnswered, isRussian, isWorld, maxPoints, splitAnswer, type FreeCheck, type Review, type Task } from "@/data/variants";
import { plural } from "@/lib/marks";
import { isNotebook } from "@/lib/russian";
import { resultOf, type Outcome } from "@/lib/solution";
import { keepTogether } from "@/lib/text";
import { EnglishReview } from "./EnglishAnswer";
import { FigureView } from "./FigureView";
import { Material, type MaterialText } from "./Material";
import { MorphemeWord } from "./MorphemeWord";
import { PatternBoard } from "./PatternBoard";
import { RussianAnswer } from "./RussianAnswer";
import { FreeFeedback, RussianFeedback } from "./RussianFeedback";
import { Tick } from "./SiteFrame";
import { SolutionField, SolutionVerdict } from "./SolutionField";
import { SignsField, WorldAnswer } from "./WorldAnswer";
import { WorldFeedback } from "./WorldFeedback";
import styles from "./TaskSheet.module.css";

/** filled и empty бывают, пока вариант решают, missed — когда уже закончили без ответа. */
export type TaskMark = "right" | "partial" | "wrong" | "filled" | "empty" | "missed";
const markLabels: Record<TaskMark, string> = { right: "верно", partial: "верно частично", wrong: "ошибка", filled: "есть ответ", empty: "нет ответа", missed: "без ответа" };

type StripProps = { tasks: Task[]; /** Если частей несколько, номера каждой стоят отдельно. */ parts?: { from: number; to: number }[]; index: number; markOf: (task: Task) => TaskMark; onSelect: (index: number) => void };

/** Цвет номера у проверенного задания. */
export const markFor: Record<Outcome, TaskMark> = { right: "right", partial: "partial", wrong: "wrong", empty: "missed", unchecked: "filled" };

/** Формулировки у ВПР всегда одни и те же, и не все понятны ребёнку. */
const hints: Partial<Record<FreeCheck["kind"], string>> = {
  idea: "Автор — это тот, кто написал текст. Подумай, чему учит эта история. Хватит одного или двух предложений.",
  plan: "План — это список главных частей текста по порядку. Раздели текст на три части и коротко назови, о чём каждая.",
  dispute: "Сначала напиши, кто прав. Потом объясни почему: что ты знаешь о жанре или произведении, о котором спорят. Пример из книги сделает ответ убедительнее.",
  authors: "Напиши название любого произведения каждого писателя. Кавычки ставить не обязательно.",
  reasoning: "Ответь на вопрос и объясни свой ответ. Опирайся на текст: вспомни, что там произошло и как вели себя герои.",
};

const days = ["первый день", "второй день"];

/** Номера заданий: видно, что с каждым, и можно перейти к любому. */
export function TaskStrip({ tasks, parts = [], index, markOf, onSelect }: StripProps) {
  const groups = parts.length > 1 ? parts : [{ from: 0, to: tasks.length }];
  const columns = columnsFor(Math.max(...groups.map(({ from, to }) => to - from)));
  return (
    <div className={styles.parts} style={{ "--columns": columns } as React.CSSProperties}>
      {groups.map(({ from, to }, part) => {
        const name = groups.length > 1 ? `Часть ${part + 1}, ${days[part]}` : undefined;
        return (
          <div key={from}>
            {name && <p aria-hidden="true">{name}</p>}
            <ol className={styles.strip} aria-label={name ?? "Задания варианта"}>
              {tasks.slice(from, to).map((task, position) => (
                <li key={task.id}>
                  <button
                    type="button"
                    data-mark={markOf(task)}
                    aria-current={from + position === index ? "step" : undefined}
                    aria-label={`Задание ${task.label}, ${markLabels[markOf(task)]}`}
                    onClick={() => onSelect(from + position)}
                  >
                    {task.label}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        );
      })}
    </div>
  );
}

/** На телефоне номера стоят в сетке: берём столько столбцов, чтобы последний ряд был полнее. */
function columnsFor(count: number): number {
  const gap = (columns: number) => Math.ceil(count / columns) * columns - count;
  return [7, 6, 5].reduce((best, columns) => (gap(columns) < gap(best) ? columns : best));
}

type SheetProps = {
  task: Task;
  answer: string;
  solution: string;
  review?: Review;
  /** Текст, по которому выполняют задание. */
  material?: MaterialText;
  /** Показать, что верно, и наше решение. Менять ответ после этого нельзя. */
  revealed: boolean;
  heading?: React.Ref<HTMLHeadingElement>;
  /** Уровень заголовка: в плеере задание главное на странице, в разборе оно внутри раздела. */
  level?: 1 | 3;
  /** Тренировка: есть подсказки, а в диктанте можно открыть текст до проверки. */
  practice?: boolean;
  onAnswer?: (value: string) => void;
  onSolution?: (value: string) => void;
  onSubmit?: (event: React.FormEvent) => void;
  /** Кнопки рядом с полем ответа. */
  actions?: React.ReactNode;
  /** То, что идёт под разбором. */
  children?: React.ReactNode;
};

const nothing = () => {};

/** Лист с одним заданием: условие, поля для ответа, а после проверки разбор. */
export function TaskSheet({ task, answer, solution, review, material, revealed, heading, level = 1, practice, onAnswer = nothing, onSolution = nothing, onSubmit, actions, children }: SheetProps) {
  const Sheet = onSubmit ? "form" : "div";
  const Title = `h${level}` as const;
  const Verdict = level === 1 ? "h2" : "h4";
  const Ours = level === 1 ? "h3" : "h5";
  const answered = isAnswered(task, answer);
  const { outcome, points } = resultOf(task, { answer, solution, review });
  const correct = outcome === "right";
  const russian = isRussian(task);
  // В разборе главное — ответ, а текст открывают, если он нужен.
  const folded = level === 3;
  const hint = practice && task.kind === "free" ? hints[task.free.kind] : undefined;
  // В разборе пустое поле только мешало бы: и так написано, что ответа нет.
  // Если писали в тетради, показывать нечего.
  const showsInput = !revealed || (answered && !isNotebook(task)) || ["choice", "map", "animals", "body", "compare", "century", "match", "order", "quiz", "form"].includes(task.kind);
  const sheet = (
    <Sheet className={styles.sheet} onSubmit={onSubmit}>
      <div className={styles.task}>
        <div className={styles.title}>
          <Title ref={heading} tabIndex={-1}>Задание {task.label}</Title>
          <p>{plural(maxPoints(task), "балл", "балла", "баллов")}</p>
        </div>
        <p className={styles.text}>{keepTogether(task.text)}</p>
        {hint && (
          <details key={task.id} className={styles.hint}>
            <summary>Подсказка</summary>
            <p>{keepTogether(hint)}</p>
          </details>
        )}
        {material && folded && (
          <details key={`${task.id}/text`} className={styles.hint}>
            <summary>Текст к заданию</summary>
            <Material {...material} level={3} />
          </details>
        )}
        {task.quote && <p className={styles.quote}>{task.quote}</p>}
        {task.figure && <FigureView figure={task.figure} />}
        {/* Если выбирают фотографию, её номер уже подписан на ней. */}
        {((task.kind === "digits" && task.figure?.kind !== "photos") || task.kind === "chain" || (task.kind === "match" && task.options)) && (
          <ol className={styles.statements} data-short={task.kind === "chain" || undefined}>
            {(task.kind === "chain" ? task.items : (task.options ?? [])).map((option) => <li key={option}>{keepTogether(option)}</li>)}
          </ol>
        )}
        {task.kind === "morphemes" && <MorphemeWord scheme={task.scheme} />}
        {task.kind === "pattern" && <PatternBoard task={task} value={answer} revealed={revealed} onChange={onAnswer} />}
        {task.needsSolution && <p className={styles.demand}>Запиши решение и ответ.</p>}
      </div>

      <div className={styles.respond} data-result={revealed ? outcome : undefined}>
        {task.needsSolution && !(revealed && solution.trim() === "") && (
          <SolutionField key={task.id} task={task} value={solution} locked={revealed} onChange={onSolution} />
        )}
        {(showsInput || actions) && (
          <div className={styles.row}>
            {showsInput && <AnswerInput key={task.id} task={task} value={answer} locked={revealed} canPeek={practice} onChange={onAnswer} />}
            {actions}
          </div>
        )}
        <div aria-live="polite">
          {revealed && (
            <div key={task.id} className={styles.feedback}>
              <Verdict className={styles.verdict}>{correct && <Tick />}{verdictFor(task, outcome, points)}</Verdict>
              {russian && <RussianFeedback task={task} answer={answer} review={review} />}
              {/* В анкете и при полном балле бывают ошибки в написании. */}
              {isWorld(task) && (!correct || task.kind === "form") && <WorldFeedback task={task} answer={answer} />}
              {task.kind === "word" && task.free && (review || outcome === "unchecked") && <FreeFeedback task={task} review={review} answered={answered} />}
              {task.kind === "pattern" && !correct && (
                <p>{answered ? "Лишние клетки красные, пропущенные обведены зелёным." : "Зелёным обведены клетки, которые нужно было закрасить."}</p>
              )}
              {task.needsSolution && (
                <>
                  {answered && <SolutionVerdict task={task} answer={answer} solution={solution} />}
                  <Ours className={styles.ours}>Наше решение</Ours>
                </>
              )}
              {/* В ответах своими словами это совет, как отвечать. Если всё верно, он уже не нужен. */}
              {task.kind === "quiz" || task.kind === "form" ? (
                <EnglishReview task={task} answer={answer} />
              ) : (
                task.kind !== "dictation" && !(task.kind === "free" && correct) && <p>{keepTogether(task.explanation)}</p>
              )}
            </div>
          )}
        </div>
        {children}
      </div>
    </Sheet>
  );
  if (!material || folded) return sheet;
  return (
    <div className={styles.desk}>
      <Material {...material} level={2} />
      {sheet}
    </div>
  );
}

/** Ряд кнопок внизу листа, на телефоне делят ширину поровну. */
export function SheetButtons({ children }: { children: React.ReactNode }) {
  return <div className={`${styles.row} ${styles.buttons}`}>{children}</div>;
}

function verdictFor(task: Task, outcome: Outcome, points: number): string {
  if (outcome === "right") return "Верно";
  const answered = outcome !== "empty";
  const scored = `${plural(points, "балл", "балла", "баллов")} из ${maxPoints(task)}`;
  if (isRussian(task)) {
    if (outcome === "unchecked" && isNotebook(task)) return "Ещё не проверено";
    if (outcome === "partial") return scored;
    return outcome === "wrong" ? "Есть ошибки" : outcome === "unchecked" ? "Сравни с образцом" : "Ответа нет";
  }
  // Здесь верный ответ виден на рисунке или в разборе.
  if (task.kind === "pattern" || (isWorld(task) && !["digits", "century", "match", "order", "quiz"].includes(task.kind))) return outcome === "partial" ? scored : answered ? "Есть ошибки" : "Ответа нет";
  return `${!answered ? "Ответа нет. " : isWorld(task) && outcome === "partial" ? `${scored}. ` : ""}Правильный ответ: ${formatAnswer(task)}`;
}

type AnswerInputProps = { task: Task; value: string; locked: boolean; canPeek?: boolean; onChange: (value: string) => void };

function AnswerInput({ task, value, locked, canPeek, onChange }: AnswerInputProps) {
  if (task.kind === "free" && task.free.kind === "signs") return <SignsField task={task} value={value} locked={locked} onChange={onChange} />;
  if (isRussian(task)) return <RussianAnswer task={task} value={value} locked={locked} canPeek={canPeek} onChange={onChange} />;
  if (isWorld(task)) return <WorldAnswer task={task} value={value} locked={locked} onChange={onChange} />;
  if (task.kind === "choice") {
    return (
      <fieldset className={styles.options} disabled={locked}>
        <legend>Выбери один ответ</legend>
        {task.options.map((option) => (
          <label key={option} data-answer={locked && option === task.answer ? "" : undefined}>
            <input type="radio" name={task.id} checked={value === option} onChange={() => onChange(option)} />
            {option}
          </label>
        ))}
      </fieldset>
    );
  }
  if (task.kind === "pattern") {
    return (
      <div className={styles.answer}>
        <span>Закрашено клеток: {value.split("#").length - 1}</span>
        {!locked && value.includes("#") && (
          <button type="button" className={styles.clear} onClick={() => onChange("")}>Стереть всё</button>
        )}
      </div>
    );
  }
  if (task.kind === "word") {
    return (
      <label className={styles.answer}>
        Ответ
        <input
          className={styles.word}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={40}
          value={value}
          readOnly={locked}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    );
  }
  const parts = splitAnswer(value);
  const setPart = (index: number, part: string) =>
    onChange(task.fields.map((_, position) => (position === index ? part : (parts[position] ?? ""))).join(";"));
  return (
    <div className={styles.answer} role="group" aria-label="Ответ">
      <span>Ответ</span>
      {task.fields.map(({ unit }, index) => (
        <label key={index}>
          <input
            className={task.fields.length > 1 ? styles.short : undefined}
            aria-label={unit ? `Ответ, ${unit}` : "Ответ"}
            inputMode="numeric"
            autoComplete="off"
            maxLength={12}
            value={parts[index] ?? ""}
            readOnly={locked}
            onChange={(event) => setPart(index, event.target.value.replace(/[^\d\s]/g, ""))}
          />
          {unit}
        </label>
      ))}
    </div>
  );
}
