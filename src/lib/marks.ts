import type { SubjectId } from "../data/catalog";

/** С какого балла ставят каждую оценку. */
export type Scale = { mark: number; from: number }[];

/** Перевод баллов ВПР за 4 класс в оценку. Есть только там, где мы нашли источник, см. README. */
export const markScales: Partial<Record<SubjectId, Scale>> = {
  matematika: [{ mark: 2, from: 0 }, { mark: 3, from: 5 }, { mark: 4, from: 9 }, { mark: 5, from: 14 }],
  russkiy: [{ mark: 2, from: 0 }, { mark: 3, from: 13 }, { mark: 4, from: 23 }, { mark: 5, from: 32 }],
  "okruzhayushchiy-mir": [{ mark: 2, from: 0 }, { mark: 3, from: 14 }, { mark: 4, from: 19 }, { mark: 5, from: 25 }],
  chtenie: [{ mark: 2, from: 0 }, { mark: 3, from: 6 }, { mark: 4, from: 11 }, { mark: 5, from: 16 }],
  angliyskiy: [{ mark: 2, from: 0 }, { mark: 3, from: 10 }, { mark: 4, from: 15 }, { mark: 5, from: 22 }],
};

export function markOf(points: number, scale: Scale): { current: Scale[number]; next?: Scale[number] } {
  const index = scale.findLastIndex(({ from }) => points >= from);
  return { current: scale[index], next: scale[index + 1] };
}

/** Цвет доли верных ответов там, где оценок нет: та же шкала, что у оценок, от 2 до 5. */
export function toneOf(percent: number): number {
  if (percent >= 80) return 5;
  if (percent >= 60) return 4;
  return percent >= 40 ? 3 : 2;
}

const rules = new Intl.PluralRules("ru");

/** Число со словом в нужной форме: plural(2, "балл", "балла", "баллов") даёт «2 балла». */
export function plural(count: number, one: string, few: string, many: string): string {
  const form = rules.select(count);
  return `${count} ${form === "one" ? one : form === "few" ? few : many}`;
}
