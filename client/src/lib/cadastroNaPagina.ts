// Pergunta do nome na própria página (pedido do dono, 20/12/2026): ao tocar no botão, "Como quer ser chamada?" aparece na
// hora, e o cadastro de verdade (app.plannerorganiza.com.br) carrega por trás, num quadro escondido. Ao continuar, o nome
// vai para o quadro por mensagem entre as janelas, nunca pelo endereço, pelo Pixel nem pelo Google, e o quadro aparece na
// pergunta seguinte. O outro lado é utils/cadastro_na_pagina.py (PlannerOrganizer), onde estão as mensagens explicadas.

const APP = new URL(import.meta.env.VITE_APP_URL || "https://app.plannerorganiza.com.br").origin;
const DESISTIR = 35000;   // sem resposta do quadro depois disso: abre o cadastro na página inteira, como antes

// Nada é perguntado duas vezes (pedido do CEO, 21/12/2026):
// po_volta  o site do cadastro avisa, sem dado nenhum, que este navegador já tem conta aberta ou respostas guardadas. A página
//           espera o cadastro dizer onde continuar, em vez de perguntar o nome. Se ele pedir o nome, a pergunta aparece.
// po_nome   o nome digitado aqui, para o cadastro usar se abrir na página inteira (internet lenta ou conta já aberta). Vale 10
//           minutos, só nos nossos endereços; o cadastro lê e apaga. Nunca vai no endereço nem para o Pixel ou o Google.
const casa = () => `; path=/; domain=${window.location.hostname.replace(/^www\./, "")}; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
const temCookie = (n: string) => new RegExp(`(^|; )${n}=[^;]`).test(document.cookie);
const apagarCookie = (n: string) => { document.cookie = `${n}=; max-age=0${casa()}`; };

type Abrir = { link: string; aoAbrir: () => void; aoPerguntar?: () => void };
let caixa: HTMLDivElement | null = null;
let quadro: HTMLIFrameElement;
let campo: HTMLInputElement;
let linkAtual = "";
let nome = "";
let pronta = false;
let seguiu = false;
let abertoEm = 0;
let espera: number | undefined;
let perguntou: (() => void) | undefined;

const TELA = `
  <div class="cad-cartao" role="dialog" aria-modal="true" aria-labelledby="cad-titulo">
    <div class="cad-topo">
      <button type="button" class="cad-voltar" aria-label="Voltar para a página">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>
      </button>
      <div class="cad-barra"><i></i></div>
    </div>
    <div class="cad-ey">Prazer!</div>
    <div class="cad-t" id="cad-titulo">Como quer ser <em>chamada?</em></div>
    <input class="cad-campo" type="text" maxlength="80" placeholder="Ana" aria-label="Seu nome" autocomplete="off" autocapitalize="words" enterkeyhint="next">
    <div class="cad-balao">Em 3 minutos a sua primeira proposta fica pronta, com o preço calculado.</div>
    <div class="cad-erro" role="alert" hidden>Escreva como quer ser chamada para continuar.</div>
    <button type="button" class="cad-ok">Continuar</button>
    <div class="cad-abrindo" role="status"></div>
  </div>`;

const el = <T extends HTMLElement>(s: string) => caixa!.querySelector(s) as T;

function mandarNome() {
  quadro.contentWindow?.postMessage({ po: "nome", nome }, APP);
}

function continuar() {
  if (nome) return;
  const t = campo.value.trim();
  el(".cad-erro").hidden = !!t;
  if (!t) { campo.focus(); return; }
  nome = t;
  document.cookie = `po_nome=${encodeURIComponent(t.slice(0, 80))}; max-age=600${casa()}`;
  campo.blur();
  campo.disabled = true;
  caixa!.classList.add("cad-esperando");
  el(".cad-abrindo").textContent = "Abrindo seu cadastro…";
  if (pronta) mandarNome();
  desistirDepois();
}

function desistirDepois() {
  window.clearTimeout(espera);
  espera = window.setTimeout(() => {
    if (!seguiu) window.location.href = `${linkAtual}&visto=1`;   // visto=1: a abertura já foi contada aqui
  }, Math.max(12000, DESISTIR - (Date.now() - abertoEm)));
}

function perguntar() {
  caixa!.classList.remove("cad-esperando", "cad-volta");
  window.clearTimeout(espera);
  campo.focus();
  perguntou?.();
}

function receber(e: MessageEvent) {
  if (!caixa || e.origin !== APP || e.source !== quadro.contentWindow) return;
  const d = e.data || {};
  if (d.po === "pronta") {
    pronta = true;
    if (nome) mandarNome();
    else if (caixa.classList.contains("cad-volta")) { apagarCookie("po_volta"); perguntar(); }   // o sinal estava velho
  }
  if (d.po === "seguiu") {
    seguiu = true;
    apagarCookie("po_nome");   // o cadastro já guardou
    window.clearTimeout(espera);
    quadro.removeAttribute("tabindex");
    quadro.removeAttribute("aria-hidden");
    caixa.classList.add("cad-pronto");
  }
  // conta pronta (ou quem já tinha conta): daqui em diante o site usa a página inteira
  if (d.po === "sair") {
    window.clearTimeout(espera);
    window.location.href = `${APP}/${d.ir === "plano" ? "?ir=plano" : ""}`;
  }
}

function esconder() {
  if (!caixa) return;
  caixa.hidden = true;
  document.documentElement.classList.remove("cad-aberto");
}

function desfazer() {
  window.clearTimeout(espera);
  esconder();
  caixa?.remove();
  caixa = null;
  nome = ""; pronta = false; seguiu = false;
}

export function abrirCadastroNaPagina({ link, aoAbrir, aoPerguntar }: Abrir) {
  const volta = !caixa && (temCookie("po_volta") || temCookie("po_nome"));
  if (!caixa) {
    linkAtual = link;
    perguntou = aoPerguntar;
    abertoEm = Date.now();
    caixa = document.createElement("div");
    caixa.className = "cad";
    caixa.innerHTML = TELA;
    campo = el<HTMLInputElement>(".cad-campo");
    el(".cad-ok").addEventListener("click", continuar);
    el(".cad-voltar").addEventListener("click", () => window.history.back());
    campo.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); continuar(); } });
    quadro = document.createElement("iframe");
    quadro.className = "cad-quadro";
    quadro.title = "Cadastro do Planner Organiza";
    quadro.tabIndex = -1;
    quadro.setAttribute("aria-hidden", "true");
    quadro.allow = "clipboard-write";
    document.body.appendChild(caixa);
    if (volta) {
      caixa.classList.add("cad-esperando", "cad-volta");
      el(".cad-abrindo").textContent = "Abrindo de onde você parou…";
      desistirDepois();
    }
    // primeiro a pergunta aparece; o quadro começa a carregar logo depois
    requestAnimationFrame(() => setTimeout(() => { quadro.src = `${link}&dentro=1`; caixa?.prepend(quadro); }, 0));
  }
  document.querySelectorAll("video").forEach((v) => v.pause());   // nada da página disputa o celular com o cadastro
  caixa.hidden = false;
  document.documentElement.classList.add("cad-aberto");
  window.history.pushState({ cadastro: 1 }, "");   // o voltar do celular fecha a pergunta em vez de sair da página
  aoAbrir();
  if (!nome && !caixa.classList.contains("cad-volta")) { campo.focus(); perguntou?.(); }
}

if (typeof window !== "undefined") {
  window.addEventListener("message", receber);
  window.addEventListener("popstate", esconder);
  // voltou do site inteiro para a página guardada na memória: começa de novo
  window.addEventListener("pageshow", (e) => { if (e.persisted) desfazer(); });
}
