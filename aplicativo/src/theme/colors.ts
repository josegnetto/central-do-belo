/** Cores do app, as mesmas das telas aprovadas. Sem degradê em lugar nenhum. */
export const colors = {
  bg: "#000000",
  card: "#17171a",
  /** Botão ou bolinha em cima de um cartão. */
  up: "#26262a",
  /** Aba selecionada. */
  selected: "#3a3a40",
  bar: "#48484e",
  hairline: "rgba(255,255,255,0.09)",
  track: "rgba(255,255,255,0.12)",
  dash: "rgba(255,255,255,0.4)",

  red: "#d62d23",
  /** Botões dentro do cartão vermelho. */
  redDeep: "#b3221a",
  hot: "#ff5a4e",
  pink: "#ff8a80",
  soft: "rgba(255,90,78,0.18)",
  badge: "#2a0f0d",

  /** Em cima do vidro: botão, bolinha, aba escolhida. */
  glassUp: "rgba(255,255,255,0.14)",
  /** Filete de luz na borda do vidro. */
  edge: "rgba(255,255,255,0.17)",

  white: "#ffffff",
  /** Texto de apoio. */
  text2: "#d1d1d6",
  /** Texto secundário. */
  text3: "#a1a1a8",

  light: "#f2f2f4",
  lightDeep: "#dcdce1",
  ink: "#0b0b0d",
  ink2: "#4a4a50",

  pitch: "#16402b",
  pitchLine: "rgba(255,255,255,0.18)",
  yellowCard: "#ffcc00",
} as const;

export const TAB_BAR_HEIGHT = 66;
/** No computador, o app aparece numa coluna com largura de celular. */
export const MAX_WIDTH = 430;
