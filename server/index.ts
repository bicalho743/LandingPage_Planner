import express, { type Request, Response, NextFunction } from "express";
import { createServer } from "http";
import { setupVite, serveStatic, log } from "./vite";
import { addContactToBrevo } from "./brevo";

// Só a página de vendas: sem banco, sem login e sem pagamento. Contas, planos e Stripe ficam no sistema
// (bicalho743/PlannerOrganizer). A parte antiga (Neon, webhooks, /api/admin) saiu em 02/12/2026.
const app = express();

// Middleware para forçar HTTPS em produção
const forceHttps = (req: Request, res: Response, next: NextFunction) => {
  // Apenas em produção e se não for uma requisição local
  if (process.env.NODE_ENV === 'production' &&
      req.headers['x-forwarded-proto'] === 'http') {
    // Remove a porta da URL se estiver presente
    const host = req.headers.host?.split(':')[0];
    return res.redirect(301, `https://${host}${req.url}`);
  }
  next();
};

// promo.plannerorganiza.com.br virou o domínio principal: links antigos (anúncios, bio, UTMs)
// continuam funcionando e caem na mesma página do plannerorganiza.com.br.
app.use((req: Request, res: Response, next: NextFunction) => {
  const host = (req.headers.host || "").toLowerCase();
  if (host.startsWith("promo.")) return res.redirect(301, `https://plannerorganiza.com.br${req.originalUrl}`);
  next();
});

// Páginas legais no domínio do app (padrão Candeia Tec): o texto oficial fica no sistema web,
// então /privacidade e /termos levam para lá (o link curto vale nas lojas e no rodapé).
const PAGINAS_LEGAIS: Record<string, string> = {
  "/privacidade": "https://app.plannerorganiza.com.br/?show_politica=true",
  "/termos": "https://app.plannerorganiza.com.br/?show_termos=true",
};
app.use((req: Request, res: Response, next: NextFunction) => {
  const caminho = req.path.replace(/\/+$/, "") || "/";
  const destino = PAGINAS_LEGAIS[caminho];
  if (destino) return res.redirect(302, destino);
  // /suporte/ e /excluir-conta/ (com barra, como nas lojas) caem na mesma página sem barra
  if (req.path.length > 1 && req.path.endsWith("/") && !req.path.includes(".")) {
    const q = req.originalUrl.slice(req.path.length);
    return res.redirect(301, caminho + q);
  }
  next();
});

// Aplica o middleware de redirecionamento HTTPS
app.use(forceHttps);

// Endereços da parte antiga, que ainda podem estar em link salvo ou no Google
const APP = "https://app.plannerorganiza.com.br/";
const PAGINAS_ANTIGAS: Record<string, string> = {
  "/home": "/", "/checkout": "/planos", "/login": APP, "/dashboard": APP, "/sincronizar": APP, "/sucesso": APP, "/cancelado": "/planos",
  "/teste": "/", "/teste-webhook": "/", "/webhook-manual": "/", "/testar-stripe": "/", "/teste-email": "/",
};
app.use((req: Request, res: Response, next: NextFunction) => {
  const destino = PAGINAS_ANTIGAS[req.path];
  if (destino) return res.redirect(302, destino);
  next();
});

app.use(express.json({ limit: "20kb" }));

// Arquivos do app (Streamlit) para a landing baixar em segundo plano: quem toca em "Continuar" já tem quase tudo no
// celular e o app abre bem mais rápido na primeira visita. A lista vem do index.html do app (muda quando o Streamlit
// é atualizado) e fica guardada por 15 minutos. O navegador guarda os arquivos por 1 ano (imutáveis).
let appAssets: { em: number; lista: string[] } = { em: 0, lista: [] };
app.get("/api/app-assets", async (_req: Request, res: Response) => {
  try {
    if (Date.now() - appAssets.em > 15 * 60 * 1000) {
      const base = "https://app.plannerorganiza.com.br/";
      const html = await (await fetch(base, { signal: AbortSignal.timeout(5000) })).text();
      const achados = Array.from(html.matchAll(/(?:src|href)="\.\/(static\/(?:js|css|media)\/[^"]+\.(?:js|css|woff2))"/g))
        .map((m) => base + m[1]);
      // 2ª leva: as peças que o Streamlit só pede ao desenhar as boas-vindas (campos, botões, rótulos), achadas
      // pelo nome dentro do arquivo principal do app
      const principal = html.match(/src="\.\/(static\/js\/index\.[^"]+\.js)"/);
      if (principal) {
        const js = await (await fetch(base + principal[1], { signal: AbortSignal.timeout(5000) })).text();
        const nomes = ["IFrame", "IFrameUtil", "rehype-raw", "hastscript", "web-namespaces", "TextInput", "Input",
          "requiredField", "Autocomplete", "useFormValidation", "useTextField", "useFormReset", "useField",
          "ErrorOutline.esm", "Cancel.esm", "WidgetLabel", "styled-components", "WidgetLabelHelpIcon",
          "useBasicWidgetState", "useDebouncedCallback", "InputInstructions", "inputUtils", "useUpdateUiValue",
          "Button", "Checkbox", "Radio", "ButtonGroup", "Selectbox"];
        for (const m of Array.from(js.matchAll(/([A-Za-z0-9_.-]+)\.([A-Za-z0-9_-]{8})\.js/g))) {
          if (nomes.includes(m[1])) achados.push(base + "static/js/" + m[0]);
        }
      }
      if (achados.length) appAssets = { em: Date.now(), lista: Array.from(new Set(achados)) };
    }
    res.set("Cache-Control", "public, max-age=900").json({ arquivos: appAssets.lista });
  } catch (e) {
    res.json({ arquivos: appAssets.lista });
  }
});

// Contato deixado na página: vai para a lista do Brevo. Responde na hora para não segurar a ida ao cadastro.
app.post("/api/leads", (req: Request, res: Response) => {
  const name = String(req.body?.name || "").trim().slice(0, 120);
  const email = String(req.body?.email || "").trim().slice(0, 200);
  if (!name || !email) return res.status(400).json({ success: false, message: "Nome e e-mail são obrigatórios." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ success: false, message: "Formato de e-mail inválido." });
  res.status(200).json({ success: true, message: "Lead recebido com sucesso!" });
  addContactToBrevo(name, email).catch(() => console.error("❌ Lead não enviado ao Brevo"));
});

// Qualquer outro endereço /api não existe (antes caía nas rotas antigas ou na página)
app.use("/api", (_req: Request, res: Response) => res.status(404).json({ message: "Não encontrado" }));

(async () => {
  const server = createServer(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    console.error("Erro:", err?.message);
    res.status(status).json({ message: status < 500 ? message : "Erro interno" });
  });

  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Função para encontrar uma porta livre automaticamente
  let port = process.env.PORT ? parseInt(process.env.PORT) : 5000;
  
  server.on("error", (err: any) => {
    if (err.code === "EADDRINUSE") {
      console.warn(`🚨 Porta ${port} já está em uso. Tentando porta ${port + 1}...`);
      port++;
      server.listen(port, "0.0.0.0");
    } else {
      console.error("❌ Erro ao iniciar o servidor:", err);
    }
  });

  server.listen(port, "0.0.0.0", () => {
    console.log(`✅ Servidor rodando na porta ${port}`);
  });
})();
