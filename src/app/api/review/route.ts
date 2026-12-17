import { ModelError } from "@/server/cloudru";
import { parseQuestion, review, savedReview } from "@/server/reviews";
import { payerOfReview } from "@/server/student";

/** Проверяет ответ своими словами. 503 значит, что сейчас не получилось: сайт покажет образец. */
export async function POST(request: Request) {
  const question = parseQuestion(await request.json().catch(() => undefined));
  if (!question) return Response.json({ error: "Непонятный ответ" }, { status: 400 });
  const saved = savedReview(question);
  if (saved) return Response.json(saved);
  try {
    const result = await review(await payerOfReview(), question);
    if (result) return Response.json(result);
    console.warn("Проверка моделью: лимит на сегодня исчерпан");
  } catch (error) {
    if (!(error instanceof ModelError)) throw error;
    console.error("Проверка моделью:", error.message);
  }
  return Response.json({ error: "Проверка сейчас недоступна" }, { status: 503 });
}
