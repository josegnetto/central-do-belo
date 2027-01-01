import { ChampionPanel } from "@/components/football/ChampionPanel";
import { isBotafogo, type Fixture, type Standings } from "@/lib/football";
import { campaignOf, campaignOfRow } from "@/lib/football/campaign";

/** Até onde o Belo foi numa edição que outro ganhou: a colocação na última fase que ele jogou. */
function lastStageOfBelo({ rows, stages = [] }: Standings): string | null {
  const find = (list: Standings["rows"]) => list.find((row) => isBotafogo(row.team))?.position;
  const stage = stages.findLast((s) => find(s.rows));
  if (stage) return `O Belo terminou em ${find(stage.rows)}º no ${stage.name.replace(" · ", ", ")}`;
  const position = find(rows);
  return position ? `O Belo terminou em ${position}º lugar` : null;
}

/** O painel do campeão de uma edição encerrada; nada, se a fonte ainda não disse quem ganhou. */
export function Champion({ standings, matches }: { standings: Standings; matches: Fixture[] }) {
  const { competition, rows, stages = [] } = standings;
  const champion = [...rows, ...stages.flatMap((stage) => stage.rows)].find(
    (row) => row.team.name === standings.champion,
  )?.team;
  if (!champion) return null;

  // Na virada do ano a lista de jogos passa a ter só a temporada nova: aí vale a linha da tabela.
  const own = rows.find((row) => isBotafogo(row.team));
  const campaign = matches.length > 0 ? campaignOf(matches) : own ? campaignOfRow(own) : null;
  if (!campaign || campaign.played === 0) return null;

  return (
    <ChampionPanel
      champion={champion}
      competition={competition.id}
      competitionName={competition.name}
      season={competition.season}
      campaign={campaign}
      finals={matches
        .filter((match) => match.round.startsWith("Final"))
        .sort((a, b) => Date.parse(a.kickoff) - Date.parse(b.kickoff))}
      reached={isBotafogo(champion) ? null : lastStageOfBelo(standings)}
    />
  );
}
