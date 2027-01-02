import { normalize } from "@/lib/football/text";

/**
 * Fotos de quem saiu antes de o painel ter fotos (fichas do Soccerway/Flashscore,
 * padronizadas: fundo branco, cabeça do mesmo tamanho). A foto enviada no painel,
 * em "Elenco", vale mais que esta.
 */
const ARQUIVOS: [name: string, file: string][] = [
  ["Anderson Chaves", "anderson-chaves"],
  ["Breyner Camilo", "breiner-camilo"],
  ["Bull", "bull"],
  ["Diego Tavares", "diego-tavares"],
  ["Diogo Mateus", "diogo-mateus"],
  ["Dudu Nardini", "dudu-nardini"],
  ["Felipe Azevedo", "felipe-azevedo"],
  ["Gabriel Tota", "gabriel-tota"],
  ["Giovanni", "giovanni"],
  ["Gustavo Balotelli", "gustavo-balotelli"],
  ["Gustavo Silva", "gustavo"],
  ["Henrique Dourado", "henrique-dourado"],
  ["Igor Morais", "igor-morais"],
  ["Jhonata Varela", "jhonata-varela"],
  ["Jonas Toró", "jonas-toro"],
  ["Júlio Vaz", "julio-vaz"],
  ["Kayon", "kayon"],
  ["Lucas Cândido", "lucas-candido"],
  ["Luiz Daniel", "luiz-daniel"],
  ["Max Walef", "max-walef"],
  ["Nenê", "nene"],
  ["Octávio", "octavio"],
  ["Rodolfo", "rodolfo"],
  ["Saimon", "saimon"],
  ["Yan Souto", "yan-souto"],
];

const FOTOS = new Map(ARQUIVOS.map(([name, file]) => [normalize(name), `/jogadores/${file}.jpg`]));

/** Os nomes inteiros de quem tem foto aqui: reconhecem "D. Nardini" numa planilha. */
export const PICTURED_NAMES = ARQUIVOS.map(([name]) => name);

export const builtInPhoto = (name: string): string | undefined => FOTOS.get(normalize(name));

/**
 * Recortes de perto de fotos enviadas no painel: as do clube mostram o corpo, e no
 * círculo pequeno das estatísticas o rosto sumia. A chave é o arquivo enviado: se a
 * foto for trocada no painel, o recorte deixa de valer e aparece a foto nova.
 */
const PERTO: Record<string, string> = {
  "1798763059192-pcg9u6": "caio-garcia",
  "1798763842076-fq8j9s": "dudu-hatamoto",
  "1798762555696-vigdpz": "erick",
  "1798762984079-y288ov": "igor-maduro",
  "1798761608401-20i0zh": "leandro",
  "1798763188700-0b599h": "lucas-matheus",
  "1798762541218-72o8tm": "leo-pereira",
  "1798762671752-vsgr23": "pk",
  "1798762919656-0qk69o": "thallyson",
};

export function closeUp(photo: string): string {
  const file = /\/elenco\/([\w-]+)\.\w+(?:\?|$)/.exec(photo)?.[1];
  return file && PERTO[file] ? `/jogadores/perto/${PERTO[file]}.jpg` : photo;
}
