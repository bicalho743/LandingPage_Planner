import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer, createLogger } from "vite";
import { type Server } from "http";
import viteConfig from "../vite.config";
import { nanoid } from "nanoid";
import { TITULOS_ANUNCIO } from "../shared/tituloAnuncio";

const viteLogger = createLogger();

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      },
    },
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html",
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`,
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath = path.resolve(import.meta.dirname, "public");

  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  // /assets tem o hash no nome (muda a cada build): pode ficar guardado 1 ano no navegador e no Cloudflare.
  // O resto (index.html, vídeos, imagens sem hash) segue revalidando a cada visita.
  app.use("/assets", express.static(path.join(distPath, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }));
  // Página de conteúdo (HTML pronto, sem React): "Quanto cobrar como personal organizer". O endereço com .html leva ao oficial.
  const QUANTO_COBRAR = "/quanto-cobrar-personal-organizer";
  app.get(`${QUANTO_COBRAR}.html`, (req, res) => res.redirect(301, QUANTO_COBRAR + req.originalUrl.slice(req.path.length)));
  app.get(QUANTO_COBRAR, (_req, res) => res.sendFile(path.resolve(distPath, "quanto-cobrar-personal-organizer.html")));
  // Privacidade e termos em HTML pronto no domínio principal (gerados por scripts/gerar_legais.py a partir do texto do sistema)
  for (const nome of ["privacidade", "termos"]) {
    app.get(`/${nome}.html`, (req, res) => res.redirect(301, `/${nome}` + req.originalUrl.slice(req.path.length)));
    app.get(`/${nome}`, (_req, res) => res.sendFile(path.resolve(distPath, `${nome}.html`)));
  }

  app.get("/index.html", (req, res) => res.redirect(301, "/" + req.originalUrl.slice(req.path.length)));
  // index: false: a página inicial também passa pela montagem abaixo (título e endereço oficial)
  app.use(express.static(distPath, { index: false }));

  // Cada endereço sai do servidor com título, descrição e endereço oficial próprios: o Google e as prévias de link
  // (WhatsApp, Instagram, Facebook) leem o HTML antes do React rodar. Endereço que não existe responde 404 e pede ao
  // Google para não guardar (antes devolvia a página inicial como se fosse válida).
  const indexPath = path.resolve(distPath, "index.html");
  const base = fs.readFileSync(indexPath, "utf-8");
  type Meta = { titulo: string; descricao: string; ogTitulo?: string; ogDescricao?: string; imagem?: string; imagemAlt?: string; indexar?: boolean; cabeca?: string };
  // HTML pronto de cada página (scripts/prerender.mjs, feito no build): o Google e as IAs leem o texto sem rodar JavaScript
  let preRender: Record<string, string> = {};
  try { preRender = JSON.parse(fs.readFileSync(path.resolve(distPath, "prerender.json"), "utf-8")); } catch { /* sem o arquivo, segue sem */ }
  const SITE = "https://plannerorganiza.com.br";
  const montar = (caminho: string, m: Meta) => {
    let html = base
      .replace(/<title>[^<]*<\/title>/, `<title>${m.titulo}</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, `$1${m.descricao}`)
      .replace(/(<meta property="og:title" content=")[^"]*/, `$1${m.ogTitulo || m.titulo}`)
      .replace(/(<meta property="og:description" content=")[^"]*/, `$1${m.ogDescricao || m.descricao}`)
      .replace(/(<meta property="og:url" content=")[^"]*/, `$1${SITE}${caminho}`);
    if (m.imagem) {
      html = html
        .replace(/(<meta property="og:image" content=")[^"]*/, `$1${SITE}${m.imagem}`)
        .replace(/(<meta property="og:image:secure_url" content=")[^"]*/, `$1${SITE}${m.imagem}`);
    }
    if (m.imagemAlt) html = html.replace(/(<meta property="og:image:alt" content=")[^"]*/, `$1${m.imagemAlt}`);
    const extra = (m.indexar === false
      ? `<meta name="robots" content="noindex" />`
      : `<link rel="canonical" href="${SITE}${caminho}" />`) + (m.cabeca || "");
    const pronto = m.indexar === false ? undefined : preRender[caminho];
    if (pronto) html = html.replace('<div id="root"></div>', () => `<div id="root">${pronto}</div>`);
    return html.replace("</head>", () => `    ${extra}
  </head>`);
  };
  // Home: a 1ª foto do topo começa a baixar junto com a página (antes só depois do JavaScript) e os dados da empresa e do
  // app para o Google (preço do mensal e links das lojas).
  const DADOS_HOME = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE}/#empresa`, name: "Planner Organiza", url: `${SITE}/`,
        logo: `${SITE}/icon-192.png`, email: "contato@candeiatec.com.br",
        sameAs: ["https://www.instagram.com/plannerorganiza/",
          "https://play.google.com/store/apps/details?id=com.plannerorganiza.app",
          "https://apps.apple.com/br/app/planner-organiza/id6832855561"] },
      { "@type": "SoftwareApplication", name: "Planner Organiza", url: `${SITE}/`, inLanguage: "pt-BR",
        applicationCategory: "BusinessApplication", operatingSystem: "Android, iOS, Web",
        description: "App da personal organizer: precificação, proposta em PDF com a sua marca, clientes, agenda e financeiro.",
        publisher: { "@id": `${SITE}/#empresa` },
        downloadUrl: ["https://play.google.com/store/apps/details?id=com.plannerorganiza.app",
          "https://apps.apple.com/br/app/planner-organiza/id6832855561"],
        offers: { "@type": "Offer", price: "59.90", priceCurrency: "BRL", url: `${SITE}/planos` } },
    ],
  };
  const HOME_CABECA = `
    <link rel="preload" as="image" href="/hero-closet-m.jpg" media="(max-width: 900px)" fetchpriority="high" />
    <link rel="preload" as="image" href="/hero-closet.jpg" media="(min-width: 901px)" fetchpriority="high" />
    <script type="application/ld+json">${JSON.stringify(DADOS_HOME)}</script>`;
  const PAGINAS: Record<string, Meta> = {
    "/": {
      titulo: "Planner Organiza: app para personal organizer com precificação e proposta em PDF",
      descricao: "O app da personal organizer: calcule o valor da sua hora, monte a proposta em PDF com a sua marca e cuide de clientes, agenda e financeiro. A primeira proposta não pede cartão.",
      ogTitulo: "Planner Organiza — o app da personal organizer",
      cabeca: HOME_CABECA,
    },
    "/planos": {
      titulo: "Planos e preços · Planner Organiza",
      descricao: "Planos do Planner Organiza, o app da personal organizer: mensal, trimestral e anual. A primeira proposta não pede cartão.",
    },
    "/indique": {
      titulo: "Indique e ganhe 25% · Planner Organiza",
      descricao: "Programa de afiliadas: 25% de cada pagamento da indicada, por Pix todo mês. Quem usa o seu código ganha 10% off no plano anual.",
      ogTitulo: "Indique o Planner e ganhe 25% por 12 meses",
      imagem: "/og-indique.jpg?v=1",
      imagemAlt: "Programa de afiliadas do Planner Organiza: ganhe 25% por 12 meses",
    },
    "/indique/termos": {
      titulo: "Termos do programa de afiliadas · Planner Organiza",
      descricao: "Regras do programa de afiliadas do Planner Organiza: comissão, pagamento por Pix e prazos.",
    },
    "/suporte": {
      titulo: "Suporte · Planner Organiza",
      descricao: "Dúvidas sobre conta, planos, cobrança e uso do Planner Organiza, o app da personal organizer.",
    },
    "/excluir-conta": {
      titulo: "Excluir conta · Planner Organiza",
      descricao: "Como excluir a sua conta do Planner Organiza e os seus dados.",
    },
    "/registro": { titulo: "Planner Organiza", descricao: "Levando você para criar a sua conta.", indexar: false },
  };
  const prontas = new Map(Object.entries(PAGINAS).map(([c, m]) => [c, montar(c, m)]));
  // Home para quem vem de um anúncio da lista: o HTML já sai com o título dele (mesma marcação do React, para não piscar)
  const homeDoAnuncio = new Map(Array.from(TITULOS_ANUNCIO, ([c, t]) => [c, prontas.get("/")!.replace(
    /<h1 class="lp-bv-bordao">[\s\S]*?<\/h1>/, () => `<h1 class="lp-bv-bordao">${t.titulo} <em>${t.destaque}</em></h1>`)]));
  const naoEncontrada = montar("/", { titulo: "Página não encontrada · Planner Organiza", descricao: "Esta página não existe.", indexar: false });

  // fall through to index.html if the file doesn't exist
  app.use("*", (req, res) => {
    const caminho = req.originalUrl.split("?")[0].replace(/\/+$/, "") || "/";
    const busca = req.originalUrl.split("?").slice(1).join("?");
    const html = (caminho === "/" && homeDoAnuncio.get(new URLSearchParams(busca).get("utm_content") || "")) || prontas.get(caminho);
    if (html) return res.type("html").send(html);
    res.status(404).type("html").send(naoEncontrada);
  });
}
