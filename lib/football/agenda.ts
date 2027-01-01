import { competitionLine, dateParts, venueLine } from "./fixture";
import type { Fixture } from "./types";

/**
 * O jogo na agenda do torcedor: o arquivo .ics (agenda do iPhone, Outlook) e o
 * endereço que abre o Google Agenda já preenchido. Tudo puro, sem rede.
 */

/** Tempo reservado na agenda: os 90 minutos, o intervalo e os acréscimos. */
const DURATION_MS = 2 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** "20270116T210000Z", o instante no formato do iCalendar. */
const instant = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");

/** "20270116": o dia do jogo em Brasília (UTC-3, sem horário de verão). */
const dayOnly = (ms: number) => instant(ms - 3 * 60 * 60 * 1000).slice(0, 8);

interface Entry {
  title: string;
  place: string;
  details: string;
  /** Início e fim. Só o dia, sem hora, quando o horário ainda não saiu. */
  start: string;
  end: string;
  allDay: boolean;
}

function toEntry(fixture: Fixture, siteUrl: string): Entry {
  const kickoff = Date.parse(fixture.kickoff);
  const allDay = Boolean(fixture.timeTbd);
  return {
    title: `${fixture.home.name} × ${fixture.away.name}`,
    place: venueLine(fixture),
    details: `${competitionLine(fixture)}\n${siteUrl}/jogo/${fixture.id}`,
    start: allDay ? dayOnly(kickoff) : instant(kickoff),
    end: allDay ? dayOnly(kickoff + DAY_MS) : instant(kickoff + DURATION_MS),
    allDay,
  };
}

/** Vírgula, ponto e vírgula, barra e quebra de linha têm significado próprio no formato. */
const escape = (text: string) => text.replace(/([\\,;])/g, "\\$1").replace(/\n/g, "\\n");

/** O formato pede linhas de até 75 bytes; a continuação começa com um espaço. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let current = "";
  for (const char of line) {
    if (encoder.encode(current + char).length > 73) {
      lines.push(current);
      current = "";
    }
    current += char;
  }
  return [...lines, current].join("\r\n ");
}

export function matchIcs(fixture: Fixture, siteUrl: string, now = Date.now()): string {
  const entry = toEntry(fixture, siteUrl);
  const kind = entry.allDay ? ";VALUE=DATE" : "";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Central do Belo//Calendario//PT-BR",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:jogo-${fixture.id}@${new URL(siteUrl).hostname}`,
    `DTSTAMP:${instant(now)}`,
    `DTSTART${kind}:${entry.start}`,
    `DTEND${kind}:${entry.end}`,
    `SUMMARY:${escape(entry.title)}`,
    ...(entry.place ? [`LOCATION:${escape(entry.place)}`] : []),
    `DESCRIPTION:${escape(entry.details)}`,
    `URL:${siteUrl}/jogo/${fixture.id}`,
    // Lembrete uma hora antes do apito.
    ...(entry.allDay
      ? []
      : ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${escape(entry.title)}`, "TRIGGER:-PT1H", "END:VALARM"]),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}

/** "botafogo-pb-x-nacional-de-patos-16-01.ics" */
export function matchIcsName(fixture: Fixture): string {
  const slug = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
  const { day } = dateParts(fixture.kickoff);
  return `${slug(fixture.home.name)}-x-${slug(fixture.away.name)}-dia-${day}.ics`;
}

export function googleCalendarUrl(fixture: Fixture, siteUrl: string): string {
  const entry = toEntry(fixture, siteUrl);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: entry.title,
    dates: `${entry.start}/${entry.end}`,
    details: entry.details,
    ...(entry.place && { location: entry.place }),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
