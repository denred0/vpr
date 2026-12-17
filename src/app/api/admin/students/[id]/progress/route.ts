import { findStudentInfo, resetProgress } from "@/server/admin";
import { currentStudent } from "@/server/student";

/** Сбросить прогресс ученика. */
export async function DELETE(_request: Request, { params }: RouteContext<"/api/admin/students/[id]/progress">) {
  const { id } = await params;
  if (!(await currentStudent())?.admin || !findStudentInfo(id)) return Response.json({ error: "Не найдено" }, { status: 404 });
  resetProgress(id);
  return new Response(null, { status: 204 });
}
