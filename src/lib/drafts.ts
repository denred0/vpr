"use client";

import { useSyncExternalStore } from "react";
import type { SubjectId } from "@/data/catalog";
import { isAnswered, type Review, type Task, type Variant } from "@/data/variants";
import type { Mode } from "./modes";

/** Незаконченный вариант. Лежит в базе, поэтому продолжить его можно с любого устройства. Гостю не сохраняем. */
export type Draft = {
  index: number;
  answers: Record<string, string>;
  solutions: Record<string, string>;
  checked: Record<string, boolean>;
  /** Пробная работа считает время отсюда, поэтому оно идёт и после ухода. */
  startedAt: number;
  /** Тренировка продолжает с этого времени: пока ученика нет, оно стоит. */
  seconds: number;
  /** Сколько миллисекунд ушло на каждое задание. */
  times?: Record<string, number>;
  reviews?: Record<string, Review>;
  /** Какую часть работы пишут и сколько секунд ушло на прошлые. Есть только в пробной работе. */
  part?: number;
  spent?: number;
  /** Прошлая часть закончена, а следующую ещё не начали: время стоит. */
  resting?: boolean;
};

type Place = { subject: SubjectId; variant: number; mode: Mode };
export type SavedDraft = Place & { draft: Draft; version: string };
/** draft: null — удалить. Про known написано в src/server/drafts.ts. */
export type DraftChange = Place & { known: string[]; version: string; draft: Draft | null };

/** Части пробной работы. Обычно она одна, на весь вариант. */
export function partsOf({ parts, tasks, minutes }: Variant): { from: number; to: number; minutes: number }[] {
  let from = 0;
  return (parts ?? [{ tasks: tasks.length, minutes }]).map((part) => ({ from, to: (from += part.tasks), minutes: part.minutes }));
}

export function isDone(task: Task, mode: Mode, { answers, checked }: Pick<Draft, "answers" | "checked">): boolean {
  return mode === "practice" ? Boolean(checked[task.id]) : isAnswered(task, answers[task.id]);
}

export function draftKey({ subject, number }: Variant, mode: Mode): string {
  return keyOf({ subject, variant: number, mode });
}

const keyOf = ({ subject, variant, mode }: Place) => `${subject}/${variant}/${mode}`;

/** Пока ученик печатает, ждём паузу, чтобы не отправлять каждую букву. */
const PAUSE = 600;
const RETRY = 5000;

/** Что мы знаем про один вариант и что ещё не отправили. */
type Slot = {
  place: Place;
  /** Версии, которые могут лежать в базе: подтверждённая и те, на которые ответ не пришёл. */
  known: string[];
  /** Последнее отправленное, без времени: оно одно не повод сохранять. */
  sent?: string;
  next?: { draft: Draft | null };
  timer?: ReturnType<typeof setTimeout>;
  busy?: Promise<void>;
  failed: boolean;
};

const slots = new Map<string, Slot>();
const listeners = new Set<() => void>();
const nothing: Record<string, Draft> = {};
let drafts: Record<string, Draft> | undefined;
/** Варианты, которые ушли вперёд на другом устройстве. */
let outdated: ReadonlySet<string> = new Set();
let lastRequest = 0;

const notify = () => listeners.forEach((listener) => listener());
const essence = (draft: Draft | null) => JSON.stringify(draft && { ...draft, startedAt: 0, seconds: 0, times: {} });

/** Свежие черновики из базы. Бросает ошибку, если базу спросить не вышло. */
export async function loadDrafts(): Promise<Record<string, Draft>> {
  const request = ++lastRequest;
  await sendDrafts();
  await moveOldDrafts().catch(() => {});
  const response = await fetch("/api/drafts", { cache: "no-store" });
  if (!response.ok) throw new Error(`Сервер ответил ${response.status}`);
  const saved = (await response.json()) as SavedDraft[];
  // Пока ждали, спросили ещё раз: тот ответ будет новее.
  if (request !== lastRequest && drafts) return drafts;
  const unsent: Record<string, Draft | undefined> = {};
  const found = new Map(saved.map((item) => [keyOf(item), item]));
  for (const key of new Set([...found.keys(), ...slots.keys()])) {
    const item = found.get(key);
    const slot = slots.get(key);
    if (slot && !outdated.has(key) && (slot.next || slot.busy)) {
      // Наше ещё не дошло, а оно новее.
      unsent[key] = drafts?.[key];
      continue;
    }
    if (item) slots.set(key, { place: placeOf(item), known: [item.version], sent: essence(item.draft), failed: false });
    else slots.delete(key);
  }
  const fresh = { ...Object.fromEntries(saved.map((item) => [keyOf(item), item.draft])), ...unsent };
  drafts = Object.fromEntries(Object.entries(fresh).filter((entry): entry is [string, Draft] => entry[1] !== undefined));
  outdated = new Set();
  notify();
  return drafts;
}

const placeOf = ({ subject, variant, mode }: Place): Place => ({ subject, variant, mode });

function slotFor(variant: Variant, mode: Mode): Slot {
  const key = draftKey(variant, mode);
  const slot = slots.get(key) ?? { place: { subject: variant.subject, variant: variant.number, mode }, known: [""], failed: false };
  slots.set(key, slot);
  return slot;
}

/** null — ответов больше нет, черновик не нужен. */
export function saveDraft(variant: Variant, mode: Mode, draft: Draft | null) {
  const slot = slotFor(variant, mode);
  if (essence(draft) === (slot.next ? essence(slot.next.draft) : (slot.sent ?? "null"))) return;
  slot.next = { draft };
  const { [keyOf(slot.place)]: old, ...rest } = drafts ?? {};
  drafts = draft ? { ...rest, [keyOf(slot.place)]: draft } : old ? rest : drafts;
  clearTimeout(slot.timer);
  slot.timer = setTimeout(() => void flush(slot), PAUSE);
  notify();
}

/** Отправляет всё несохранённое и ждёт ответа. */
export async function sendDrafts() {
  await Promise.all([...slots.values()].map(flush));
}

/** Отправляет один черновик. Запросы идут по одному. */
async function flush(slot: Slot): Promise<void> {
  clearTimeout(slot.timer);
  while (slot.busy) await slot.busy;
  if (!slot.next || outdated.has(keyOf(slot.place))) return;
  slot.busy = send(slot).finally(() => (slot.busy = undefined));
  await slot.busy;
  if (slot.next && !slot.failed) await flush(slot);
}

async function send(slot: Slot) {
  const { draft } = slot.next!;
  const change: DraftChange = { ...slot.place, known: slot.known, version: crypto.randomUUID(), draft };
  const before = slot.sent;
  slot.known = [...slot.known, change.version];
  slot.sent = essence(draft);
  slot.next = undefined;
  const status = await fetch("/api/drafts", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(change),
    // Запрос дойдёт, даже если сразу закрыть страницу.
    keepalive: true,
  }).then((response) => response.status, () => 0);
  if (status === 204) {
    slot.known = draft ? slot.known.slice(slot.known.indexOf(change.version)) : [""];
    slot.failed = false;
    return;
  }
  if (status === 409) {
    // Перед закрытием страницы запросы могли обогнать друг друга: важен только последний.
    if (slot.known.at(-1) !== change.version) return;
    outdated = new Set(outdated).add(keyOf(slot.place));
    notify();
    return;
  }
  slot.failed = true;
  slot.sent = before;
  slot.next ??= { draft };
  if (status === 0 || status >= 500) slot.timer = setTimeout(() => void flush(slot), RETRY);
}

/** Страницу прячут или закрывают: ждать паузу уже некогда. */
function flushAll() {
  for (const slot of slots.values()) {
    if (!slot.next || outdated.has(keyOf(slot.place))) continue;
    clearTimeout(slot.timer);
    void (slot.busy ? send(slot) : flush(slot));
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flushAll());
  window.addEventListener("pagehide", flushAll);
}

/** Уход ничего не испортит: всё записанное уже в базе или вот-вот дойдёт. */
export function isKept(variant: Variant, mode: Mode): boolean {
  const slot = slots.get(draftKey(variant, mode));
  return slot !== undefined && !slot.failed;
}

/**
 * Отправляет законченную попытку, черновик сервер удалит вместе с ней.
 * Сначала ещё раз сохраняем черновик: так узнаем, не продолжили ли вариант в другом месте.
 */
export async function finishDraft(variant: Variant, mode: Mode, post: (versions: string[]) => Promise<boolean>): Promise<boolean> {
  const key = draftKey(variant, mode);
  const slot = slotFor(variant, mode);
  const last = drafts?.[key];
  if (last) slot.next = { draft: last };
  await flush(slot);
  if (slot.failed || outdated.has(key)) return false;
  let saved = false;
  slot.busy = post(slot.known).then((result) => void (saved = result)).finally(() => (slot.busy = undefined));
  await slot.busy;
  if (saved) {
    slot.known = [""];
    slot.sent = undefined;
    // Пока отправляли, вариант могли начать заново.
    if (!slot.next && drafts?.[key]) {
      const { [key]: removed, ...rest } = drafts;
      drafts = removed ? rest : drafts;
      notify();
    }
  }
  return saved;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** initial — то, что прислал сервер вместе со страницей. */
export function useDrafts(initial: Record<string, Draft> = nothing): Record<string, Draft> {
  return useSyncExternalStore(subscribe, () => drafts ?? initial, () => initial);
}

export function useOutdated(variant: Variant, mode: Mode): boolean {
  return useSyncExternalStore(subscribe, () => outdated.has(draftKey(variant, mode)), () => false);
}

const OLD_KEY = "galochka-drafts-v1";

/** Раньше черновики лежали в браузере. Переносим их в базу, если там такого варианта ещё нет. */
async function moveOldDrafts() {
  const raw = localStorage.getItem(OLD_KEY);
  if (!raw) return;
  for (const [key, draft] of Object.entries(JSON.parse(raw) as Record<string, Draft>)) {
    const [subject, variant, mode] = key.split("/").slice(-3);
    const change = { subject, variant: Number(variant), mode, known: [""], version: crypto.randomUUID(), draft };
    const { status } = await fetch("/api/drafts", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change) });
    if (status === 401 || status >= 500) return;
  }
  localStorage.removeItem(OLD_KEY);
}

function everySecond(listener: () => void) {
  const timer = setInterval(listener, 1000);
  return () => clearInterval(timer);
}

/** Текущее время в секундах. Пока страница повторяет разметку сервера, его ещё нет, тогда 0. */
export function useNow(): number {
  return useSyncExternalStore(everySecond, () => Math.floor(Date.now() / 1000), () => 0);
}

const never = () => () => {};

/** false, пока страница повторяет разметку сервера и заглядывать в браузер рано. */
export function useInBrowser(): boolean {
  return useSyncExternalStore(never, () => true, () => false);
}
