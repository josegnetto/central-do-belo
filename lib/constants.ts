export type PostCategory =
  | "noticia"
  | "raio_x"
  | "analise_pos_jogo"
  | "contratacao";

export type PostStatus = "draft" | "scheduled" | "published";

export interface CategoryDefinition {
  value: PostCategory;
  slug: string;
  label: string;
  labelSingular: string;
  description: string;
  /** Descrição para o Google (70 a 160 caracteres); sem ela vale `description`. */
  seoDescription?: string;
}

const ALL_CATEGORIES: CategoryDefinition[] = [
  {
    value: "noticia",
    slug: "noticias",
    label: "Notícias",
    labelSingular: "Notícia",
    description: "As últimas notícias sobre o Botafogo-PB.",
    seoDescription:
      "As últimas notícias do Botafogo-PB: bastidores, elenco, diretoria e competições, com cobertura independente do Central do Belo.",
  },
  {
    value: "raio_x",
    slug: "raio-x-pre-jogo",
    label: "Raio-X Pré-Jogo",
    labelSingular: "Raio-X Pré-Jogo",
    description: "Análises e escalações antes de cada partida.",
    seoDescription:
      "Raio-X Pré-Jogo do Botafogo-PB: prováveis escalações, desfalques, retrospecto e o que esperar de cada partida do Belo.",
  },
  {
    value: "analise_pos_jogo",
    slug: "analise-pos-jogo",
    label: "Análise Pós-Jogo",
    labelSingular: "Análise Pós-Jogo",
    description: "O que ficou de cada jogo do Belo.",
    seoDescription:
      "Análise Pós-Jogo do Botafogo-PB: leitura tática, desempenho e o que ficou de cada partida do Belo, com a opinião da redação.",
  },
  {
    value: "contratacao",
    slug: "contratacoes",
    label: "Scout (desativada)",
    labelSingular: "Scout",
    description: "Editoria desativada.",
  },
];

/**
 * Editorias que saíram do site. O valor continua no banco (posts antigos), mas
 * não aparece em menus nem no site público, e não pode ser escolhido para
 * publicações novas. No painel, os posts antigos seguem visíveis para a
 * redação mudar de editoria ou apagar.
 */
export const RETIRED_CATEGORIES: PostCategory[] = ["contratacao"];

/** Editorias ativas: as que aparecem no site e no painel. */
export const CATEGORIES: CategoryDefinition[] = ALL_CATEGORIES.filter(
  (c) => !RETIRED_CATEGORIES.includes(c.value),
);

export function isRetiredCategory(value: PostCategory): boolean {
  return RETIRED_CATEGORIES.includes(value);
}

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryByValue(value: PostCategory): CategoryDefinition {
  const category = ALL_CATEGORIES.find((c) => c.value === value);
  if (!category) {
    throw new Error(`Categoria desconhecida: ${value}`);
  }
  return category;
}

export const SITE_NAME = "Central do Belo";
export const SITE_SHORT_NAME = "CDB";
export const SITE_DESCRIPTION =
  "Cobertura completa e independente do Botafogo-PB: notícias, raio-x pré-jogo, análises pós-jogo, tabela e calendário de jogos.";

export const SOCIAL_LINKS = {
  instagram: "https://instagram.com/centraldobeloo",
  x: "https://x.com/centraldobeloo",
  handle: "@centraldobeloo",
};

/**
 * E-mail de contato, público: aparece em Contato, na Política de Privacidade, na
 * Política Editorial e nos dados estruturados que o Google lê.
 *
 * Precisa ser uma caixa que alguém leia. O Google (AdSense e Google Ads) pede uma
 * forma de contato direta, e perfil de rede social sozinho costuma não bastar; a
 * LGPD também exige um canal para o titular exercer seus direitos.
 *
 * Para trocar, mude aqui ou defina `NEXT_PUBLIC_CONTACT_EMAIL` no build: ela vale
 * no lugar deste endereço.
 */
export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "murilocostaoliv@gmail.com";

/**
 * Assinatura padrão das publicações. O Google avalia autoria e responsabilidade
 * editorial ("quem escreveu isto?") na análise de conteúdo.
 */
export const EDITORIAL_BYLINE = "Redação Central do Belo";

/**
 * Resolve quem assina uma publicação: o nome informado no painel (jornalista
 * externo, colaborador) ou, quando vazio, a assinatura padrão da redação.
 */
export function resolveByline(authorName: string | null | undefined): {
  name: string;
  isDefault: boolean;
} {
  const custom = authorName?.trim();
  return custom ? { name: custom, isDefault: false } : { name: EDITORIAL_BYLINE, isDefault: true };
}

/**
 * Páginas de jogos e classificação ("Belo em campo"). Aparecem no cabeçalho,
 * no menu do celular e no rodapé, com o selo "Novo" enquanto forem novidade.
 */
export const MATCH_LINKS = [
  { label: "Calendário", href: "/calendario", description: "Próximos jogos e resultados" },
  { label: "Tabela", href: "/tabela", description: "Classificação do Paraibano e da Série C" },
  { label: "Estatísticas", href: "/estatisticas", description: "Gols, passes e minutos de cada jogador" },
  { label: "Escalação", href: "/escalacao", description: "Monte o time do Belo para o próximo jogo" },
  { label: "Mercado", href: "/mercado", description: "Chegadas, saídas e negociações do Belo" },
  { label: "Minigames", href: "/minigames", description: "Jogador do dia, pênalti e escalações históricas" },
] as const;

/** Páginas sobre o clube e a torcida ("O Belo"): no menu, no rodapé e na busca. */
export const CLUB_LINKS = [
  { label: "História do Belo", href: "/historia", description: "De 1931 até hoje, para girar e mexer" },
  { label: "Arquibancada", href: "/arquibancada", description: "Uma pergunta por semana para a torcida" },
  { label: "Onde Anda?", href: "/onde-anda", description: "Por onde estão os ex-jogadores do Belo" },
  { label: "Belo de A a Z", href: "/belo-de-a-a-z", description: "Um guia para quem começou a torcer" },
] as const;

/** Páginas institucionais — aparecem no rodapé e no menu do celular. */
export const INSTITUTIONAL_LINKS = [
  { label: "Sobre", href: "/sobre" },
  { label: "Contato", href: "/contato" },
  { label: "Política Editorial", href: "/politica-editorial" },
  { label: "Política de Privacidade", href: "/politica-de-privacidade" },
  { label: "Termos de Uso", href: "/termos-de-uso" },
];

export const DEVELOPER = {
  name: "josegnetto",
  github: "https://github.com/josegnetto",
};

export interface Partner {
  name: string;
  logo: string;
  instagram?: string;
}

export const PARTNERS: Partner[] = [
  { name: "Impacto Descartáveis", logo: "/parceiros/impacto1.png" },
  {
    name: "Equilíbrio",
    logo: "/parceiros/equilibrio2.png",
    instagram: "https://instagram.com/corretoraequilibrio",
  },
  {
    name: "RD Motos",
    logo: "/parceiros/rdmotors.png",
    instagram: "https://instagram.com/rd.motos",
  },
  {
    name: "Feijoada da Tonha",
    logo: "/parceiros/feijoadadatonha3.png",
    instagram: "https://instagram.com/feijoada.datonha",
  },
  {
    name: "Au-Au Lanches",
    logo: "/parceiros/auau.png",
    instagram: "https://instagram.com/auaulanchesoficial",
  },
  {
    name: "Metalúrgica J Pinto",
    logo: "/parceiros/jpinto.png",
    instagram: "https://instagram.com/metalurgicajpinto",
  },
];
