import { addAttempt, listAttempts, parseAttempt } from "@/server/attempts";
import { deleteDraft, parseVersions } from "@/server/drafts";
import { currentStudent } from "@/server/student";

export async function GET() {
  const student = await currentStudent();
  return Response.json(student ? listAttempts(student.id) : []);
}

/** 401 — никто не вошёл: результаты гостя не храним. */
export async function POST(request: Request) {
  const student = await currentStudent();
  if (!student) return Response.json({ error: "Сначала войди" }, { status: 401 });
  const body = await request.json().catch(() => undefined);
  const attempt = parseAttempt(body);
  if (!attempt) return Response.json({ error: "Непонятный результат" }, { status: 400 });
  addAttempt(student.id, attempt);
  deleteDraft(student.id, attempt, parseVersions(body.draftVersions));
  return new Response(null, { status: 204 });
}
