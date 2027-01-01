// Fuso horário do site: Brasília, sempre explícito — nunca depende do fuso
// padrão do servidor/ambiente (que muda conforme a hospedagem: Vercel,
// Cloudflare Workers, a máquina local de quem está desenvolvendo, etc.).
// Brasil não observa horário de verão desde 2019, então o offset é fixo.
export const APP_TIME_ZONE = "America/Sao_Paulo";
const SAO_PAULO_UTC_OFFSET_MINUTES = 3 * 60;

// Os formatadores são criados uma vez só, aqui fora das funções. Criar um a
// cada data custa ~0,15 ms: numa lista com a temporada inteira isso passava de
// 50 ms, e o plano gratuito da Cloudflare dá 10 ms de processamento por visita.
const longDate = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: APP_TIME_ZONE,
});
const shortDateTime = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: APP_TIME_ZONE,
  hourCycle: "h23",
});
const brasiliaParts = new Intl.DateTimeFormat("en-US", {
  timeZone: APP_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatDate(iso: string): string {
  return longDate.format(new Date(iso));
}

/**
 * "há 12 min", "há 3 h", "ontem", "há 4 dias" — e a data cheia quando passa de
 * uma semana. É o sinal de frescor que todo portal de notícia usa: entre duas
 * manchetes, o leitor decide o que ler pelo quão recente é.
 *
 * Renderizado no servidor, então acompanha o `revalidate` da página (60s na
 * home). Não é um relógio ao vivo, e não precisa ser.
 */
export function formatRelativeTime(iso: string, now: Date = new Date()): string {
  const then = new Date(iso);
  const diffMs = now.getTime() - then.getTime();
  const minutes = Math.floor(diffMs / 60_000);

  // Datas futuras (publicação agendada que acabou de entrar no ar) não viram
  // "há -3 min": tratamos como agora.
  if (minutes < 1) return "agora";
  if (minutes < 60) return `há ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} h`;

  // O corte do "ontem" é por dia do calendário em Brasília, não por 24h
  // corridas: publicado 23h de ontem e lido 8h de hoje é "ontem", não "há 9 h".
  const dayKey = (d: Date) => {
    const p = getSaoPauloParts(d);
    return `${p.year}-${p.month}-${p.day}`;
  };
  const days = Math.floor(
    (Date.parse(`${dayKey(now)}T00:00:00Z`) - Date.parse(`${dayKey(then)}T00:00:00Z`)) / 86_400_000,
  );

  if (days <= 1) return "ontem";
  if (days < 7) return `há ${days} dias`;
  return formatDate(iso);
}

export function formatDateTime(iso: string): string {
  return shortDateTime.format(new Date(iso));
}

function getSaoPauloParts(date: Date) {
  const parts = brasiliaParts.formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

// Componentes do instante `iso` já convertidos para o horário de Brasília,
// no formato aceito por <input type="datetime-local">. Usado para popular o
// campo de agendamento ao editar uma publicação.
export function formatDateTimeLocal(iso: string | null): string {
  if (!iso) return "";
  const { year, month, day, hour, minute } = getSaoPauloParts(new Date(iso));
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

// Converte um valor de <input type="datetime-local"> (ex.: "2026-07-20T15:00"),
// sempre interpretado como horário de Brasília, para um ISO string em UTC —
// pronto para salvar em `published_at`. Não depende do fuso do navegador nem
// do servidor: dois admins em fusos diferentes agendando "15:00" agendam
// para o mesmo instante.
export function saoPauloLocalToUtcIso(localValue: string): string | null {
  if (!localValue) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(localValue);
  if (!match) return null;

  const [, year, month, day, hour, minute] = match;
  const utcMs =
    Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute)) +
    SAO_PAULO_UTC_OFFSET_MINUTES * 60 * 1000;

  return new Date(utcMs).toISOString();
}
