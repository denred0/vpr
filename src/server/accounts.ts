import "server-only";
import { createHash, createHmac, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { loginKey, SHORTEST_PASSWORD, type AccountError, type AccountForm } from "@/lib/account";
import { db } from "./db";

const derive = promisify<string, Buffer, number, Buffer>(scrypt);
const KEY_LENGTH = 64;
export const SESSION_SECONDS = 365 * 24 * 60 * 60;

/** Сам пароль не храним, только его отпечаток со случайной добавкой. */
async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password.normalize("NFC"), salt, KEY_LENGTH);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

async function matches(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(":").map((part) => Buffer.from(part, "hex"));
  return timingSafeEqual(await derive(password.normalize("NFC"), salt, KEY_LENGTH), key);
}

async function findStudent({ login, password }: AccountForm): Promise<{ id?: string; taken: boolean }> {
  const row = db().prepare("SELECT id, password FROM students WHERE login_key = ?").get(loginKey(login));
  if (!row) return { taken: false };
  // У админа пароль в настройках сервера, а не в базе.
  if (row.password === null) return { taken: true };
  return { id: (await matches(password, String(row.password))) ? String(row.id) : undefined, taken: true };
}

// Админ задан в переменных окружения ADMIN_LOGIN и ADMIN_PASSWORD. Пока они пусты, админа нет.

function adminSettings(): AccountForm | undefined {
  const login = process.env.ADMIN_LOGIN?.trim();
  const password = process.env.ADMIN_PASSWORD;
  return login && password ? { login, password } : undefined;
}

export function isAdminLogin(login: string): boolean {
  const admin = adminSettings();
  return admin !== undefined && loginKey(admin.login) === loginKey(login);
}

const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

/** Админ тоже может решать варианты, поэтому в базе у него обычная запись, только без пароля. */
function adminStudent({ login }: AccountForm): string {
  const key = loginKey(login);
  const now = new Date().toISOString();
  db()
    .prepare("INSERT INTO students (id, login, login_key, created_at, registered_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (login_key) DO NOTHING")
    .run(randomUUID(), login, key, now, now);
  return String(db().prepare("SELECT id FROM students WHERE login_key = ?").get(key)!.id);
}

/** Метка входа админа. Зависит от пароля: сменили его, и старые входы перестают быть админскими. */
function adminSeal(token: string): string | null {
  const admin = adminSettings();
  return admin ? createHmac("sha256", admin.password).update(`${loginKey(admin.login)}:${token}`).digest("hex") : null;
}

// Подбор пароля: после десяти ошибок с одним логином ждём четверть часа. Счёт живёт, пока работает сервер.
const MOST_FAILURES = 10;
const PAUSE = 15 * 60 * 1000;
const failures = new Map<string, { count: number; until: number }>();

function isBlocked(key: string): boolean {
  const found = failures.get(key);
  if (found && found.until < Date.now()) failures.delete(key);
  return (failures.get(key)?.count ?? 0) >= MOST_FAILURES;
}

/** Считаем до проверки, чтобы много запросов сразу не проскочили мимо счёта. */
function countTry(key: string) {
  if (failures.size > 10_000) for (const [old, { until }] of failures) if (until < Date.now()) failures.delete(old);
  failures.set(key, { count: (failures.get(key)?.count ?? 0) + 1, until: Date.now() + PAUSE });
}

const tooMany: AccountError = { message: "Слишком много попыток. Подожди 15 минут и попробуй ещё раз." };
const taken: AccountError = { field: "login", message: "Такой логин уже занят. Если он твой, войди, а если нет, придумай другой." };
/** Код SQLite: запись с таким значением уже есть. */
const UNIQUE_TAKEN = 2067;

/** Кого впустить. */
type Entered = { id: string; admin?: boolean };

/** guest — номер, под которым решали до входа: его результаты переходят к ученику. */
export async function logIn(form: AccountForm, guest?: string): Promise<Entered | AccountError> {
  const key = loginKey(form.login);
  if (isBlocked(key)) return tooMany;
  countTry(key);
  const admin = isAdminLogin(form.login);
  const id = admin ? (same(form.password, adminSettings()!.password) ? adminStudent(form) : undefined) : (await findStudent(form)).id;
  if (!id) return { message: "Логин или пароль не подходят. Проверь, всё ли написано верно." };
  failures.delete(key);
  if (guest) db().prepare("UPDATE OR IGNORE attempts SET student_id = ? WHERE student_id = ?").run(id, guest);
  return { id, admin };
}

export async function register(form: AccountForm, guest?: string): Promise<Entered | AccountError> {
  if (form.password.length < SHORTEST_PASSWORD) return { field: "password", message: `Пароль короткий, нужно хотя бы ${SHORTEST_PASSWORD} знаков.` };
  const key = loginKey(form.login);
  if (isAdminLogin(form.login)) {
    const result = await logIn(form, guest);
    return "id" in result || result === tooMany ? result : taken;
  }
  if (isBlocked(key)) return tooMany;
  const found = await findStudent(form);
  // Уже зарегистрирован и знает пароль: просто впускаем.
  if (found.id) return logIn(form, guest);
  if (found.taken) {
    countTry(key);
    return taken;
  }
  const now = new Date().toISOString();
  const values = [form.login, key, await hashPassword(form.password), now];
  try {
    if (guest) {
      const { changes } = db().prepare("UPDATE students SET login = ?, login_key = ?, password = ?, registered_at = ? WHERE id = ? AND login_key IS NULL").run(...values, guest);
      if (changes) return { id: guest };
    }
    const id = randomUUID();
    db().prepare("INSERT INTO students (login, login_key, password, registered_at, id, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(...values, id, now);
    return { id };
  } catch (error) {
    // Пока считали отпечаток пароля, тот же логин занял кто-то другой.
    if ((error as { errcode?: number }).errcode === UNIQUE_TAKEN) return taken;
    throw error;
  }
}

// Вход. В cookie лежит случайный ключ, в базе только его отпечаток.

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export function openSession({ id, admin }: Entered): string {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  db().prepare("DELETE FROM sessions WHERE expires_at < ?").run(new Date(now).toISOString());
  db().prepare("INSERT INTO sessions (token_hash, student_id, expires_at, admin) VALUES (?, ?, ?, ?)").run(hashToken(token), id, new Date(now + SESSION_SECONDS * 1000).toISOString(), admin ? adminSeal(token) : null);
  return token;
}

/** Кто вошёл. */
export type Student = { id: string; login: string; admin: boolean };

export function findSession(token: string): Student | undefined {
  const row = db()
    .prepare("SELECT id, login, admin FROM sessions JOIN students ON students.id = student_id WHERE token_hash = ? AND expires_at > ?")
    .get(hashToken(token), new Date().toISOString());
  return row && { id: String(row.id), login: String(row.login), admin: row.admin !== null && row.admin === adminSeal(token) };
}

export function closeSession(token: string) {
  db().prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
}

// Гость: случайный номер без логина. Нужен только для счёта проверок моделью.

export function isGuest(id: string): boolean {
  return db().prepare("SELECT 1 FROM students WHERE id = ? AND login_key IS NULL").get(id) !== undefined;
}

export function createGuest(): string {
  const id = randomUUID();
  db().prepare("INSERT INTO students (id, created_at) VALUES (?, ?)").run(id, new Date().toISOString());
  return id;
}
