import { addAttempt, addGuestAttempt, listAttempts, parseAttempt } from "@/server/attempts";
import { deleteDraft, parseVersions } from "@/server/drafts";
import { currentStudent, visitor } from "@/server/student";

export async function GET() {
  const student = await currentStudent();
  return Response.json(student ? listAttempts(student.id) : []);
}

/** Результат гостя тоже сохраняем, но видит его только админ. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => undefined);
  const attempt = parseAttempt(body);
  if (!attempt) return Response.json({ error: "Непонятный результат" }, { status: 400 });
  const student = await currentStudent();
  if (!student) {
    const saved = addGuestAttempt(await visitor(), attempt);
    return saved ? new Response(null, { status: 204 }) : Response.json({ error: "Сегодня результатов слишком много" }, { status: 429 });
  }
  addAttempt(student.id, attempt);
  deleteDraft(student.id, attempt, parseVersions(body.draftVersions));
  return new Response(null, { status: 204 });
}
