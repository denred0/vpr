import type { WorldTask } from "@/data/variants";
import { FormScore } from "./EnglishAnswer";
import { checkBody, checkMap, isWorldAnswered } from "@/lib/world";

/** Чего не хватает до полного балла. Остальное видно в самих полях. */
export function WorldFeedback({ task, answer }: { task: WorldTask; answer: string }) {
  if (!isWorldAnswered(task, answer)) return null;
  switch (task.kind) {
    case "map": {
      const { named, placed } = checkMap(task, answer);
      const [what, other] = task.zone ? ["Природная зона названа", "Это другая природная зона. Нужная на карте обведена."] : ["Материк назван", "Это другой материк. Нужный на карте зелёный."];
      if (named) return <p>{what} верно, но буква А стоит не там. Нужное место на карте выделено. Балл дают за название и букву вместе.</p>;
      return <p>{placed ? "Буква А стоит верно, а название другое. Балл дают за название и букву вместе." : other}</p>;
    }
    case "body":
      return <p>Верно показано: {checkBody(task, answer).filter(Boolean).length} из {task.parts.length}. За два верных места дают 1 балл, за три 2. Верные места подписаны зелёным.</p>;
    case "form":
      return <FormScore task={task} answer={answer} />;
    case "region":
      return <p>Такого названия нет в списке регионов России. Проверь, целиком ли оно записано и нет ли в нём ошибок.</p>;
    default:
      return null;
  }
}
