import type { MaterialText } from "@/components/Material";
import { textsFor, type Task, type Variant } from "@/data/variants";
import type { Mode } from "./modes";

/** Текст рядом с заданием. Во время пробной работы диктант не показываем: он у ученика в тетради. */
export function materialFor(variant: Variant, task: Task, mode?: Mode): MaterialText | undefined {
  const { tasks, reading } = variant;
  if ((task.kind === "quiz" || task.kind === "form") && task.passage) return { title: task.passage.title, paragraphs: task.passage.paragraphs, lang: "en" };
  const parts = textsFor(variant, task);
  if (parts && variant.texts) {
    const { from, to } = variant.texts;
    const many = parts.length > 1;
    return {
      title: many ? `Тексты ${parts.map(({ heading }) => heading.replace(/\D/g, "")).join(" и ")}` : parts[0].heading,
      lead: `${many ? "Прочитай тексты" : "Прочитай текст"} и выполни задания ${from}–${to}.`,
      parts,
    };
  }
  if (task.kind === "sentence") {
    const dictation = tasks.find((item) => item.kind === "dictation");
    if (!dictation) return;
    if (mode === "exam") return { title: "Диктант", text: "Он у тебя в тетради. Нужное предложение возьми оттуда." };
    return { title: dictation.title, text: dictation.sentences.join(" ") };
  }
  const number = Number(task.label);
  return reading && number >= Number(reading.from) && number <= Number(reading.to) ? { title: reading.title, sentences: reading.sentences } : undefined;
}
