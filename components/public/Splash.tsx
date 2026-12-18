/* eslint-disable @next/next/no-img-element -- camadas pequenas, sem otimização do next/image */

/**
 * Abertura animada do site (como a de aplicativos: a marca monta na tela e o
 * site entra). Liga e desliga aqui.
 */
export const SPLASH_ENABLED = true;

/** Duração total da abertura, em ms (a saída termina junto). Igual ao CSS. */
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
["estrela","cdb","nome"].forEach(function(n){(new Image).src="/splash/"+n+".webp"});
d.classList.add("cdb-splash");
setTimeout(function(){d.classList.remove("cdb-splash")},${SPLASH_MS + 100});
}catch(e){}})();`;

/**
 * A camada da abertura. Fica no HTML de todas as páginas, mas escondida; só
 * aparece com a classe "cdb-splash" no <html>. As imagens são "lazy": escondidas
 * elas nem baixam, então quem não vê a abertura não paga nada por ela. Quando a
 * abertura vai aparecer, o script do <head> já começa a baixá-las.
 */
export function Splash() {
  return (
    <div id="cdb-abertura" aria-hidden>
      <div className="cdb-abertura-marca">
        <img className="cdb-abertura-estrela" src="/splash/estrela.webp" alt="" width={122} height={117} loading="lazy" />
        <img className="cdb-abertura-cdb" src="/splash/cdb.webp" alt="" width={596} height={238} loading="lazy" />
        <span className="cdb-abertura-filete" />
        <img className="cdb-abertura-nome" src="/splash/nome.webp" alt="" width={428} height={32} loading="lazy" />
      </div>
    </div>
  );
}
