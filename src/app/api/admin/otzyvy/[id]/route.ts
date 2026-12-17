import { markFeedback } from "@/server/feedback";
import { currentStudent } from "@/server/student";

/** Отметить отзыв разобранным или вернуть в новые. */
export async function PATCH(request: Request, { params }: RouteContext<"/api/admin/otzyvy/[id]">) {
  const { id } = await params;
  const body = (await request.json().catch(() => undefined)) as { done?: unknown } | undefined | null;
  if (!(await currentStudent())?.admin || !markFeedback(Number(id), body?.done === true)) return Response.json({ error: "Не найдено" }, { status: 404 });
  return new Response(null, { status: 204 });
}
