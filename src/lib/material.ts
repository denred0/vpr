import type { MaterialText } from "@/components/Material";
import type { Task, Variant } from "@/data/variants";
import type { Mode } from "./modes";

/** Текст рядом с заданием. Во время пробной работы диктант не показываем: он у ученика в тетради. */
export function materialFor({ tasks, reading }: Variant, task: Task, mode?: Mode): MaterialText | undefined {
  if (task.kind === "sentence") {
    const dictation = tasks.find((item) => item.kind === "dictation");
    if (!dictation) return;
    if (mode === "exam") return { title: "Диктант", text: "Он у тебя в тетради. Нужное предложение возьми оттуда." };
    return { title: dictation.title, text: dictation.sentences.join(" ") };
  }
  const number = Number(task.label);
  return reading && number >= Number(reading.from) && number <= Number(reading.to) ? { title: reading.title, sentences: reading.sentences } : undefined;
}
