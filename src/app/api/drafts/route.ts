import { changeDraft, listDrafts, parseChange } from "@/server/drafts";
import { currentStudent } from "@/server/student";

/** Начатые варианты. */
export async function GET() {
  const student = await currentStudent();
  return Response.json(student ? listDrafts(student.id) : []);
}

/** 409 — вариант продолжили в другом месте. */
export async function PUT(request: Request) {
  const student = await currentStudent();
  if (!student) return Response.json({ error: "Сначала войди" }, { status: 401 });
  const change = parseChange(await request.json().catch(() => undefined));
  if (!change) return Response.json({ error: "Непонятный черновик" }, { status: 400 });
  if (!changeDraft(student.id, change)) return Response.json({ error: "Есть версия новее" }, { status: 409 });
  return new Response(null, { status: 204 });
}
