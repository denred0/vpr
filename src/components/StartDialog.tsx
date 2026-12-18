import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Variant } from "@/data/variants";
import headphones from "@/images/headphones.webp";
import supplies from "@/images/supplies.webp";
import { plural } from "@/lib/marks";
import type { Mode } from "@/lib/modes";
import dialogs from "./LeaveGuard.module.css";
import styles from "./StartDialog.module.css";

/** Перед этими предметами нужна тетрадь: в ней считают и пишут диктант. По английскому нужен звук для аудирования. */
export const needsSupplies = ({ subject }: Variant) => subject === "matematika" || subject === "russkiy" || subject === "angliyskiy";

type Props = { variant: Variant; mode: Mode; onReady: () => void };

/** Окно перед началом варианта. Время пробной работы пойдёт только после него. */
export function StartDialog({ variant, mode, onReady }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);
  const minutes = variant.parts?.[0].minutes ?? variant.minutes;
  return (
    // Закрыть окно клавишей Esc — то же, что нажать кнопку.
    <dialog ref={dialog} className={`${dialogs.dialog} ${styles.dialog}`} aria-labelledby="start-title" onClose={onReady}>
      {variant.subject === "angliyskiy" ? (
        <>
          <Image src={headphones} alt="" className={`${styles.picture} ${styles.wide}`} sizes="280px" loading="eager" />
          <h2 id="start-title">Включи звук</h2>
          <p>Первое задание — аудирование. Сделай звук погромче или надень наушники.</p>
        </>
      ) : (
        <>
          <Image src={supplies} alt="" className={styles.picture} sizes="220px" loading="eager" />
          <h2 id="start-title">Приготовь ручку и тетрадь</h2>
          <p>{variant.subject === "russkiy" ? "В тетради ты напишешь диктант и сделаешь задания к нему." : "В тетради удобно считать и записывать решение. Карандаш тоже может пригодиться."}</p>
        </>
      )}
      {variant.parts && (
        <>
          <p>ВПР по русскому языку состоит из двух частей:</p>
          <ol className={styles.parts}>
            <li><strong>Часть 1</strong> — диктант и два задания к нему.</li>
            <li><strong>Часть 2</strong> — задания на правила и по тексту для чтения.</li>
          </ol>
          <p>
            На официальной ВПР части пишут в разные дни, а здесь можно сделать обе за раз.
            {mode === "exam" && " Между частями будет перерыв, время на нём не идёт."}
          </p>
        </>
      )}
      {mode === "exam" && <p>{plural(minutes, "минута", "минуты", "минут")} начнут идти, когда нажмёшь кнопку.</p>}
      <form method="dialog" className={dialogs.actions}>
        <button className="button primary" autoFocus>Я готов</button>
      </form>
    </dialog>
  );
}
