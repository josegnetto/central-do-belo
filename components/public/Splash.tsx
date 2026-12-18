/* eslint-disable @next/next/no-img-element -- camadas pequenas, sem otimização do next/image */

/**
 * Abertura animada do site (como a de aplicativos: a marca monta na tela e o
 * site entra por dentro dela). Liga e desliga aqui.
 */
export const SPLASH_ENABLED = true;

/** Duração total da abertura, em ms. Igual à linha do tempo do CSS (globals.css). */
export const SPLASH_MS = 2000;
const SEEN_KEY = "cdb:abertura";

/**
 * Roda no <head>, antes da página ser pintada, e decide se a abertura aparece:
 * uma vez por sessão (nova aba ou volta ao site), nunca para robôs de busca e de
 * anúncio (Googlebot, AdsBot, o leitor do AdSense...), nunca no painel e nunca
 * para quem pediu menos movimento no sistema. "?abertura" no endereço força a
 * abertura, para mostrar ao cliente.
 *
 * A página carrega por baixo enquanto isso: a abertura é só uma camada por cima,
 * então não atrasa o carregamento nem o que o Google mede.
 */
export const SPLASH_SCRIPT = `(function(){try{
var d=document.documentElement,l=location,q=/[?&]abertura\\b/.test(l.search);
if(!q&&(sessionStorage.getItem("${SEEN_KEY}")||/bot|crawl|spider|slurp|mediapartners|google-inspectiontool|preview/i.test(navigator.userAgent)||l.pathname.indexOf("/admin")===0||matchMedia("(prefers-reduced-motion: reduce)").matches))return;
sessionStorage.setItem("${SEEN_KEY}","1");
["cdb","nome"].forEach(function(n){(new Image).src="/splash/"+n+".webp"});
d.classList.add("cdb-splash");
setTimeout(function(){d.classList.remove("cdb-splash")},${SPLASH_MS + 100});
}catch(e){}})();`;

/**
 * As cinco facetas da estrela (o mesmo desenho do StarMark), cada uma com a
 * direção de onde chega voando: na montagem elas se juntam no centro.
 */
const FACETS = [
  { d: "M50,55 L39,39 L50,5 L61,39 Z", fill: "#ff6a5c", dx: 0, dy: -46, r: -30 },
  { d: "M50,55 L61,39 L98,39 L68,60 Z", fill: "var(--color-accent)", dx: 46, dy: -12, r: 35 },
  { d: "M50,55 L68,60 L79,95 L50,74 Z", fill: "#b8241c", dx: 30, dy: 42, r: -40 },
  { d: "M50,55 L50,74 L21,95 L32,60 Z", fill: "#7d1712", dx: -30, dy: 42, r: 40 },
  { d: "M50,55 L32,60 L2,39 L39,39 Z", fill: "#9c1e16", dx: -46, dy: -12, r: -35 },
];

/**
 * A camada da abertura. Fica no HTML de todas as páginas, mas escondida; só
 * aparece com a classe "cdb-splash" no <html>. As imagens são "lazy": escondidas
 * elas nem baixam, então quem não vê a abertura não paga nada por ela. Quando a
 * abertura vai aparecer, o script do <head> já começa a baixá-las.
 *
 * Três camadas: o fundo preto (com um furo em forma de estrela que cresce no
 * fim e revela o site), as letras do logo e a estrela, que se monta e depois
 * cresce junto com o furo.
 */
export function Splash() {
  return (
    <div id="cdb-abertura" aria-hidden>
      <div className="cdb-ab-fundo" />
      <div className="cdb-ab-logo">
        <img className="cdb-ab-cdb" src="/splash/cdb.webp" alt="" width={596} height={238} loading="lazy" />
        <span className="cdb-ab-filete" />
        <img className="cdb-ab-nome" src="/splash/nome.webp" alt="" width={428} height={32} loading="lazy" />
      </div>
      <svg className="cdb-ab-estrela" viewBox="0 0 100 100">
        {FACETS.map((f, i) => (
          <path
            key={i}
            d={f.d}
            fill={f.fill}
            style={
              {
                "--i": i,
                "--dx": `${f.dx}px`,
                "--dy": `${f.dy}px`,
                "--r": `${f.r}deg`,
              } as React.CSSProperties
            }
          />
        ))}
      </svg>
    </div>
  );
}
