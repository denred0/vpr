import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { closeSession, createGuest, findSession, isGuest, openSession, SESSION_SECONDS, type Student } from "./accounts";

const SESSION = "galochka-session";
const GUEST = "galochka-student";

const options = (maxAge: number) => ({ httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge }) as const;

/** Кто вошёл. undefined — гость. */
export const currentStudent = cache(async (): Promise<Student | undefined> => {
  const token = (await cookies()).get(SESSION)?.value;
  return token ? findSession(token) : undefined;
});

async function currentGuest(): Promise<string | undefined> {
  const id = (await cookies()).get(GUEST)?.value;
  return id && isGuest(id) ? id : undefined;
}

/** На кого записать результат или проверку моделью. Гостя узнаём сутки: потом за тем же компьютером может сидеть другой. */
export async function visitor(): Promise<string> {
  const student = await currentStudent();
  if (student) return student.id;
  const guest = (await currentGuest()) ?? createGuest();
  (await cookies()).set(GUEST, guest, options(24 * 60 * 60));
  return guest;
}

export async function startSession(student: { id: string; admin?: boolean }) {
  const store = await cookies();
  const old = store.get(SESSION)?.value;
  if (old) closeSession(old);
  store.set(SESSION, openSession(student), options(SESSION_SECONDS));
  store.delete(GUEST);
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(SESSION)?.value;
  if (token) closeSession(token);
  store.delete(SESSION);
}
