/** Неразрывные пробелы вокруг знаков, чтобы пример не рвался между строками. «3-е» тоже не рвём. */
export function keepTogether(text: string): string {
  return text.replace(/ ([·−+:]) /g, "\u00a0$1\u00a0").replace(/(\d)-(?=[а-яё])/g, "$1\u2060-\u2060");
}
