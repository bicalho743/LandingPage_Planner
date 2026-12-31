import TelasReais from "@/components/TelasReais";
import { useState, useEffect, useRef } from "react";
import { tituloDoAnuncio } from "@shared/tituloAnuncio";
import { abrirCadastroNaPagina } from "@/lib/cadastroNaPagina";

// Aplicação principal — a conta é criada lá (primeira proposta sem cartão; 7 dias de Pro com cartão)
// e é lá que ficam login, trial, assinatura e todos os dados.
const APP_URL = import.meta.env.VITE_APP_URL || "https://app.plannerorganiza.com.br";   // a variável é só para os testes no PC
// App Android na Google Play. O referrer leva as UTMs da visita (o Play Console separa as
// instalações por campanha); sem UTM fica utm_source=landing.
const PLAY_BASE = "https://play.google.com/store/apps/details?id=com.plannerorganiza.app";
const CAMPOS_REFERRER = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
function linkPlay(): string {
  const o = origemDaVisita();
  const ref = new URLSearchParams();
  CAMPOS_REFERRER.forEach((k) => { if (o[k]) ref.set(k, o[k]); });
  if (!ref.get("utm_source")) ref.set("utm_source", "landing");
  return `${PLAY_BASE}&referrer=${encodeURIComponent(ref.toString())}`;
}

function irParaPlay(origem: string) {
  rastrear("abrir_google_play", "AbrirGooglePlay", { origem }, true);
}

// Botão no formato do selo oficial "Disponível no Google Play"
function BotaoGooglePlay({ origem, claro = false }: { origem: string; claro?: boolean }) {
  return (
    <a className={`lp-play${claro ? " claro" : ""}`} href={linkPlay()} target="_blank" rel="noreferrer"
       onClick={() => irParaPlay(origem)} aria-label="Baixar o app Planner Organiza no Google Play">
      <svg width="26" height="28" viewBox="0 0 26 28" aria-hidden="true">
        <path d="M1.2.6 14.4 14 1.2 27.4c-.4-.3-.7-.9-.7-1.6V2.2c0-.7.3-1.3.7-1.6z" fill="#00D7FE" />
        <path d="M18.8 9.6 14.4 14 1.2.6c.2-.1.4-.2.6-.2.4 0 .8.1 1.2.3l15.8 8.9z" fill="#00F076" />
        <path d="M18.8 18.4 3 27.3c-.4.2-.8.3-1.2.3-.2 0-.4-.1-.6-.2L14.4 14l4.4 4.4z" fill="#FF3A44" />
        <path d="m24.2 12.5-5.4-2.9L14.4 14l4.4 4.4 5.4-3c1.1-.6 1.1-2.3 0-2.9z" fill="#FFD400" />
      </svg>
      <span><small>Disponível no</small>Google Play</span>
    </a>
  );
}

// Celular com a gravação de tela do app: toca sozinho (mudo, em loop) só enquanto aparece na
// tela; com "reduzir movimento" ligado fica parado no primeiro quadro.
function VideoCelular({ nome, alt }: { nome: string; alt: string }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.play().catch(() => { /* navegador bloqueou: fica o pôster */ }); }
      else v.pause();
    }, { threshold: 0.4 });
    obs.observe(v);
    return () => obs.disconnect();
  }, []);
  return (
    <div className="lp-cel-moldura">
      <video ref={ref} poster={`/videos/${nome}.jpg`}
             muted loop playsInline preload="none" width="600" height="1298" aria-label={alt}>
        <source src={`/videos/${nome}.webm`} type="video/webm" />
        <source src={`/videos/${nome}.mp4`} type="video/mp4" />
      </video>
    </div>
  );
}

// App na App Store (iPhone). Mesmo formato do selo da Google Play.
// Link de campanha do App Store Connect: pt = ID do provedor (só números; aparece em
// App Analytics > Aquisição > Gerar link de campanha) e ct = campanha (até 40 caracteres).
// Sem o ID do provedor o link fica sem campanha.
const APP_STORE_BASE = "https://apps.apple.com/br/app/planner-organiza/id6832855561";
const APP_STORE_PROVIDER_ID = "129749082";
function linkAppStore(): string {
  const o = origemDaVisita();
  const ct = (o.utm_campaign || o.utm_content || "").slice(0, 40);
  if (!APP_STORE_PROVIDER_ID || !ct) return APP_STORE_BASE;
  const q = new URLSearchParams({ pt: APP_STORE_PROVIDER_ID, ct, mt: "8" });
  return `${APP_STORE_BASE}?${q.toString()}`;
}

function BotaoAppStore({ origem, claro = false }: { origem: string; claro?: boolean }) {
  return (
    <a className={`lp-play${claro ? " claro" : ""}`} href={linkAppStore()} target="_blank" rel="noreferrer"
       onClick={() => rastrear("abrir_app_store", "AbrirAppStore", { origem }, true)}
       aria-label="Baixar o app Planner Organiza na App Store">
      <svg width="24" height="28" viewBox="0 0 384 470" aria-hidden="true">
        <path fill="#fff" d="M318.7 249.9c-.6-55.3 45.2-81.9 47.2-83.2-25.7-37.6-65.8-42.8-80.1-43.4-34.1-3.5-66.5 20.1-83.8 20.1-17.3 0-44-19.6-72.3-19.1-37.2.5-71.5 21.6-90.7 54.9-38.7 67.1-9.9 166.5 27.8 221 18.4 26.6 40.4 56.6 69.2 55.5 27.8-1.1 38.3-18 71.9-18s43.1 18 72.5 17.4c29.9-.5 48.9-27.1 67.2-53.9 21.2-30.9 29.9-60.8 30.4-62.4-.7-.3-58.3-22.4-58.9-88.9zM263.3 87.4c15.3-18.6 25.7-44.4 22.8-70.1-22.1.9-48.9 14.7-64.7 33.3-14.2 16.4-26.7 42.7-23.3 67.8 24.7 1.9 49.9-12.5 65.2-31z" />
      </svg>
      <span><small>Baixar na</small>App Store</span>
    </a>
  );
}

function BotoesApp({ origem, claro = false }: { origem: string; claro?: boolean }) {
  // veio pelo link de uma afiliada: o código não segue até o app pela loja, então lembramos de digitá-lo
  const codigo = (origemDaVisita().ref || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return (
    <>
      <div className="lp-lojas">
        <BotaoGooglePlay origem={origem} claro={claro} />
        <BotaoAppStore origem={origem} claro={claro} />
      </div>
      {codigo && (
        <p className={`lp-aviso-codigo${claro ? " claro" : ""}`}>
          Use o código <b>{codigo}</b> e ganhe <b>10% de desconto no plano anual</b>: ao criar sua conta no app, toque em <b>Tenho um convite</b> e digite o código.
        </p>
      )}
    </>
  );
}

// Como funciona: telas reais do app, uma por passo
const PASSOS = [
  { video: "precificacao", titulo: "Descubra quanto vale a sua hora,", destaque: "e cobre sem medo.",
    texto: "Diga quanto quer ganhar, seus custos e quantos dias trabalha. O app calcula a sua hora mínima e o preço de cada projeto, ambiente por ambiente.",
    itens: ["Hora mínima e hora com margem", "Preço por ambiente e por tamanho", "Deslocamento e materiais incluídos"],
    alt: "Tela de precificação do app: valor da hora e preço de um projeto" },
  { video: "propostas", titulo: "A proposta pronta em minutos,", destaque: "com a sua marca.",
    texto: "Monte a proposta no celular e envie o PDF com o seu logo e as suas cores. Aprovou? O sinal já entra no financeiro.",
    itens: ["PDF com logo e cores da sua marca", "Envio direto pelo WhatsApp", "Status de cada proposta num toque"],
    alt: "Lista de propostas no app, com status em aberto, aprovada, em execução e finalizada" },
  { video: "retornos", titulo: "Nunca mais esqueça", destaque: "de acompanhar uma cliente.",
    texto: "Terminou o serviço? O app agenda os retornos sozinho: agradecimento, acompanhamento e ajuste fino. No dia certo ele lembra, com a mensagem pronta no WhatsApp.",
    itens: ["Retornos criados depois de cada serviço", "Lembrete no dia certo, já na tela inicial", "Mensagem pronta no WhatsApp, ou adiar 3 dias"],
    alt: "Tela de pós-organização do app: retornos da cliente com botões de WhatsApp, concluir e adiar" },
  { video: "agenda", titulo: "Seu dia organizado,", destaque: "sem esquecer ninguém.",
    texto: "Serviços, visitas, retornos e vencimentos na mesma agenda. No aniversário da cliente, os parabéns já vêm prontos no WhatsApp.",
    itens: ["Agenda por semana ou por mês", "Retornos de pós-organização no dia certo", "Aniversários com mensagem pronta"],
    alt: "Agenda do app com serviços, visitas, aniversários e retornos da semana" },
  { video: "financeiro", titulo: "Saiba quanto sobrou,", destaque: "e o MEI em dia.",
    texto: "Receitas, despesas e contas a receber num lugar só, com o DAS de cada mês e o limite do ano sempre à vista.",
    itens: ["Lucro do mês e valores a receber", "DAS e limite do MEI acompanhados", "Relatórios do período"],
    alt: "Financeiro do app com receitas, despesas e lucro do mês" },
];
// "Testar por 7 dias" abre direto a criação de conta no app; o e-mail digitado aqui vai junto
// (montado por linkCadastro, com o tema do anúncio e as UTMs da visita)

// Tema do anúncio (?tema=retorno...): a landing repete a promessa do anúncio no título.
// Os textos seguem os ganchos dos reels; sem tema (ou tema desconhecido), fica o título geral.
type Tema = { eyebrow: string; titulo: string; destaque: string; sub: string };
const TEMAS: Record<string, Tema> = {
  retorno: {
    eyebrow: "Pós-organização no automático",
    titulo: "Nunca mais esqueça",
    destaque: "de retornar uma cliente.",
    sub: "O app agenda os retornos depois de cada serviço e lembra no dia certo, com a mensagem pronta no WhatsApp.",
  },
  preco: {
    eyebrow: "Precificação para personal organizer",
    titulo: "Saiba exatamente",
    destaque: "quanto cobrar.",
    sub: "Coloque quanto quer ganhar, seus custos e suas horas: o app mostra a sua hora mínima e o preço de cada projeto.",
  },
  financeiro: {
    eyebrow: "Financeiro sem planilha",
    titulo: "Saiba quanto entrou,",
    destaque: "quanto gastou e quanto sobrou.",
    sub: "Receitas, despesas e contas a receber num lugar só. Aprovou a proposta? O sinal já entra no financeiro.",
  },
  mei: {
    eyebrow: "MEI e Simples Nacional",
    titulo: "DAS em dia e limite",
    destaque: "sob controle.",
    sub: "Acompanhe o DAS de cada mês, o limite do ano e o prazo da declaração. O app não é contador: ele organiza para você conversar com o seu.",
  },
  agenda: {
    eyebrow: "Agenda da personal organizer",
    titulo: "Sua agenda e o aniversário",
    destaque: "de cada cliente, sem esquecer.",
    sub: "Compromissos, serviços, retornos e vencimentos juntos, e os parabéns prontos no WhatsApp no dia do aniversário.",
  },
};

// Origem da visita (tema + UTMs): guardada na primeira página e repassada ao app no cadastro
const CAMPOS_ORIGEM = ["tema", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref"];
function origemDaVisita(): Record<string, string> {
  const atual: Record<string, string> = {};
  try {
    const q = new URLSearchParams(window.location.search);
    CAMPOS_ORIGEM.forEach((k) => { const v = q.get(k); if (v) atual[k] = v.slice(0, 60); });
    if (Object.keys(atual).length) { sessionStorage.setItem("po_origem", JSON.stringify(atual)); return atual; }
    return JSON.parse(sessionStorage.getItem("po_origem") || "{}");
  } catch (e) { return atual; }
}

// o e-mail nunca vai no endereço: o Pixel e o Google mandam o endereço inteiro
function linkCadastro() {
  const q = new URLSearchParams({ cadastro: "1", ...origemDaVisita() });
  return `${APP_URL}/?${q.toString()}`;
}

// GA e Pixel da Meta (client/index.html): todo clique de cadastro vira evento para os anúncios
function rastrear(ga: string, meta: string, params: Record<string, unknown> = {}, custom = false) {
  const w = window as any;
  const p = { ...origemDaVisita(), ...params };
  try { w.gtag && w.gtag("event", ga, p); } catch (e) { /* sem rastreamento */ }
  try { w.fbq && w.fbq(custom ? "trackCustom" : "track", meta, p); } catch (e) { /* sem rastreamento */ }
}

// "Entrar" também leva a origem (código da afiliada e UTMs): quem entra e depois cria a conta não a perde
function linkEntrar(direto = true) {
  // entrar=1: vai direto ao login. Sem ele o site abre as boas-vindas ("Bem-vinda ao Planner Organiza"),
  // que têm "Já tem uma conta? Entrar" (botão Entrar do topo: boas-vindas; "Já tem conta? Entrar": login)
  const q = new URLSearchParams({ ...(direto ? { entrar: "1" } : {}), ...origemDaVisita() });
  return `${APP_URL}/?${q.toString()}`;
}

// Tela do celular do topo em 3 tamanhos (320, 440 e 585 px de largura): o celular baixa só o tamanho que precisa.
// As versões menores ficam em client/public/telas/<nome>-320.webp e -440.webp.
function telaLeve(nome: string) {
  return {
    src: `/telas/${nome}.webp`,
    srcSet: `/telas/${nome}-320.webp 320w, /telas/${nome}-440.webp 440w, /telas/${nome}.webp 585w`,
    sizes: "(max-width: 900px) 184px, 268px",
  };
}

// Celular da boas-vindas: telas REAIS do app (conta de exemplo) passando sozinhas — preço, proposta e o dia
function CelularAnimado() {
  return (
    <div className="lp-cel lp-cel-real" role="img" aria-label="Telas reais do app Planner Organiza: preço de um projeto, propostas e o Início">
      <div className="lp-cel-notch" />
      <div className="lp-cel-tela">
        <img className="r1" {...telaLeve("app_precificacao")} alt="" width={390} height={844} />
        <img className="r2" {...telaLeve("app_propostas")} alt="" width={390} height={844} loading="lazy" />
        <img className="r3" {...telaLeve("app_inicio")} alt="" width={390} height={844} loading="lazy" />
      </div>
    </div>
  );
}

// Resposta na hora do toque: enquanto o app abre, a tela mostra "Abrindo seu cadastro…" (sem isso parecia travado)
function mostrarAbrindo() {
  try { document.body.classList.add("lp-abrindo"); } catch (e) { /* sem efeito */ }
}
if (typeof window !== "undefined") {
  // voltar pelo navegador devolve a landing da memória: tira o aviso
  window.addEventListener("pageshow", () => document.body.classList.remove("lp-abrindo"));
}

// Baixa em segundo plano os arquivos do app (Streamlit): na primeira visita eram ~85 arquivos em duas levas antes da
// 1ª tela. Com eles já no celular, o botão principal abre o app bem mais rápido. Só depois que a landing terminou de carregar,
// e não em conexão econômica.
// Tocou no botão: o que ainda estava baixando aqui para na hora (pararPreaquecer), senão o cadastro, que agora abre dentro desta
// página, baixava os mesmos arquivos ao mesmo tempo e demorava mais na internet lenta.
const preaquecimento = typeof AbortController !== "undefined" ? new AbortController() : null;
function pararPreaquecer() { preaquecimento?.abort(); }
function preaquecerApp() {
  const nav = navigator as any;
  if (nav.connection && (nav.connection.saveData || /2g/.test(nav.connection.effectiveType || ""))) return;
  const signal = preaquecimento?.signal;
  const ir = () => fetch("/api/app-assets", { signal }).then((r) => r.json()).then((d) => {
    (d.arquivos || []).forEach((url: string) => {
      // no-cors e lido até o fim: assim o navegador guarda e reaproveita o arquivo quando o cadastro abre (testado)
      fetch(url, { mode: "no-cors", priority: "low", signal } as RequestInit).then((r) => r.arrayBuffer()).catch(() => {});
    });
  }).catch(() => {});
  const w = window as any;
  (w.requestIdleCallback ? (cb: () => void) => w.requestIdleCallback(cb, { timeout: 4000 }) : (cb: () => void) => setTimeout(cb, 2500))(ir);
}

// cadastro_aberto: a pergunta do nome apareceu. Uma vez por visita (aba). Antes saía do site do cadastro, quando ele terminava de
// abrir; agora sai daqui, no toque. Vai para o Pixel, com identificação própria, e para o GA (a mesma propriedade do site do cadastro).
function avisarCadastroAberto() {
  try {
    if (sessionStorage.getItem("po_cadastro_aberto")) return;
    sessionStorage.setItem("po_cadastro_aberto", "1");
  } catch (e) { /* sem armazenamento: segue */ }
  const w = window as any;
  const p = { ...origemDaVisita(), entrada: "pagina" };
  const id = `cadastro_aberto.${Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("")}`;
  try { w.gtag && w.gtag("event", "cadastro_aberto", p); } catch (e) { /* sem rastreamento */ }
  try { w.fbq && w.fbq("trackCustom", "cadastro_aberto", p, { eventID: id }); } catch (e) { /* sem rastreamento */ }
}

// a primeira tela da sequência (as outras saem do site do cadastro, com o mesmo formato): só no Google, uma vez por visita
function avisarPerguntaDoNome() {
  try {
    if (sessionStorage.getItem("po_tela_nome")) return;
    sessionStorage.setItem("po_tela_nome", "1");
  } catch (e) { /* sem armazenamento: segue */ }
  try { (window as any).gtag?.("event", "tela_nome", { tela: "nome", onde: "pagina" }); } catch (e) { /* sem rastreamento */ }
}

function irParaCadastro(origem: string) {
  rastrear("cta_cadastro", "CliqueCadastro", { origem }, true);
  pararPreaquecer();
  try {
    abrirCadastroNaPagina({ link: linkCadastro(), aoAbrir: avisarCadastroAberto, aoPerguntar: avisarPerguntaDoNome });
  } catch (e) {   // navegador antigo: abre o cadastro na página inteira, como antes
    mostrarAbrindo();
    window.location.href = linkCadastro();
  }
}

const DEPOIMENTOS = [
  { nome: "Mariana Oliveira", cidade: "São Paulo", texto: "Antes eu tinha medo de perder cliente se cobrasse o valor justo. Com o Planner Organiza eu descobri quanto vale minha hora e passei a enviar propostas com segurança. Resultado: fechei mais e sem aquela sensação de estar ‘barateando’ o serviço." },
  { nome: "Camila Santos", cidade: "Belo Horizonte", texto: "A proposta que eu montava no Canva levava uma tarde e ainda não ficava profissional. Agora eu gero o PDF com meu logo e as cores da marca em menos de 5 minutos. As clientes já chegam mais confiantes só de ver o material." },
  { nome: "Juliana Costa", cidade: "Curitiba", texto: "Eu esquecia de fazer o retorno com a cliente depois da organização. O app agenda sozinho o agradecimento, o acompanhamento e o ajuste fino, e ainda deixa a mensagem pronta no WhatsApp. Nunca mais perdi uma oportunidade de fidelizar." },
  { nome: "Fernanda Lima", cidade: "Porto Alegre", texto: "O maior alívio foi o financeiro. Antes eu não sabia direito quanto tinha a receber e ficava ansiosa. Agora vejo exatamente o que já entrou, o que está aberto e quanto vou ganhar no mês. Dormir melhor virou efeito colateral." },
  { nome: "Patrícia Alves", cidade: "Brasília", texto: "Eu organizava closets incríveis e, ao mesmo tempo, me sentia desorganizada no meu próprio negócio. O Planner Organiza resolveu essa ironia. Hoje eu me apresento com muito mais confiança — e as clientes percebem." },
  { nome: "Renata Ferreira", cidade: "Recife", texto: "A Cléo me salvou. Eu falo ‘marca a Ana na sexta às 14h’ e ela já preenche tudo. Eu só confirmo e salvo. Parece bobagem, mas economiza um tempo absurdo no dia a dia." },
  { nome: "Ana Beatriz Rocha", cidade: "Florianópolis", texto: "Parei de usar planilha solta, WhatsApp e bloco de notas. Tudo ficou em um lugar só: clientes, propostas, agenda e dinheiro. Quando o negócio começou a crescer, eu não me perdi. Foi o melhor investimento que fiz no meu serviço." },
  { nome: "Isabela Martins", cidade: "Goiânia", texto: "As propostas com a minha marca mudaram a percepção das clientes. Elas me veem como profissional de alto padrão desde o primeiro contato. E o melhor: eu consigo fazer isso no celular, entre uma visita e outra." },
];

export default function LandingPage() {
  const [heroEmail, setHeroEmail] = useState("");
  // vídeo do tour: os navegadores só deixam tocar sozinho sem som; o botão recomeça com a narração
  const tourRef = useRef<HTMLVideoElement | null>(null);
  const [tourSom, setTourSom] = useState(false);
  // no celular (a maior parte do tráfego vem do Instagram) o tour é o vídeo em pé
  const [tourEmPe] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches);
  const ativarSomTour = () => {
    const v = tourRef.current;
    if (!v) return;
    v.muted = false;
    v.currentTime = 0;
    v.play().catch(() => {});
    setTourSom(true);
    rastrear("tour_som", "TourComSom", {}, true);
  };
  // o tour (8 a 10 MB) só começa a baixar e tocar quando chega perto da tela; sem som, pausa ao sair dela
  useEffect(() => {
    const v = tourRef.current;
    if (!v) return;
    if (typeof IntersectionObserver === "undefined") { v.play().catch(() => {}); return; }
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => { /* navegador bloqueou: fica o pôster */ });
      else if (v.muted) v.pause();
    }, { rootMargin: "200px 0px", threshold: 0.1 });
    obs.observe(v);
    return () => obs.disconnect();
  }, []);
  // título: o do anúncio (utm_content da lista), depois o do tema, depois o geral
  const tema = (typeof window !== "undefined" && tituloDoAnuncio(window.location.search))
    || TEMAS[(origemDaVisita().tema || "").toLowerCase()];
  const [heroSubmitting, setHeroSubmitting] = useState(false);
  const [heroMsg, setHeroMsg] = useState("");

  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const revealRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (document.readyState === "complete") preaquecerApp();
    else window.addEventListener("load", preaquecerApp, { once: true });
  }, []);

  useEffect(() => {
    const handleScroll = () => setHeaderScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add("visible"), i * 80);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealRefs.current.forEach((el) => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, []);

  const addRevealRef = (el: HTMLElement | null, index: number) => {
    revealRefs.current[index] = el;
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleHeroSubmit = async () => {
    if (!heroEmail || !heroEmail.includes("@")) {
      setHeroMsg("Por favor, insira um email válido.");
      return;
    }
    setHeroSubmitting(true);
    setHeroMsg("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: heroEmail, name: heroEmail.split("@")[0] }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || `Erro ${res.status}`);
      }
      localStorage.setItem("leadEmail", heroEmail);
      setHeroEmail("");
      setHeroMsg("✅ Ótimo! Levando você para criar sua conta...");
      rastrear("generate_lead", "Lead", { origem: "hero" });
      mostrarAbrindo();
      setTimeout(() => { window.location.href = linkCadastro(); }, 300);
    } catch (err: any) {
      setHeroMsg("❌ " + (err?.message || "Ocorreu um erro. Tente novamente."));
    } finally {
      setHeroSubmitting(false);
    }
  };

  const faqItems = [
    {
      q: "O que é a Cléo?",
      a: "É a assistente de voz do app, em versão de testes (Prévia), incluída no Plano Pro (mensal ou anual). Você fala, por exemplo, \"marca a Ana na sexta às 14h\", e ela abre o compromisso já preenchido. Por voz, ela cuida só da Agenda: propostas, financeiro e clientes continuam pelas telas do app. Ela não grava nada sozinha: você confere na tela e diz \"salvar\". Para entender o pedido, o texto do que você falou e os nomes das suas clientes são enviados a um serviço de inteligência artificial.",
    },
    {
      q: "Preciso ter experiência com tecnologia?",
      a: "Não. O Planner Organiza foi criado pensando em personal organizers, não em programadoras. A interface é intuitiva e você começa a usar em minutos — sem tutoriais longos.",
    },
    {
      q: "Tem app para celular?",
      a: "Sim, para Android e iPhone: é só baixar na Google Play ou na App Store e entrar com a mesma conta. Tudo o que você faz no celular aparece no computador, e o contrário também.",
    },
    {
      q: "Posso cancelar quando quiser?",
      a: "Sim. Sem fidelidade, sem multa, sem burocracia. Você pode cancelar a qualquer momento direto pelo painel da sua conta.",
    },
    {
      q: "Meus dados ficam seguros?",
      a: "Completamente. O sistema segue a LGPD e seus dados — e os dos seus clientes — são armazenados com segurança. Não vendemos dados: eles só passam pelos fornecedores necessários para o app funcionar, como explica a Política de Privacidade.",
    },
    {
      q: "Como funciona o período de teste?",
      a: "Criar a conta e fazer a sua primeira proposta, com PDF, não tem custo e não pede cartão. Para usar o sistema completo, você escolhe um plano, cadastra o cartão e tem 7 dias para testar antes da primeira cobrança. A data e o valor da primeira cobrança aparecem antes de confirmar, e nada é cobrado se você cancelar até lá.",
    },
    {
      q: "Posso personalizar as propostas com meu logo?",
      a: "Sim! Você pode incluir seu logo, suas cores e suas informações em todas as propostas. Seus clientes vão ver a sua marca, não a nossa.",
    },
    {
      q: "O Planner Organiza substitui o contador?",
      a: "Não. O app organiza seu financeiro e ajuda a acompanhar o DAS e o limite do MEI, mas não é contador e não substitui um. Os números de impostos são estimativas para você se organizar. Em caso de dúvida, procure um contador.",
    },
    {
      q: "Tem suporte em português?",
      a: "Sim, 100% em português. O suporte é pelo WhatsApp, em qualquer plano. A Clara, nossa assistente virtual, conhece o app de ponta a ponta e responde em poucos minutos. Se for um problema técnico, a nossa equipe assume.",
    },
  ];

  let revealIdx = 0;

  return (
    <div className="lp-page">

      {/* ── HEADER ── */}
      <header className={`lp-header${headerScrolled ? " scrolled" : ""}`}>
        <a href="#" className="lp-logo" onClick={(e) => { e.preventDefault(); scrollTo("inicio"); }}>
          <img src="/icon-192.png" alt="" className="lp-logo-icone" width="34" height="34" />
          Planner <span>Organiza</span>
        </a>
        <nav className="lp-nav">
          <a href="#experimente" onClick={(e) => { e.preventDefault(); scrollTo("experimente"); }}>Telas reais</a>
          <a href="#cleo" onClick={(e) => { e.preventDefault(); scrollTo("cleo"); }}>Cléo</a>
          <a href="#funcionalidades" onClick={(e) => { e.preventDefault(); scrollTo("funcionalidades"); }}>Funcionalidades</a>
          <a href="#planos" onClick={(e) => { e.preventDefault(); scrollTo("planos"); }}>Planos</a>
          <a href="#compromissos" onClick={(e) => { e.preventDefault(); scrollTo("compromissos"); }}>Compromissos</a>
          <a href="#como-funciona" onClick={(e) => { e.preventDefault(); scrollTo("como-funciona"); }}>Como funciona</a>
          <a href="#duvidas" onClick={(e) => { e.preventDefault(); scrollTo("duvidas"); }}>Dúvidas</a>
          <a href="#baixar" onClick={(e) => { e.preventDefault(); scrollTo("baixar"); }}>Baixar o app</a>
        </nav>
        <a href={`${APP_URL}/`} className="lp-header-cta" onClick={(e) => { rastrear("entrar", "CliqueEntrar", { origem: "cabecalho" }, true); e.currentTarget.href = linkEntrar(false); mostrarAbrindo(); }}>Entrar</a>
      </header>

      {/* ── HERO ── */}
      <section className="lp-hero lp-hero-com-foto" id="inicio">
        {/* três ambientes organizados se alternando no fundo (fotos do Unsplash) */}
        <div className="lp-hero-bg lp-hero-foto" role="img" aria-label="Ambientes organizados: closet, despensa e quarto de vestir">
          <i className="lp-slide s1" /><i className="lp-slide s2" /><i className="lp-slide s3" />
        </div>

        {/* Boas-vindas, iguais às do app e do site: celular animado, bordão, Continuar e "Já tem conta? Entrar" */}
        <div className="lp-hero-left lp-bv">
          <div className="lp-bv-bem">Bem-vinda ao Planner Organiza</div>
          {tema ? (
            <h1 className="lp-bv-bordao">{tema.titulo} <em>{tema.destaque}</em></h1>
          ) : (
            <h1 className="lp-bv-bordao">A casa delas em <em>ordem</em>.<br />O seu negócio <em>também</em>.</h1>
          )}
          <p className="lp-bv-prova">Preço, proposta e clientes num lugar só.</p>
          <button className="lp-btn-primary lp-bv-continuar" onClick={() => irParaCadastro("hero")}>Criar minha proposta</button>
          <a className="lp-bv-entrar" href={`${APP_URL}/?entrar=1`}
             onClick={(e) => { rastrear("entrar", "CliqueEntrar", { origem: "hero" }, true); e.currentTarget.href = linkEntrar(); mostrarAbrindo(); }}>
            Já tem conta? <b>Entrar</b>
          </a>
          <div className="lp-hero-app-baixar">
            <span>Também no celular:</span>
            <BotoesApp origem="hero" claro />
          </div>
        </div>

        <div className="lp-hero-right">
          <CelularAnimado />
        </div>
      </section>

      {/* ── TRUST BAR ── */}
      <div className="lp-trust-bar">
        <div className="lp-trust-item">🔒 <strong>Dados seguros</strong> &nbsp;LGPD compliant</div>
        <div className="lp-trust-item">⚡ <strong>Suporte rápido</strong> &nbsp;via WhatsApp</div>
        <div className="lp-trust-item">🏆 <strong>Proposta em</strong> &nbsp;menos de 5 minutos</div>
        <div className="lp-trust-item">💳 <strong>Cancele quando quiser</strong> &nbsp;sem burocracia</div>
      </div>

      {/* ── DORES ── */}
      <div className="lp-pains" id="dores">
        <div className="lp-pains-left lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <div className="lp-section-eyebrow">Você não está sozinha</div>
          <h2>A ironia de organizar<br /><em>a vida dos outros</em></h2>
          <p className="lp-section-sub">
            Você é especialista em transformar espaços. Mas nos bastidores, planilhas espalhadas,
            propostas no WhatsApp e finanças descontroladas te fazem sentir que não é profissional
            o suficiente — mesmo você sendo incrível no que faz.
          </p>
          <p style={{ fontSize: "0.9rem", color: "#D9B95E", marginTop: "1.5rem", fontWeight: 600 }}>
            O Planner Organiza foi criado para resolver exatamente isso.
          </p>
        </div>

        <div className="lp-pains-right">
          {[
            { icon: "💸", h: '"Não sei quanto cobrar sem perder o cliente"', p: "Precificação guiada com calculadora de diária, hora e complexidade do projeto." },
            { icon: "📄", h: '"Minha proposta não parece profissional"', p: "Propostas elegantes com logo, etapas e valor — prontas em menos de 5 minutos." },
            { icon: "📅", h: '"Minha agenda de clientes é uma bagunça"', p: "Todos os clientes, histórico e próximos contatos em um só lugar, sempre atualizado." },
            { icon: "😰", h: '"Tenho medo de não receber"', p: "Saiba exatamente quem pagou, quem está em aberto e quanto você vai ganhar este mês." },
            { icon: "🌱", h: '"Quando crescer, vou me perder"', p: "O sistema avisa quando é hora de retomar o contato com cada cliente — nunca perca uma oportunidade." },
          ].map((item, i) => (
            <div className="lp-pain-item lp-reveal" key={i} ref={(el) => addRevealRef(el, revealIdx++)}>
              <div className="lp-pain-icon">{item.icon}</div>
              <div className="lp-pain-text">
                <h4>{item.h}</h4>
                <p>{item.p}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── DEMONSTRAÇÃO INTERATIVA ── */}
      <section className="lp-section lp-demo" id="experimente">
        <TelasReais aoCadastrar={irParaCadastro} aoRastrear={rastrear} />
      </section>

      {/* ── TOUR EM VÍDEO ── */}
      <section className="lp-section lp-tour" id="tour">
        <div className="lp-features-header lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <div className="lp-section-eyebrow">Veja por dentro</div>
          <h2>O app em <em>1 minuto e meio</em></h2>
          <p className="lp-section-sub" style={{ margin: "0 auto" }}>
            Telas reais, com dados de exemplo: agenda, propostas, financeiro, MEI e relatórios.
          </p>
        </div>
        <div className={`lp-tour-video lp-reveal${tourEmPe ? " em-pe" : ""}`} ref={(el) => addRevealRef(el, revealIdx++)}>
          <video ref={tourRef} src={tourEmPe ? "/tour-planner-organiza-vertical.mp4" : "/tour-planner-organizer.mp4"}
                 poster={tourEmPe ? "/tour-planner-organiza-vertical.jpg" : "/tour-planner-organizer.jpg"}
                 muted loop playsInline controls preload="none"
                 onVolumeChange={(e) => { if (!e.currentTarget.muted) setTourSom(true); }}
                 aria-label="Tour rápido pelas telas do Planner Organiza, com narração" />
          {!tourSom && (
            <button className="lp-tour-som" onClick={ativarSomTour}>
              <span aria-hidden="true">🔊</span> Ativar som
            </button>
          )}
        </div>
      </section>

      {/* ── CLÉO: assistente de voz (novidade, em fase de testes) ── */}
      <section className="lp-cleo" id="cleo">
        <div className="lp-cleo-texto lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <div className="lp-section-eyebrow">Novidade no app <span className="lp-previa">Prévia</span></div>
          <h2>Fale com a <em>Cléo</em>.<br />Ela marca na sua agenda.</h2>
          <p className="lp-section-sub">
            A Cléo é a assistente de voz da Agenda do Planner Organiza. Você fala o compromisso do jeito que fala com
            uma amiga, ela deixa tudo preenchido. Você só confere e diz <strong>"salvar"</strong>.
          </p>
          <ul className="lp-cleo-frases">
            <li>“Marca a Ana na sexta às 14h”</li>
            <li>“Visita na casa da Carla amanhã às 9h”</li>
            <li>“Retorno com a Bia dia 10 às 16h”</li>
            <li>“Reunião com a arquiteta quinta às 11h”</li>
          </ul>
          <ul className="lp-proposal-points">
            <li>Abre o compromisso já preenchido: dia, hora, cliente e local</li>
            <li>Corrige por voz: “muda o valor para 500”, “passa para as 15h”</li>
            <li>Nada é gravado sem a sua confirmação</li>
            <li>Em português, no celular, com o microfone do próprio aparelho</li>
            <li>Inclusa no <strong>Plano Pro</strong>, mensal ou anual</li>
          </ul>
          <button className="lp-proposal-cta" onClick={() => irParaCadastro("cleo")}>
            Quero testar a Cléo
          </button>
          <p className="lp-cleo-nota">
            Em fase de testes: ela ainda está aprendendo e evolui a cada atualização do app. Confira sempre o que foi
            preenchido antes de salvar. Para entender o pedido, o texto falado e os nomes das clientes são enviados a um
            serviço de inteligência artificial.
          </p>
        </div>

        <div className="lp-cleo-cel lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)} aria-hidden="true">
          <div className="lp-cleo-tela">
            <div className="lp-cleo-topo"><span>Cléo</span><span className="lp-previa">Prévia</span></div>
            <div className="lp-cleo-bolha eu">Marca a Ana na sexta às 14h</div>
            <div className="lp-cleo-bolha ela">Abri o compromisso com a Ana. Confere e me diz “salvar”.</div>
            <div className="lp-cleo-form">
              <p className="lp-cleo-form-titulo">Novo compromisso</p>
              <div><span>Título</span><b>Visita</b></div>
              <div><span>Dia</span><b>20/11/2026</b></div>
              <div><span>Hora</span><b>14:00</b></div>
              <div><span>Cliente</span><b>Ana Souza</b></div>
              <div className="lp-cleo-salvar">Salvar</div>
            </div>
            <div className="lp-cleo-mic"><span>🎙️</span></div>
          </div>
        </div>

        <div className="lp-novidades lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <p className="lp-novidades-titulo">Também novo no app</p>
          <ul>
            <li><b>Resumo do dia no celular</b>Todo dia de manhã, o que fazer hoje, sem abrir o app.</li>
            <li><b>Assine pelo celular</b>Pague direto na Google Play ou na App Store, no mesmo plano do site.</li>
            <li><b>Entrar com Google ou Apple</b>Cadastro em poucos toques, sem criar senha.</li>
            <li><b>Aniversários e retornos</b>Na agenda, com o WhatsApp da cliente a um toque.</li>
          </ul>
        </div>
      </section>

      {/* ── COMO FUNCIONA: passos com telas reais ── */}
      <section className="lp-section lp-passos" id="como-funciona">
        <div className="lp-passos-header lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <div className="lp-section-eyebrow">Como funciona</div>
          <h2>Do preço ao retorno da cliente,<br /><em>em cinco passos.</em></h2>
          <p className="lp-section-sub">
            Telas reais do app, com dados de exemplo. Tudo o que você faz no celular aparece também no computador.
          </p>
        </div>
        <ol className="lp-passos-lista">
          {PASSOS.map((p, i) => (
            <li className={`lp-passo lp-reveal${i % 2 ? " inverso" : ""}`} key={p.video} ref={(el) => addRevealRef(el, revealIdx++)}>
              <div className="lp-passo-texto">
                <span className="lp-passo-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{p.titulo} <em>{p.destaque}</em></h3>
                <p>{p.texto}</p>
                <ul>{p.itens.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
              <div className="lp-passo-cel">
                <VideoCelular nome={p.video} alt={p.alt} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ── FEATURES ── */}
      <section className="lp-section lp-features" id="funcionalidades">
        <div className="lp-features-header lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <div className="lp-section-eyebrow">O que você ganha</div>
          <h2>Tudo para você <em>brilhar</em><br />com seus clientes</h2>
          <p className="lp-section-sub" style={{ margin: "0 auto" }}>
            Pare de cobrar pela hora. Comece a cobrar pelo resultado. E entregue uma experiência que impressiona desde o primeiro contato.
          </p>
        </div>
        <div className="lp-features-grid">
          {[
            { icon: "📋", h: "Propostas Elegantes", p: "Crie propostas com sua identidade visual, os ambientes e itens do projeto e o valor total. Gere o PDF em minutos e impressione antes mesmo de começar.", tag: "Sua marca em cada PDF" },
            { icon: "👩‍💼", h: "Gestão de Clientes", p: "Histórico completo de cada cliente, projetos anteriores, preferências e alertas de recontato. Nunca esqueça de ninguém importante.", tag: "Relacionamento duradouro" },
            { icon: "💰", h: "Financeiro e MEI", p: "Receitas, despesas, contas em aberto e previsão do mês. Na aba MEI, o DAS mês a mês e o limite do ano. O app não é contador: ele organiza para você conversar com o seu.", tag: "Sem mais ansiedade" },
            { icon: "📅", h: "Agenda que junta tudo", p: "Diárias, visitas e orçamentos, com o valor indo direto para o a receber. E na mesma agenda: serviços, retornos, aniversários e vencimentos.", tag: "Nada esquecido" },
            { icon: "🛍️", h: "Vendas e Estoque", p: "Venda caixas, cabides e organizadores à vista ou parcelado. O estoque baixa sozinho e você vê o custo e o lucro de cada venda.", tag: "↑ Lucro em cada venda" },
            { icon: "📤", h: "Relatórios e Exportação", p: "Resultado do mês, clientes, propostas e lucro de cada trabalho, comparados com o período anterior. Baixe em Excel, pronto para o contador.", tag: "Profissionalismo total" },
          ].map((f, i) => (
            <div className="lp-feature-card lp-reveal" key={i} ref={(el) => addRevealRef(el, revealIdx++)}>
              <div className="lp-feature-icon">{f.icon}</div>
              <h3>{f.h}</h3>
              <p>{f.p}</p>
              <span className="lp-feature-tag">{f.tag}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── PROPOSAL PREVIEW ── */}
      <div className="lp-proposal-preview">
        <div className="lp-proposal-left lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <div className="lp-section-eyebrow">Preview real</div>
          <h2>Uma proposta que<br /><em>fecha sozinha</em></h2>
          <p className="lp-section-sub">
            Seus clientes de alto padrão esperam profissionalismo desde o primeiro contato.
            Com o Planner Organiza, você envia uma proposta impecável — com logo, ambientes detalhados
            e valor — em menos de 5 minutos.
          </p>
          <ul className="lp-proposal-points">
            <li>Personalizada com seu nome e identidade visual</li>
            <li>Ambientes e itens do projeto descritos um a um</li>
            <li>Sinal, forma de pagamento e condições</li>
            <li>Em PDF, pronta para enviar por WhatsApp ou e-mail</li>
            <li>Aprovou? Sinal e saldo entram sozinhos no financeiro</li>
          </ul>
          <button className="lp-proposal-cta" onClick={() => irParaCadastro("preview_proposta")}>
            Criar minha primeira proposta
          </button>
        </div>

        <div className="lp-proposal-right lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <figure className="lp-proposal-real">
            <img src="/telas/pdf_dourado.webp" alt="Proposta em PDF real gerada pelo Planner Organiza, com o logotipo e a cor da organizer"
                 width={780} height={1103} loading="lazy" decoding="async" />
            <figcaption>PDF real gerado pelo Planner, com o logotipo e a cor da organizer</figcaption>
          </figure>
        </div>
      </div>

      {/* ── BEFORE AFTER ── */}
      <section className="lp-section lp-beforeafter">
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }} className="lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <div className="lp-section-eyebrow">Transformação</div>
          <h2>O antes e depois<br /><em>do seu negócio</em></h2>
          <p className="lp-section-sub" style={{ margin: "0 auto" }}>
            Assim como você transforma closets e cozinhas, o Planner Organiza transforma a gestão do seu negócio.
          </p>
        </div>

        <div className="lp-ba-grid lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <div className="lp-ba-card before">
            <div className="lp-ba-label before-label">😔 Antes</div>
            <div className="lp-ba-item"><span className="icon">📊</span><p>Planilhas espalhadas no Google Drive, Desktop e WhatsApp</p></div>
            <div className="lp-ba-item"><span className="icon">⏱️</span><p>Proposta levava <strong>horas</strong> pra montar e ainda ficava feia</p></div>
            <div className="lp-ba-item"><span className="icon">😬</span><p>Sem saber exatamente quanto entrou e quanto saiu no mês</p></div>
            <div className="lp-ba-item"><span className="icon">🤦</span><p>Cliente importante que precisava de retorno... esquecido</p></div>
            <div className="lp-ba-item"><span className="icon">🎭</span><p>Sensação constante de que <strong>"não sou profissional de verdade"</strong></p></div>
          </div>

          <div className="lp-ba-arrow">→</div>

          <div className="lp-ba-card after">
            <div className="lp-ba-label after-label">✨ Depois</div>
            <div className="lp-ba-item"><span className="icon">🗂️</span><p>Tudo em um painel: clientes, propostas, vendas e finanças</p></div>
            <div className="lp-ba-item"><span className="icon">⚡</span><p>Proposta elegante enviada em <strong>menos de 5 minutos</strong></p></div>
            <div className="lp-ba-item"><span className="icon">📈</span><p>Clareza total sobre receitas, gastos e previsão do próximo mês</p></div>
            <div className="lp-ba-item"><span className="icon">🔔</span><p>Alertas de recontato automáticos — nunca mais esqueça ninguém</p></div>
            <div className="lp-ba-item"><span className="icon">💪</span><p>Confiança de uma profissional que atende clientes de <strong>alto padrão</strong></p></div>
          </div>
        </div>
      </section>

      {/* ── DEPOIMENTOS (recebidos pelo WhatsApp, enviados pela dona em 26/12/2026) ── */}
      <section className="lp-section lp-testimonials" id="depoimentos">
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }} className="lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <div className="lp-section-eyebrow">Depoimentos</div>
          <h2>Organizers que já estão<br /><em>no controle do próprio negócio</em></h2>
        </div>
        <div className="lp-t-grid lp-depoimentos lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)} tabIndex={0} role="group" aria-label="Depoimentos de personal organizers">
          {DEPOIMENTOS.map((d) => (
            <figure className="lp-t-card lp-depoimento" key={d.nome}>
              <blockquote className="lp-t-text">“{d.texto}”</blockquote>
              <figcaption className="lp-t-author">
                <span className="lp-t-avatar" aria-hidden="true">{d.nome[0]}</span>
                <span>
                  <span className="lp-t-name">{d.nome}</span>
                  <span className="lp-t-role">Personal Organizer em {d.cidade}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ── COMPROMISSOS ── */}
      <section className="lp-section lp-testimonials" id="compromissos">
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }} className="lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <div className="lp-section-eyebrow">Nossos compromissos</div>
          <h2>Experimente <em>sem risco</em></h2>
          <p className="lp-section-sub" style={{ margin: "0 auto" }}>O que você pode esperar do Planner Organiza desde o primeiro dia.</p>
        </div>
        <div className="lp-t-grid">
          {[
            { icone: "🗓️", titulo: "Primeira proposta sem cartão", texto: "Depois, use tudo por 7 dias antes de pagar. Se não for para você, é só cancelar antes do fim: nada é cobrado." },
            { icone: "💬", titulo: "Suporte que responde rápido", texto: "Ficou com dúvida? Chame no WhatsApp: a Clara, nossa assistente, explica o app passo a passo. Problema técnico vai direto para a equipe." },
            { icone: "🔒", titulo: "Seus dados protegidos", texto: "Seguimos a LGPD. Os dados das suas clientes ficam guardados com segurança e nunca são vendidos." },
            { icone: "↩️", titulo: "Cancele quando quiser", texto: "Sem fidelidade e sem multa. Você cancela pela sua conta, sem precisar pedir para ninguém." },
          ].map((c) => (
            <div className="lp-t-card lp-compromisso lp-reveal" key={c.titulo} ref={(el) => addRevealRef(el, revealIdx++)}>
              <span className="lp-compromisso-icone" aria-hidden="true">{c.icone}</span>
              <h3>{c.titulo}</h3>
              <p>{c.texto}</p>
            </div>
          ))}
        </div>
        <div className="lp-convite-relato lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <p>Já usa o Planner Organiza? Conte como está sendo: a sua história pode aparecer aqui.</p>
          <a href="https://wa.me/5531987428641?text=Ol%C3%A1!%20Quero%20contar%20como%20est%C3%A1%20sendo%20usar%20o%20Planner%20Organiza"
             className="lp-btn-primary" target="_blank" rel="noreferrer"
             onClick={() => rastrear("contar_experiencia", "ContarExperiencia", { origem: "compromissos" }, true)}>
            Contar minha experiência
          </a>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section className="lp-section lp-pricing" id="planos">
        <div style={{ marginBottom: "3.5rem" }} className="lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <div className="lp-section-eyebrow">Planos</div>
          <h2>Cobre o preço certo e trabalhe como<br /><em>a profissional que você já é</em></h2>
          <p className="lp-section-sub" style={{ margin: "0 auto" }}>
            Acesso completo em todos os planos. A diferença está só no compromisso e no quanto você economiza.
            Faça a primeira proposta sem cartão e use tudo por 7 dias antes de pagar.
          </p>
        </div>
        <div className="lp-pricing-grid tres">
          {/* Mensal */}
          <div className="lp-pricing-card lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
            <p className="lp-pricing-plan">Flexível</p>
            <h3>Mensal</h3>
            <p className="lp-pricing-desc">Sem fidelidade. Assine, use e cancele quando quiser.</p>
            <div className="lp-price-row">
              <p className="lp-price-val"><sup>R$</sup>29,90</p>
              <p className="lp-price-period">por mês · 7 dias de teste</p>
            </div>
            <ul className="lp-features-list">
              <li>Clientes e propostas ilimitados</li>
              <li>Propostas profissionais em PDF</li>
              <li>Financeiro completo</li>
              <li>Pós-organização e recontato</li>
              <li>Relatórios e dashboards</li>
              <li>App Android e iPhone + acesso web</li>
              <li>Cléo, agenda por voz <span className="lp-previa">Prévia</span></li>
            </ul>
            <button className="lp-btn-plan outline" onClick={() => irParaCadastro("plano_mensal")}>
              Testar por 7 dias
            </button>
          </div>

          {/* Trimestral */}
          <div className="lp-pricing-card lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
            <p className="lp-pricing-plan">Equilíbrio</p>
            <h3>Trimestral</h3>
            <span className="lp-badge-desconto">−11%</span>
            <p className="lp-pricing-desc" style={{ marginTop: "0.75rem" }}>R$ 79,90 a cada 3 meses. R$ 9,80 a menos por trimestre.</p>
            <div className="lp-price-row">
              <p className="lp-price-val"><sup>R$</sup>26,63</p>
              <p className="lp-price-period">por mês · 7 dias de teste</p>
            </div>
            <ul className="lp-features-list">
              <li>Tudo do plano Mensal</li>
              <li>Clientes e propostas ilimitados</li>
              <li>Propostas profissionais em PDF</li>
              <li>Financeiro completo</li>
              <li>Pós-organização e recontato</li>
              <li>Relatórios e dashboards</li>
              <li>App Android e iPhone + acesso web</li>
              <li>Cléo, agenda por voz <span className="lp-previa">Prévia</span></li>
            </ul>
            <button className="lp-btn-plan outline" onClick={() => irParaCadastro("plano_trimestral")}>
              Testar por 7 dias
            </button>
          </div>

          {/* Anual */}
          <div className="lp-pricing-card featured lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
            <p className="lp-pricing-plan">✦ Melhor preço</p>
            <h3>Anual</h3>
            <span className="lp-badge-popular">−44% · R$ 158,90 de economia no ano</span>
            <p className="lp-pricing-desc" style={{ marginTop: "0.75rem" }}>R$ 199,90 por ano. Menos de R$ 0,55 por dia.</p>
            <div className="lp-price-row">
              <p className="lp-price-val"><sup>R$</sup>16,66</p>
              <p className="lp-price-period">por mês · 7 dias de teste</p>
            </div>
            <ul className="lp-features-list">
              <li>Tudo do plano Mensal</li>
              <li>Clientes e propostas ilimitados</li>
              <li>Propostas profissionais em PDF</li>
              <li>Financeiro completo</li>
              <li>Pós-organização e recontato</li>
              <li>Relatórios e dashboards</li>
              <li>App Android e iPhone + acesso web</li>
              <li>Cléo, agenda por voz <span className="lp-previa">Prévia</span></li>
            </ul>
            <button className="lp-btn-plan solid" onClick={() => irParaCadastro("plano_anual")}>
              Testar por 7 dias
            </button>
          </div>
        </div>

        <div className="lp-sem-risco lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
          <strong>7 dias para testar.</strong> Use o Planner completo com as suas clientes reais e cancele antes do fim se não quiser continuar.
          Depois, você também cancela quando quiser, sem multa e sem fidelidade.
        </div>
        <p className="lp-conta">Faça a conta: um orçamento a mais fechado no ano já paga o plano anual inteiro.</p>
      </section>

      {/* ── BAIXE O APP ── */}
      <section className="lp-baixar" id="baixar">
        <div className="lp-baixar-inner">
          <div className="lp-baixar-texto lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
            <div className="lp-section-eyebrow">Android e iPhone</div>
            <h2>O seu negócio,<br /><em>no bolso.</em></h2>
            <p>
              Atenda a cliente, mande a proposta e confira o financeiro de onde estiver.
              A mesma conta funciona no celular e no computador.
            </p>
            <BotoesApp origem="secao_baixar" claro />
            <p className="lp-baixar-nota">
              Baixe na Google Play ou na App Store e entre com a mesma conta do computador.
            </p>
          </div>
          <img className="lp-baixar-img" src="/app-celulares.webp" width="670" height="564" loading="lazy"
               alt="Três telas do app Planner Organiza: agenda, início com o lucro do mês e precificação" />
        </div>
      </section>

      {/* ── DÚVIDAS ── */}
      <section className="lp-section lp-faq" id="duvidas">
        <div className="lp-faq-inner">
          <div className="lp-faq-header lp-reveal" ref={(el) => addRevealRef(el, revealIdx++)}>
            <h2>Ficou alguma <em>dúvida?</em></h2>
            <p className="lp-section-sub">
              Separamos as respostas para as perguntas mais comuns. Se a sua não estiver aqui, é só mandar uma mensagem.
            </p>
          </div>
          <div className="lp-duvida-card">
            <h3>Ainda tem alguma dúvida?</h3>
            <p>Fale com a gente no WhatsApp. A Clara, nossa assistente virtual, responde em poucos minutos, das 8h às 22h.</p>
            <a href="https://wa.me/5531987428641?text=Ol%C3%A1!%20Tenho%20uma%20d%C3%BAvida%20sobre%20o%20Planner%20Organiza"
               className="lp-btn-primary" target="_blank" rel="noreferrer"
               onClick={() => rastrear("whatsapp", "Contact", { origem: "duvidas" })}>
              Enviar uma mensagem
            </a>
          </div>
          {faqItems.map((item, i) => (
            <div className="lp-faq-item" key={i}>
              <button
                className="lp-faq-q"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                {item.q}
                <span className={`arrow${openFaq === i ? " open" : ""}`}>+</span>
              </button>
              <div className={`lp-faq-a${openFaq === i ? " open" : ""}`}>
                {item.a}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FOOTER CTA ── */}
      <div className="lp-footer-cta">
        <h2>Pronta para se sentir<br />profissional de verdade?</h2>
        <p>
          Organize o seu negócio com o mesmo cuidado que você dedica aos espaços das suas clientes.
          Comece hoje: a sua primeira proposta não pede cartão.
        </p>
        <div className="lp-footer-cta-actions">
          <button className="lp-btn-white" onClick={() => irParaCadastro("rodape")}>
            Criar minha proposta
          </button>
          <BotoesApp origem="rodape" claro />
          <a href="https://wa.me/5531987428641" className="lp-btn-outline-white" target="_blank" rel="noreferrer">
            Falar no WhatsApp
          </a>
        </div>
      </div>

      {/* ── FOOTER ── */}
      <footer className="lp-footer">
        <div className="lp-footer-marca">
          <span>© {new Date().getFullYear()} Planner Organiza. Feito com 💛 para personal organizers.</span>
          <span className="lp-footer-empresa">Tâmara Cavalcante · CNPJ 40.278.995/0001-71</span>
          <div className="lp-redes">
            <a href="https://www.instagram.com/plannerorganiza/" target="_blank" rel="noreferrer" aria-label="Instagram do Planner Organiza"
               onClick={() => rastrear("abrir_rede", "AbrirRede", { rede: "instagram" }, true)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 1.8c-3.1 0-3.5 0-4.7.1-1.1.1-1.7.2-2.1.4-.5.2-.9.4-1.3.8-.4.4-.6.8-.8 1.3-.1.4-.3 1-.4 2.1C2.6 9.9 2.6 10.3 2.6 12s0 3.5.1 4.7c.1 1.1.2 1.7.4 2.1.2.5.4.9.8 1.3.4.4.8.6 1.3.8.4.1 1 .3 2.1.4 1.2.1 1.6.1 4.7.1s3.5 0 4.7-.1c1.1-.1 1.7-.2 2.1-.4.5-.2.9-.4 1.3-.8.4-.4.6-.8.8-1.3.1-.4.3-1 .4-2.1.1-1.2.1-1.6.1-4.7s0-3.5-.1-4.7c-.1-1.1-.2-1.7-.4-2.1-.2-.5-.4-.9-.8-1.3-.4-.4-.8-.6-1.3-.8-.4-.1-1-.3-2.1-.4C15.5 4 15.1 4 12 4zm0 3.1a4.9 4.9 0 110 9.8 4.9 4.9 0 010-9.8zm0 8.1a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4zm6.2-8.3a1.1 1.1 0 11-2.3 0 1.1 1.1 0 012.3 0z"/></svg>
            </a>
            <a href="https://www.tiktok.com/@plannerorganiza" target="_blank" rel="noreferrer" aria-label="TikTok do Planner Organiza"
               onClick={() => rastrear("abrir_rede", "AbrirRede", { rede: "tiktok" }, true)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0115.5 3h-3.1v12.4a2.6 2.6 0 11-1.8-2.5V9.7a5.7 5.7 0 104.9 5.7V9.1a7.3 7.3 0 004.3 1.4V7.4a4.3 4.3 0 01-3.2-1.6z"/></svg>
            </a>
            <a href="https://www.youtube.com/@Plannerorganiza" target="_blank" rel="noreferrer" aria-label="YouTube do Planner Organiza"
               onClick={() => rastrear("abrir_rede", "AbrirRede", { rede: "youtube" }, true)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 00-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 00.5 6.2 31 31 0 000 12a31 31 0 00.5 5.8 3 3 0 002.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 002.1-2.1A31 31 0 0024 12a31 31 0 00-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>
            </a>
          </div>
        </div>
        <div className="lp-footer-links">
          <a href="/termos">Termos de Uso</a>
          <a href="/privacidade">Política de Privacidade</a>
          <a href="/excluir-conta">Excluir conta</a>
          <a href={linkPlay()} target="_blank" rel="noreferrer" onClick={() => irParaPlay("rodape_links")}>App Android</a>
          <a href={linkAppStore()} target="_blank" rel="noreferrer" onClick={() => rastrear("abrir_app_store", "AbrirAppStore", { origem: "rodape_links" }, true)}>App iPhone</a>
          <a href="/quanto-cobrar-personal-organizer">Quanto cobrar</a>
          <a href="/indique" onClick={() => rastrear("abrir_afiliadas", "AbrirAfiliadas", { origem: "rodape" }, true)}>Indique e ganhe</a>
          <a href="/suporte">Suporte</a>
          <a href="https://wa.me/5531987428641" target="_blank" rel="noreferrer">Contato</a>
        </div>
      </footer>

      {/* ── WHATSAPP FLOAT ── */}
      <a
        href="https://wa.me/5531987428641?text=Ol%C3%A1!%20Tenho%20interesse%20no%20Planner%20Organiza"
        className="lp-wa-float"
        target="_blank"
        rel="noreferrer"
        title="Fale conosco no WhatsApp"
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </a>

      {/* Spin animation for login button loader */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
