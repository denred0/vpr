import { readAccountForm } from "@/lib/account";
import { logIn } from "@/server/accounts";
import { currentGuest, endSession, startSession } from "@/server/student";

/** Вход. */
export async function POST(request: Request) {
  const form = readAccountForm(await request.json().catch(() => undefined));
  const result = "message" in form ? form : await logIn(form, await currentGuest());
  if ("message" in result) return Response.json(result, { status: 400 });
  await startSession(result);
  return new Response(null, { status: 204 });
}

/** Выход. */
export async function DELETE() {
  await endSession();
  return new Response(null, { status: 204 });
}
