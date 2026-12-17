// Озвучивает диктанты голосом SaluteSpeech (Cloud.ru). Готовые файлы не трогает: чтобы записать заново, удалите их.
// Нужен ffmpeg. Запуск: node --env-file=.env.local scripts/make-audio.mts
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { variants } from "../src/data/variants.ts";

const address = "wss://foundation-models.api.cloud.ru/v1/realtime";
const voice = "Bab-Debate";
const rate = 24000;
/** По предложениям учитель читает медленнее. */
const slow = 0.85;
/** Тишина между предложениями, когда диктант читают целиком: четверть секунды, по два байта на отсчёт. */
const pause = Buffer.alloc((rate / 4) * 2);

type Event = { type: string; delta?: string; response?: { status: string }; error?: { message: string } };

function speak(text: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(address, { headers: { Authorization: `Bearer ${process.env.CLOUDRU_API_KEY}` } } as unknown as string[]);
    const timer = setTimeout(() => fail("нет ответа за минуту"), 60_000);
    const sound: Buffer[] = [];
    const fail = (reason: string) => {
      clearTimeout(timer);
      socket.close();
      reject(new Error(`Озвучка не удалась: ${reason}`));
    };
    socket.onerror = () => fail("нет связи или не подошёл ключ");
    socket.onopen = () =>
      socket.send(
        JSON.stringify({
          type: "response.create",
          model: "GigaChat/SaluteSpeech",
          response: {
            output_modalities: ["audio"],
            audio: { output: { format: { type: "audio/pcm", rate }, voice, speed: 1 } },
            input: [{ type: "message", role: "user", content: [{ type: "input_text", text }] }],
          },
        }),
      );
    socket.onmessage = ({ data }) => {
      const event = JSON.parse(String(data)) as Event;
      if (event.type === "response.output_audio.delta") sound.push(Buffer.from(event.delta!, "base64"));
      else if (event.type === "error") fail(event.error?.message ?? "ошибка без описания");
      else if (event.type === "response.done") {
        if (event.response?.status !== "completed") return fail(`ответ со статусом ${event.response?.status}`);
        clearTimeout(timer);
        socket.close();
        resolve(Buffer.concat(sound));
      }
    };
  });
}

/** Когда служба перегружена, она отвечает ошибкой. Ждём и пробуем ещё, каждый раз дольше. */
async function speakSurely(text: string, attempt = 1): Promise<Buffer> {
  try {
    return await speak(text);
  } catch (error) {
    if (attempt === 8) throw error;
    await new Promise((resolve) => setTimeout(resolve, attempt * 5000));
    return speakSurely(text, attempt + 1);
  }
}

function save(sound: Buffer, file: string, tempo: number) {
  const { status, stderr } = spawnSync(
    "ffmpeg",
    ["-loglevel", "error", "-y", "-f", "s16le", "-ar", String(rate), "-ac", "1", "-i", "-", "-af", `atempo=${tempo}`, "-b:a", "64k", file],
    { input: sound },
  );
  if (status !== 0) throw new Error(`ffmpeg: ${stderr}`);
}

for (const task of variants.flatMap((variant) => variant.tasks)) {
  if (task.kind !== "dictation") continue;
  const folder = `public${task.audio}`;
  mkdirSync(folder, { recursive: true });
  const sentences = [`${task.title}.`, ...task.sentences];
  const whole = `${folder}/text.mp3`;
  const pieces: Buffer[] = [];
  for (const [index, text] of sentences.entries()) {
    const file = `${folder}/${index}.mp3`;
    if (existsSync(file) && existsSync(whole)) continue;
    const sound = await speakSurely(text);
    pieces.push(sound, pause);
    if (!existsSync(file)) save(sound, file, slow);
  }
  // Длинный текст служба часто не дочитывает, поэтому весь диктант собираем из тех же предложений.
  if (existsSync(whole)) continue;
  save(Buffer.concat(pieces), whole, 1);
  console.log(`${whole}: ${(pieces.reduce((sum, piece) => sum + piece.length, 0) / 2 / rate).toFixed(1)} с`);
}
