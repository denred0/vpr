/** Подключение к Cloud.ru. Запросы в формате OpenAI, отдельная библиотека для этого не нужна. */

const address = "https://foundation-models.api.cloud.ru/v1";
export const defaultModel = "Qwen/Qwen3.6-35B-A3B";

/** Часть JSON Schema, которой хватает для наших ответов. */
export type Schema =
  | { type: "string"; enum?: readonly string[] }
  | { type: "boolean" }
  | { type: "integer" }
  | { type: "array"; items: Schema }
  | { type: "object"; properties: Record<string, Schema>; required: string[]; additionalProperties: false };

export type Answer = { value: unknown; rubles: number };
export type Ask = (instruction: string, message: string, schema: Schema) => Promise<Answer>;

type Model = { id: string; metadata: { provider: string; prompt_tokens_cost: number; generated_tokens_cost: number } };

/** Запрос не удался. Текст для журнала, ученику его не показываем. */
export class ModelError extends Error {}

export const askModel: Ask = async (instruction, message, schema) => {
  const key = process.env.CLOUDRU_API_KEY;
  if (!key) throw new ModelError("Нет ключа: впишите CLOUDRU_API_KEY в файл .env.local");
  const { id, metadata } = await internalModel(process.env.CLOUDRU_MODEL || defaultModel);

  const reply = (await request("/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: id,
      temperature: 0,
      max_completion_tokens: 1500,
      messages: [
        { role: "system", content: instruction },
        { role: "user", content: message },
      ],
      response_format: { type: "json_schema", json_schema: { name: "check", strict: true, schema } },
      // Рассуждения Qwen включены по умолчанию и оплачиваются как ответ.
      ...(id.startsWith("Qwen/") && { chat_template_kwargs: { enable_thinking: false } }),
    }),
  })) as {
    choices?: { message?: { content?: string | null } }[];
    usage?: { prompt_tokens: number; completion_tokens: number };
  };

  const { prompt_tokens: input = 0, completion_tokens: output = 0 } = reply.usage ?? {};
  return {
    value: readAnswer(reply.choices?.[0]?.message?.content, schema),
    // Дневная цена. Ночью дешевле, но в списке моделей ночной цены нет.
    rubles: (input * metadata.prompt_tokens_cost + output * metadata.generated_tokens_cost) / 1_000_000,
  };
};

let known: { models: Promise<Model[]>; until: number } | undefined;

/** Пропускает только модели на серверах самого Cloud.ru. Внешние отправили бы ответы детей за границу. */
async function internalModel(name: string): Promise<Model> {
  if (!known || known.until < Date.now()) {
    const models = request("/models").then((list) => (list as { data: Model[] }).data);
    known = { models, until: Date.now() + 60 * 60 * 1000 };
    models.catch(() => (known = undefined));
  }
  const model = (await known.models).find(({ id }) => id === name);
  if (!model) throw new ModelError(`Модели ${name} нет в списке Cloud.ru`);
  if (model.metadata.provider !== "cloud.ru") throw new ModelError(`Модель ${name} внешняя, запрос не отправлен`);
  return model;
}

const attempts = 3;

async function request(path: string, options?: RequestInit): Promise<unknown> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(address + path, { ...options, signal: AbortSignal.timeout(60_000) }).catch((error: Error) => error);
    if (!(response instanceof Error) && response.ok) return response.json();
    const passing = response instanceof Error || response.status === 429 || response.status >= 500;
    if (passing && attempt < attempts) {
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
      continue;
    }
    if (response instanceof Error) throw new ModelError(`Cloud.ru не отвечает: ${response.message}`);
    const reason = (await response.text()).slice(0, 300);
    // На неверный ключ Cloud.ru отвечает кодом 400, а не 401.
    throw new ModelError(/api key/i.test(reason) ? "Cloud.ru не принял ключ: проверьте CLOUDRU_API_KEY" : `Cloud.ru: ${response.status} ${reason}`);
  }
}

function readAnswer(content: string | null | undefined, schema: Schema): unknown {
  let value: unknown;
  try {
    value = JSON.parse(content ?? "");
  } catch {
    throw new ModelError("Модель ответила не в формате JSON");
  }
  if (!fits(value, schema)) throw new ModelError("Модель ответила не по форме");
  return value;
}

export function fits(value: unknown, schema: Schema): boolean {
  switch (schema.type) {
    case "string":
      return typeof value === "string" && (!schema.enum || schema.enum.includes(value));
    case "boolean":
      return typeof value === "boolean";
    case "integer":
      return Number.isInteger(value);
    case "array":
      return Array.isArray(value) && value.every((item) => fits(item, schema.items));
    case "object":
      return (
        typeof value === "object" &&
        value !== null &&
        schema.required.every((name) => fits((value as Record<string, unknown>)[name], schema.properties[name]))
      );
  }
}
