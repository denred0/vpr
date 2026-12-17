import { readAccountForm } from "@/lib/account";
import { register } from "@/server/accounts";
import { currentGuest, startSession } from "@/server/student";

export async function POST(request: Request) {
  const form = readAccountForm(await request.json().catch(() => undefined));
  const result = "message" in form ? form : await register(form, await currentGuest());
  if ("message" in result) return Response.json(result, { status: 400 });
  await startSession(result);
  return new Response(null, { status: 204 });
}
