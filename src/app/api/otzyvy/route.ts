import { readFeedback } from "@/lib/feedback";
import { addFeedback } from "@/server/feedback";
import { currentStudent } from "@/server/student";

/** Оставить отзыв может кто угодно, вход не нужен. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => undefined)) as { text?: unknown; place?: unknown; website?: unknown } | undefined | null;
  const read = readFeedback(body?.text);
  if ("message" in read) return Response.json(read, { status: 400 });
  // Этого поля человек не видит, его заполняют только программы для рассылки рекламы.
  if (body?.website) return new Response(null, { status: 204 });
  const error = addFeedback(read.text, body?.place, (await currentStudent())?.id);
  return error ? Response.json(error, { status: 429 }) : new Response(null, { status: 204 });
}
