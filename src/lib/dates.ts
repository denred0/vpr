const day = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Moscow" });
const moment = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Moscow" });

/** «17 декабря 2026», по московскому времени. */
export const formatDay = (date: string) => day.format(new Date(date)).replace(/\s*г\.$/, "");
/** «17 декабря, 12:30», по московскому времени. */
export const formatMoment = (date: string) => moment.format(new Date(date)).replace(" в ", ", ");
