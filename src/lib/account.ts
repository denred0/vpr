export type AccountForm = { login: string; password: string };
/** field — под каким полем показать. */
export type AccountError = { message: string; field?: keyof AccountForm };

export const SHORTEST_PASSWORD = 6;
export const LONGEST_PASSWORD = 100;
export const LONGEST_LOGIN = 40;

/** Приводит форму в порядок или говорит, что в ней поправить. Логин любой: имя, прозвище, слово. */
export function readAccountForm(body: unknown): AccountForm | AccountError {
  const given = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const login = typeof given.login === "string" ? given.login.trim().replace(/\s+/g, " ") : "";
  const password = typeof given.password === "string" ? given.password : "";
  if (!login) return { field: "login", message: "Напиши логин." };
  if (login.length > LONGEST_LOGIN) return { field: "login", message: `Логин длиннее ${LONGEST_LOGIN} знаков, возьми короче.` };
  // Управляющие и невидимые знаки: с ними два разных логина выглядели бы одинаково.
  if (/\p{C}/u.test(login)) return { field: "login", message: "В логине есть знак, который не подходит. Напиши его ещё раз." };
  if (!password) return { field: "password", message: "Напиши пароль." };
  if (password.length > LONGEST_PASSWORD) return { field: "password", message: `Пароль длиннее ${LONGEST_PASSWORD} знаков, возьми короче.` };
  return { login, password };
}

/** «Алёна» и «алена» один и тот же логин. */
export function loginKey(login: string): string {
  return login.normalize("NFKC").toLowerCase().replaceAll("ё", "е");
}
