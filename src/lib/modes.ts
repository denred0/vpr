/** practice — проверка после каждого задания, exam — на время, ответы в конце. */
export type Mode = "practice" | "exam";

export const modeSlugs: Record<Mode, string> = { practice: "trenirovka", exam: "proba" };

export function modeFromSlug(slug: string): Mode | undefined {
  return (Object.keys(modeSlugs) as Mode[]).find((mode) => modeSlugs[mode] === slug);
}
