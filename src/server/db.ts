import "server-only";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

/** Каждый шаг выполняется один раз, по порядку. Готовые шаги не меняем, новые дописываем в конец. */
const migrations = [
  `CREATE TABLE students (
     id TEXT PRIMARY KEY,
     created_at TEXT NOT NULL
   ) STRICT;
   CREATE TABLE attempts (
     id INTEGER PRIMARY KEY,
     student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
     subject TEXT NOT NULL,
     variant INTEGER NOT NULL,
     mode TEXT NOT NULL CHECK (mode IN ('practice', 'exam')),
     finished_at TEXT NOT NULL,
     seconds INTEGER NOT NULL,
     results TEXT NOT NULL,
     UNIQUE (student_id, finished_at)
   ) STRICT;`,
  // Ответы модели. Сам ответ ученика не храним, только его отпечаток: по нему находим готовую оценку.
  `CREATE TABLE reviews (
     answer_hash TEXT PRIMARY KEY,
     review TEXT NOT NULL,
     created_at TEXT NOT NULL
   ) STRICT;
   CREATE TABLE review_usage (
     day TEXT NOT NULL,
     student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
     requests INTEGER NOT NULL DEFAULT 0,
     rubles REAL NOT NULL DEFAULT 0,
     PRIMARY KEY (day, student_id)
   ) STRICT;`,
  // Регистрация. У гостя имени и пароля нет. Тёзки возможны, поэтому имя не уникально.
  `ALTER TABLE students ADD COLUMN surname TEXT;
   ALTER TABLE students ADD COLUMN name TEXT;
   ALTER TABLE students ADD COLUMN name_key TEXT;
   ALTER TABLE students ADD COLUMN password TEXT;
   CREATE INDEX students_by_name ON students (name_key);
   CREATE TABLE sessions (
     token_hash TEXT PRIMARY KEY,
     student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
     expires_at TEXT NOT NULL
   ) STRICT;`,
  // Вместо фамилии и имени один логин, у старых записей это фамилия с именем. Начатые варианты переехали из браузера.
  `DROP INDEX students_by_name;
   UPDATE students SET name = surname || ' ' || name WHERE name IS NOT NULL;
   ALTER TABLE students DROP COLUMN surname;
   ALTER TABLE students RENAME COLUMN name TO login;
   ALTER TABLE students RENAME COLUMN name_key TO login_key;
   CREATE UNIQUE INDEX students_by_login ON students (login_key);
   CREATE TABLE drafts (
     student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
     subject TEXT NOT NULL,
     variant INTEGER NOT NULL,
     mode TEXT NOT NULL CHECK (mode IN ('practice', 'exam')),
     draft TEXT NOT NULL,
     version TEXT NOT NULL,
     PRIMARY KEY (student_id, subject, variant, mode)
   ) STRICT;`,
  // Вход админа помечен в сессии. Дата регистрации отдельно: created_at у гостя появляется раньше.
  `ALTER TABLE sessions ADD COLUMN admin TEXT;
   ALTER TABLE students ADD COLUMN registered_at TEXT;
   UPDATE students SET registered_at = created_at WHERE login_key IS NOT NULL;`,
  // Отзывы. Автор известен, только если он вошёл. done_at — когда админ отметил отзыв разобранным.
  `CREATE TABLE feedback (
     id INTEGER PRIMARY KEY,
     created_at TEXT NOT NULL,
     text TEXT NOT NULL,
     place TEXT,
     student_id TEXT REFERENCES students(id) ON DELETE SET NULL,
     done_at TEXT
   ) STRICT;`,
];

let connection: DatabaseSync | undefined;

/** Открывается при первом обращении: при сборке сайта база не нужна. */
export function db(): DatabaseSync {
  return (connection ??= open(process.env.DATABASE_FILE ?? "storage/galochka.db"));
}

function open(file: string): DatabaseSync {
  mkdirSync(dirname(file), { recursive: true });
  const database = new DatabaseSync(file, { timeout: 5000 });
  database.exec("PRAGMA journal_mode = WAL");
  // Версию читаем уже под замком, чтобы два процесса не создали таблицы одновременно.
  database.exec("BEGIN IMMEDIATE");
  try {
    const { user_version: version } = database.prepare("PRAGMA user_version").get() as { user_version: number };
    for (const migration of migrations.slice(version)) database.exec(migration);
    database.exec(`PRAGMA user_version = ${migrations.length}`);
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    database.close();
    throw error;
  }
  return database;
}
