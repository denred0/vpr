import type { StaticImageData } from "next/image";
import english from "@/images/english.webp";
import math from "@/images/math.webp";
import reading from "@/images/reading.webp";
import russian from "@/images/russian.webp";
import world from "@/images/world.webp";

export type SubjectId = "matematika" | "russkiy" | "okruzhayushchiy-mir" | "chtenie" | "angliyskiy";

export type Subject = {
  id: SubjectId;
  name: string;
  image: StaticImageData;
  /** Пишут все четвёртые классы или предмет выбирает школа. */
  required: boolean;
  ready: boolean;
};

export type Grade = { number: number; ready: boolean };

export const grades: Grade[] = [
  { number: 4, ready: true },
  { number: 5, ready: false },
  { number: 6, ready: false },
  { number: 7, ready: false },
  { number: 8, ready: false },
];

export const subjects: Subject[] = [
  { id: "matematika", name: "Математика", image: math, required: true, ready: true },
  { id: "russkiy", name: "Русский язык", image: russian, required: true, ready: true },
  { id: "okruzhayushchiy-mir", name: "Окружающий мир", image: world, required: false, ready: false },
  { id: "chtenie", name: "Литературное чтение", image: reading, required: false, ready: false },
  { id: "angliyskiy", name: "Английский язык", image: english, required: false, ready: false },
];

export function findSubject(id: string): Subject | undefined {
  return subjects.find((subject) => subject.id === id);
}
