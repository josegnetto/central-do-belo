import type { Metadata } from "next";
import { Camera, Globe, Link2, MessageCircle, Search, Smartphone, ThumbsUp, User, type LucideIcon } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import {
  Card,
  Columns,
  Crowd,
  Health,
  OutOfTen,
  Ranking,
  crowdText,
  num,
  plural,
  time,
} from "@/components/admin/relatorio/charts";
import { requireAdminUser } from "@/lib/auth";
import { getReport, type Ranking as Counts, type Report } from "@/lib/relatorio/data";

export const metadata: Metadata = { title: "Relatório" };

type Traffic = NonNullable<Report["traffic"]>;

/** O que cada origem quer dizer, para quem não é da área. */
const SOURCE_INFO: Record<string, { Icon: LucideIcon; hint: string }> = {
  Direto: { Icon: Link2, hint: "Digitou o endereço ou tocou num link, como os do WhatsApp." },
  Instagram: { Icon: Camera, hint: "Tocou no link da bio, de um story ou de uma mensagem." },
  Google: { Icon: Search, hint: "Pesquisou e achou o site." },
  Facebook: { Icon: ThumbsUp, hint: "Tocou num link de lá." },
  WhatsApp: { Icon: MessageCircle, hint: "Tocou num link recebido na conversa." },
  Bing: { Icon: Search, hint: "Pesquisou no buscador da Microsoft." },
};

const total = (rows: Counts) => rows.reduce((n, [, count]) => n + count, 0);
const share = (rows: Counts, name: string) => (rows.find(([n]) => n === name)?.[1] ?? 0) / Math.max(1, total(rows));
/** Com pouca gente na semana anterior, a porcentagem dispara e não diz nada. */
const ENOUGH = 50;

function comparison(now: number, past: number): string {
  if (past < ENOUGH) return "Ainda é cedo para comparar com a semana anterior.";
  const change = Math.round((now / past - 1) * 100);
  if (Math.abs(change) < 5) return "Ficou igual à semana anterior.";
  return `São ${num(Math.abs(change))}% ${change > 0 ? "a mais" : "a menos"} que na semana anterior.`;
}

/** Até três dicas, da que mais ajuda para a que menos ajuda. */
function tips({ traffic, posts, photos, squad }: Report): { title: string; text: string }[] {
  const list: { title: string; text: string }[] = [];
  if (!posts) list.push({ title: "Publique uma matéria", text: "Nenhuma saiu nesta semana. Novidade é o que faz o torcedor voltar." });
  if (traffic && share(traffic.sources, "Instagram") >= 0.2) {
    list.push({
      title: "Poste o link no Instagram",
      text: `${num(share(traffic.sources, "Instagram") * 100)}% das pessoas chegaram por lá. Cada matéria merece um story com link.`,
    });
  } else if (traffic && traffic.visits > 0) {
    list.push({ title: "Divulgue no Instagram", text: "Pouca gente está vindo de lá. Um story com link já ajuda." });
  }
  if (photos < squad) list.push({ title: "Complete as fotos do elenco", text: `Faltam ${squad - photos} de ${squad}.` });
  if (traffic?.errors) list.push({ title: "Avise quem cuida do site", text: `Ele falhou ${plural(traffic.errors, "vez", "vezes")} nesta semana.` });
  return list.slice(0, 3);
}

function Chapter({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold text-ink md:text-3xl">
        {title}
        <span className="text-accent">.</span>
      </h2>
      <p className="mt-1 text-base text-muted">{text}</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">{children}</div>
    </section>
  );
}

function BigNumber({ value, label, text }: { value: number; label: string; text: string }) {
  return (
    <div>
      <p className="font-display text-6xl font-black tabular-nums leading-none text-ink">{num(value)}</p>
      <p className="mt-2 text-lg font-bold text-ink">{label}</p>
      <p className="mt-1 text-sm text-ink-soft">{text}</p>
    </div>
  );
}

function Movement({ traffic, now }: { traffic: Traffic; now: number }) {
  const best = traffic.days.reduce((a, b) => (b.visits > a.visits ? b : a));
  const busiest = traffic.hours.reduce((a, b) => (b.views > a.views ? b : a));
  const hour = (at: number) => `${Number(time(at, { hour: "2-digit", hour12: false }))}h`;
  return (
    <Chapter title="Movimento" text="Quanta gente passa pelo site e em que momento.">
      <Card
        title="Como está agora?"
        answer={crowdText(traffic.online)}
        help="quanto mais degraus vermelhos, mais movimento. O número embaixo é quantas páginas foram abertas em meia hora."
      >
        <p className="mb-5 flex items-baseline gap-3">
          <span className="font-display text-5xl font-black tabular-nums leading-none text-ink">{num(traffic.online)}</span>
          <span className="text-sm text-ink-soft">
            {traffic.online === 1 ? "página aberta" : "páginas abertas"} nos últimos 30 minutos
          </span>
        </p>
        <Crowd views={traffic.online} />
      </Card>

      <Card
        title="Em que dia veio mais gente?"
        answer={
          best.visits ? (
            <>
              <strong className="capitalize text-ink">{time(best.at, { weekday: "long" })}</strong>, com{" "}
              {plural(best.visits, "visita", "visitas")}.
            </>
          ) : (
            "Ainda não houve visitas."
          )
        }
        help="cada barra é um dia, e o número em cima são as visitas. A vermelha é o dia mais cheio. Hoje ainda vai crescer."
      >
        <Columns
          unit="visitas"
          rows={traffic.days.map(({ at, visits }, i) => ({
            key: at,
            value: visits,
            label: i === 6 ? "Hoje" : time(at, { weekday: "short" }).replace(".", ""),
          }))}
        />
      </Card>

      <Card
        wide
        title="A que horas o torcedor entra?"
        answer={
          busiest.views ? (
            <>
              Nas últimas 24 horas, o pico foi às <strong className="text-ink">{hour(busiest.at)}</strong>. Se o pico se
              repetir nos próximos dias, é uma boa hora para postar.
            </>
          ) : (
            "Nenhuma página aberta nas últimas 24 horas."
          )
        }
        help={`cada barra é uma hora, da mais antiga (esquerda) até agora, ${time(now, { hour: "2-digit", minute: "2-digit" })} (direita). A vermelha é a hora com mais páginas abertas.`}
      >
        <Columns
          unit="páginas abertas"
          rows={traffic.hours.map(({ at, views }, i) => ({
            key: at,
            value: views,
            label: i === 23 ? "agora" : hour(at),
            showLabel: i === 23 || (i % 4 === 0 && i < 22),
          }))}
        />
      </Card>
    </Chapter>
  );
}

function Crowds({ traffic }: { traffic: Traffic }) {
  const people = total(traffic.sources);
  const phone = Math.round(share(traffic.devices, "Celular") * 10);
  const brazil = Math.round(share(traffic.countries, "Brasil") * 10);
  const [first] = traffic.sources;
  return (
    <Chapter title="Quem visita" text="De onde o torcedor vem e o que ele procura.">
      <Card
        title="Como as pessoas chegam?"
        answer={first ? `O caminho mais usado é: ${first[0]}.` : "Ainda não há dados nesta semana."}
        help="a barra mais comprida é o caminho por onde mais gente chega. Todas somadas dão 100%."
      >
        <Ranking
          rows={traffic.sources.slice(0, 5).map(([name, value]) => ({
            name,
            value,
            shown: `${num((value / people) * 100)}%`,
            Icon: SOURCE_INFO[name]?.Icon ?? Globe,
            hint: SOURCE_INFO[name]?.hint ?? "Tocou num link deste site.",
          }))}
        />
      </Card>

      <Card
        title="O que elas mais abrem?"
        answer={traffic.pages[0] ? `A campeã da semana é: ${traffic.pages[0][0]}.` : "Ainda não há dados nesta semana."}
        help="é um ranking. O número à direita é quantas vezes a página foi aberta na semana."
      >
        <Ranking
          rows={traffic.pages.slice(0, 6).map(([name, value]) => ({ name, value, shown: plural(value, "vez", "vezes") }))}
        />
      </Card>

      <Card
        title="Celular ou computador?"
        answer={
          <>
            <strong className="text-ink">{phone} de cada 10</strong> páginas são abertas no celular.
          </>
        }
        help="os celulares vermelhos são quem usa celular. Os apagados são computador ou tablet."
      >
        <OutOfTen count={phone} Icon={Smartphone} label={`${phone} de cada 10 no celular`} />
      </Card>

      <Card
        title="São do Brasil?"
        answer={
          <>
            <strong className="text-ink">{brazil} de cada 10</strong> páginas são abertas no Brasil.
          </>
        }
        help="os bonecos vermelhos estão no Brasil. Os apagados estão fora, e parte deles pode ser robô, não torcedor."
      >
        <OutOfTen count={brazil} Icon={User} label={`${brazil} de cada 10 no Brasil`} />
      </Card>
    </Chapter>
  );
}

function SiteHealth({ traffic }: { traffic: Traffic }) {
  const failed = `Falhou ${plural(traffic.errors, "vez", "vezes")} nesta semana.${
    traffic.lastError ? ` A última foi em ${time(traffic.lastError, { day: "numeric", month: "long" })}, por volta das ${time(traffic.lastError, { hour: "numeric", hour12: false })}h.` : ""
  }`;
  const { vitals } = traffic;
  const seconds = (vitals?.largestContentfulPaintP75 ?? 0) / 1e6;
  const used = (traffic.peak / 100_000) * 100;
  return (
    <Chapter title="Saúde do site" text="Como num exame: a carinha diz se está tudo bem.">
      <Card
        wide
        title="O site está bem?"
        help="a bolinha branca mostra onde o site está. Na parte verde, está bom. No meio, dá para melhorar. Na vermelha, precisa de cuidado."
      >
        <ul className="grid gap-x-12 gap-y-9 md:grid-cols-2">
          {vitals ? (
            <>
              <Health
                question="Abre rápido?"
                value={seconds}
                good={2.5}
                bad={4}
                texts={[
                  `A página aparece em até ${num(seconds, 1)} segundos para a maioria.`,
                  `A página leva até ${num(seconds, 1)} segundos para aparecer. O ideal é até 2,5.`,
                  `A página leva até ${num(seconds, 1)} segundos para aparecer, e muita gente desiste antes.`,
                ]}
              />
              <Health
                question="Responde quando a pessoa toca?"
                value={vitals.interactionToNextPaintP75 / 1000}
                good={200}
                bad={500}
                texts={["Na hora: tocou, respondeu.", "Demora um pouquinho depois do toque.", "Parece travado depois do toque."]}
              />
            </>
          ) : null}
          <Health
            question="Deu erro para alguém?"
            value={traffic.errors}
            good={0.5}
            bad={20}
            texts={["Nenhum erro nesta semana.", failed, failed]}
          />
          <Health
            question="Aguenta mais gente?"
            value={used}
            good={60}
            bad={85}
            texts={[
              `Sobra espaço: o dia mais cheio usou ${num(Math.max(1, used))}% do que o plano gratuito permite.`,
              `O dia mais cheio já usou ${num(used)}% do que o plano gratuito permite.`,
              `O dia mais cheio usou ${num(used)}% do plano gratuito. É hora de pensar no plano pago.`,
            ]}
          />
          <Health
            question="O servidor trabalha folgado?"
            value={traffic.cpuTypical}
            good={10}
            bad={50}
            texts={[
              "Nas últimas 24 horas, cada pedido deu pouco trabalho ao servidor.",
              "Nas últimas 24 horas, cada pedido deu mais trabalho do que o plano gratuito prevê. Em dia de muito movimento, pode falhar.",
              "Nas últimas 24 horas, cada pedido deu trabalho demais para o plano gratuito. Pode falhar em dia de jogo.",
            ]}
          />
          {vitals ? (
            <Health
              question="A tela fica parada enquanto carrega?"
              value={vitals.cumulativeLayoutShiftP75}
              good={0.1}
              bad={0.25}
              texts={["Sim, nada pula de lugar.", "Algumas coisas pulam de lugar.", "Muita coisa pula de lugar e atrapalha o toque."]}
            />
          ) : null}
        </ul>
      </Card>
    </Chapter>
  );
}

function Fans({ games, posts, photos, squad, lastPost }: Report) {
  const voted = games.filter(([, votes]) => votes > 0);
  const done = squad ? photos / squad : 0;
  return (
    <Chapter title="Torcida e conteúdo" text="O que o torcedor fez e o que vocês publicaram.">
      <Card
        title="A torcida está montando o time?"
        answer={
          voted.length
            ? `${plural(total(voted), "escalação enviada", "escalações enviadas")} nos jogos mais próximos.`
            : "Ninguém enviou escalação ainda. Chame a torcida no Instagram!"
        }
        help={voted.length ? "cada linha é um jogo. O número é quantos torcedores montaram o time." : "quando alguém montar o time, o jogo aparece aqui com o número de torcedores."}
      >
        {voted.length ? (
          <Ranking rows={voted.map(([name, value]) => ({ name, value, shown: plural(value, "voto", "votos") }))} />
        ) : (
          <div className="opacity-60">
            <OutOfTen count={0} Icon={User} label="Nenhum voto" />
          </div>
        )}
      </Card>
      <Card
        title="O site está em dia?"
        answer={
          posts
            ? `${plural(posts, "matéria publicada", "matérias publicadas")} nesta semana.`
            : `Nenhuma matéria nesta semana.${lastPost ? ` A última foi em ${time(Date.parse(lastPost), { day: "numeric", month: "long" })}.` : ""}`
        }
        help="a barra cheia quer dizer que todos os jogadores do elenco têm foto."
      >
        <p className="flex items-baseline justify-between gap-3">
          <span className="font-semibold text-ink">Fotos do elenco</span>
          <span className="font-bold tabular-nums text-ink">
            {num(photos)} de {num(squad)}
          </span>
        </p>
        <span aria-hidden className="mt-2 block h-5 rounded-full bg-white/10">
          <span
            className="block h-full rounded-full bg-accent"
            style={{ width: `${done * 100}%` }}
          />
        </span>
        <p className="mt-2 text-sm text-ink-soft">
          {squad && photos === squad ? "Completo! Todos têm foto." : `Faltam ${num(squad - photos)}.`}
        </p>
      </Card>
    </Chapter>
  );
}

/** O que fazer enquanto a chave de leitura não está no servidor. */
function MissingToken({ diagnosis }: { diagnosis: Report["diagnosis"] }) {
  return (
    <section className="mt-6 border border-line bg-paper p-5 text-sm text-ink-soft">
      <h2 className="text-lg font-bold text-ink">Falta a chave para ler os acessos</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5">
        <li>
          Na Cloudflare, em <strong className="text-ink">My Profile → API Tokens → Create Token → Custom token</strong>,
          dê só as permissões de leitura <strong className="text-ink">Account Analytics</strong> e{" "}
          <strong className="text-ink">Zone Analytics</strong>.
        </li>
        <li>
          No projeto do site, em <strong className="text-ink">Settings → Variables and Secrets → Add</strong>, crie um{" "}
          <strong className="text-ink">Secret</strong> chamado <code className="text-ink">CF_ANALYTICS_TOKEN</code> com
          esse valor e salve.
        </li>
        <li>Recarregue esta página.</li>
      </ol>
      {diagnosis ? (
        <p className="mt-4 break-words border-t border-line pt-3 text-xs text-muted">
          Diagnóstico: CF_ANALYTICS_TOKEN {diagnosis.empty ? "chegou vazio" : "não chegou ao site"}. Chaves recebidas (só
          os nomes): {diagnosis.names.join(", ") || "nenhuma"}.
        </p>
      ) : null}
    </section>
  );
}

export default async function AdminRelatorioPage() {
  const user = await requireAdminUser();
  const report = await getReport();
  const { week, traffic } = report;
  const advice = tips(report);

  return (
    <AdminShell email={user.email}>
      <h1 className="text-3xl font-bold text-ink">Relatório</h1>
      <AutoRefresh updatedAt={time(week.to, { hour: "2-digit", minute: "2-digit" })} />

      {report.missingToken ? <MissingToken diagnosis={report.diagnosis} /> : null}
      {report.error ? (
        <p role="alert" className="mt-6 border border-accent p-4 text-sm text-ink">
          A Cloudflare não respondeu com os acessos ({report.error}). Confira a chave CF_ANALYTICS_TOKEN ou tente de novo.
        </p>
      ) : null}

      {traffic ? (
        <section className="mt-6 border border-line bg-paper p-5 md:p-8">
          <h2 className="text-xl font-bold text-ink">
            A semana em dois números
            <span className="block text-sm font-normal text-muted">
              De {time(week.from, { day: "numeric", month: "long" })} até agora
            </span>
          </h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-2">
            <BigNumber
              value={traffic.visits}
              label={traffic.visits === 1 ? "visita" : "visitas"}
              text={`Cada vez que alguém entrou no site. ${comparison(traffic.visits, traffic.pastVisits)}`}
            />
            <BigNumber
              value={traffic.views}
              label={traffic.views === 1 ? "página aberta" : "páginas abertas"}
              text={
                traffic.visits
                  ? `Tudo o que essas pessoas abriram: em média, ${num(traffic.views / traffic.visits, 1)} por visita.`
                  : "Tudo o que essas pessoas abriram."
              }
            />
          </div>
        </section>
      ) : null}

      {advice.length ? (
        <section className="mt-4 border border-line bg-paper p-5 md:p-8">
          <h2 className="text-xl font-bold text-ink">O que fazer agora</h2>
          <ol className="mt-5 grid gap-6 md:auto-cols-fr md:grid-flow-col">
            {advice.map(({ title, text }, i) => (
              <li key={title} className="flex gap-3">
                <span
                  aria-hidden
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-deep font-display text-sm font-bold text-white"
                >
                  {i + 1}
                </span>
                <span>
                  <span className="block font-bold text-ink">{title}</span>
                  <span className="mt-0.5 block text-sm text-ink-soft">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {traffic ? (
        <>
          <Movement traffic={traffic} now={week.to} />
          <Crowds traffic={traffic} />
          <SiteHealth traffic={traffic} />
        </>
      ) : null}
      <Fans {...report} />
    </AdminShell>
  );
}
