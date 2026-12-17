export const LONGEST_FEEDBACK = 3000;

/** field — эту подпись показываем под полем, остальные над кнопкой. */
export type FeedbackError = { message: string; field?: boolean };

export function readFeedback(value: unknown): { text: string } | FeedbackError {
  const text = typeof value === "string" ? value.replaceAll("\r\n", "\n").trim() : "";
  if (!text) return { field: true, message: "Напиши хотя бы пару слов." };
  if (text.length > LONGEST_FEEDBACK) return { field: true, message: `Отзыв длиннее ${LONGEST_FEEDBACK} знаков, сделай его короче.` };
  return { text };
}
