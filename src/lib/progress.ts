"use client";

import { useSyncExternalStore } from "react";
import type { SubjectId } from "@/data/catalog";
import type { Review } from "@/data/variants";
import type { Mode } from "./modes";

/** Итог одного задания. В первых попытках есть только тема и верно или нет. */
export type TaskResult = {
  topic: string;
  correct: boolean;
  answered?: boolean;
  points?: number;
  /** Сколько ученик решал это задание, без чтения разбора. */
  seconds?: number;
  /** Что ученик ввёл, в том же виде, что и в плеере. */
  answer?: string;
  solution?: string;
  /** Что ответила модель про ответ своими словами. */
  review?: Review;
  /** Ответ есть, но проверить его не получилось. */
  unchecked?: boolean;
};

/** Результат одной попытки. Лежит в базе на сервере. */
export type Attempt = {
  subject: SubjectId;
  variant: number;
  mode: Mode;
  finishedAt: string;
  seconds: number;
  results: TaskResult[];
};

type Loaded = { status: "loading" | "ready" | "failed"; attempts: Attempt[] };

const LOADING: Loaded = { status: "loading", attempts: [] };
const listeners = new Set<() => void>();
let current = LOADING;
let lastRequest = 0;

async function load() {
  const request = ++lastRequest;
  // Старые результаты не должны мешать новым: не перенеслись сейчас, перенесутся в следующий раз.
  await moveOldAttempts().catch(() => {});
  let next: Loaded;
  try {
    const response = await fetch("/api/attempts");
    if (!response.ok) throw new Error(`Сервер ответил ${response.status}`);
    next = { status: "ready", attempts: await response.json() };
  } catch {
    next = { status: "failed", attempts: current.attempts };
  }
  // Пока ждали ответ, могли спросить ещё раз: тогда этот уже устарел.
  if (request !== lastRequest) return;
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (current.status !== "ready" && listeners.size === 1) void load();
  return () => {
    listeners.delete(listener);
  };
}

export function useAttempts(): Loaded {
  return useSyncExternalStore(subscribe, () => current, () => LOADING);
}

let queue: Promise<unknown> = Promise.resolve();

/** Отправляем по одной. */
function send(attempt: Attempt, draftVersions?: string[]): Promise<boolean> {
  const result = queue.then(() => post(attempt, draftVersions));
  queue = result;
  return result;
}

async function post(attempt: Attempt, draftVersions?: string[]): Promise<boolean> {
  try {
    const response = await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...attempt, draftVersions }),
      // Запрос дойдёт, даже если сразу закрыть страницу.
      keepalive: true,
    });
    return response.ok;
  } catch {
    return false;
  }
}

/** draftVersions — черновик, который больше не нужен. Возвращает false, если сохранить не удалось. Ту же попытку можно отправить ещё раз. */
export async function saveAttempt(attempt: Attempt, draftVersions: string[]): Promise<boolean> {
  const saved = await send(attempt, draftVersions);
  if (saved) void load();
  return saved;
}

/** Результат гостя, для админа. Ни ответа, ни ошибки не показываем и список результатов не обновляем. */
export function saveGuestAttempt(attempt: Attempt) {
  void send(attempt);
}

const OLD_KEY = "galochka-attempts-v2";

/** Раньше результаты лежали в браузере. Переносим их в базу и убираем отсюда только то, что дошло. */
async function moveOldAttempts() {
  const raw = localStorage.getItem(OLD_KEY);
  if (!raw) return;
  const left: Attempt[] = [];
  for (const attempt of JSON.parse(raw) as Attempt[]) {
    if (!(await send(attempt))) left.push(attempt);
  }
  if (left.length > 0) localStorage.setItem(OLD_KEY, JSON.stringify(left));
  else localStorage.removeItem(OLD_KEY);
}

/** «47 мин» или «1 ч 47 мин», самое меньшее «1 мин». */
export function formatSpan(seconds: number): string {
  const minutes = wholeMinutes(seconds);
  if (minutes < 60) return `${minutes} мин`;
  return minutes % 60 === 0 ? `${minutes / 60} ч` : `${Math.floor(minutes / 60)} ч ${minutes % 60} мин`;
}

export function wholeMinutes(seconds: number): number {
  return Math.max(1, Math.round(seconds / 60));
}

export function score(attempt: Attempt): number {
  return attempt.results.filter((result) => result.correct).length;
}

export function formatTime(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
