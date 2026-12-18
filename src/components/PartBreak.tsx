import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { DictationTask, SentenceTask, Variant } from "@/data/variants";
import devices from "@/images/devices.webp";
import hourglass from "@/images/hourglass.webp";
import tea from "@/images/tea.webp";
import { plural } from "@/lib/marks";
import { isRussianAnswered, startChecking } from "@/lib/russian";
import { Dots } from "./Dots";
import { DictationCheck, SentenceCheck } from "./RussianAnswer";
import styles from "./PartBreak.module.css";

type Props = { variant: Variant; part: number; minutes: number; exitHref?: string; onStart: () => void };

/** Перерыв между частями пробной работы: время стоит, уйти можно на любой срок. У гостя exitHref нет: продолжить потом он не сможет. */
export function PartBreak({ variant, part, minutes, exitHref, onStart }: Props) {
  const tasks = variant.parts![part].tasks;
  return (
    <Card title={`Часть ${part} готова`} picture={tea}>
      <p>Впереди {plural(tasks, "задание", "задания", "заданий")} и {plural(minutes, "минута", "минуты", "минут")}. На ВПР её пишут в другой день, поэтому можно отдохнуть: время не идёт.{exitHref && " Ответы сохранены."}</p>
      <div className={styles.actions}>
        <button type="button" className="button primary" onClick={onStart}>Начать часть {part + 1}</button>
        {exitHref && <Link className="button" href={exitHref}>Продолжить потом</Link>}
      </div>
    </Card>
  );
}

/** timeUp — часть закончилась сама, потому что вышло время. */
type CheckingProps = { task: DictationTask | SentenceTask; timeUp: boolean; value: string; onChange: (value: string) => void; onDone: () => void; onSkip: () => void };

/** Работу в тетради проверяют сразу после своей части: к ней уже не вернуться, подсмотреть нечего. */
export function NotebookBreak({ task, timeUp, value, onChange, onDone, onSkip }: CheckingProps) {
  const dictation = task.kind === "dictation";
  return (
    <Card title={dictation ? "Проверь диктант" : `Проверь задание ${task.label}`}>
      {dictation && timeUp && <p className={styles.timeUp}>Время вышло, и часть закончилась. Все записанные ответы засчитаны.</p>}
      <p>{!dictation ? task.text : timeUp ? "Теперь можно не спешить: время не идёт." : "Часть закончена, время не идёт."}</p>
      <div className={styles.check}>
        {dictation ? <DictationCheck task={task} value={value} onChange={onChange} /> : <SentenceCheck task={task} value={value} onChange={onChange} />}
      </div>
      <div className={styles.actions}>
        <button type="button" className="button" onClick={onSkip}>{dictation ? "Диктант не писали" : "Задание не делали"}</button>
        <button type="button" className="button primary" disabled={!isRussianAnswered(task, value)} onClick={onDone}>{checkedLabel(task, value)}</button>
      </div>
    </Card>
  );
}

/** Ноль ошибок в диктанте надо подтвердить словами, чтобы не нажать не глядя. */
export function checkedLabel(task: DictationTask | SentenceTask, value: string): string {
  return task.kind === "dictation" && value === startChecking(task) ? "Ошибок нет" : "Готово";
}

/** На другом устройстве этот вариант ушёл вперёд: отсюда сохранять уже нельзя. */
export function Outdated() {
  return (
    <Card title="Есть ответы новее" picture={devices}>
      <p>Этот вариант продолжили на другом устройстве или в другой вкладке. Открой новые ответы и решай дальше здесь.</p>
      <div className={styles.actions}>
        <button type="button" className="button primary" onClick={() => location.reload()}>Открыть новые ответы</button>
      </div>
    </Card>
  );
}

/** Черновик не пришёл: начинать заново нельзя, пропадут прежние ответы. */
export function NotOpened() {
  return (
    <Card title="Вариант не открылся" picture={devices}>
      <p>Не получилось загрузить твои ответы. Проверь интернет и попробуй ещё раз.</p>
      <div className={styles.actions}>
        <button type="button" className="button primary" onClick={() => location.reload()}>Попробовать ещё раз</button>
      </div>
    </Card>
  );
}

/** Пока модель читает ответы своими словами. */
export function Waiting() {
  return (
    <Card title="Проверяем ответы" picture={hourglass}>
      <p role="status">Это займёт несколько секунд. Не закрывай страницу.</p>
      <p className={styles.waiting}><Dots /></p>
    </Card>
  );
}

/** Без картинки карточка шире: в ней проверяют диктант. */
function Card({ title, picture, children }: { title: string; picture?: StaticImageData; children: React.ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <div className={styles.page}>
      <div className="wrap">
        <section className={styles.card}>
          <div>
            <h1 ref={heading} tabIndex={-1}>{title}</h1>
            {children}
          </div>
          {picture && <Image src={picture} alt="" loading="eager" sizes="180px" />}
        </section>
      </div>
    </div>
  );
}
