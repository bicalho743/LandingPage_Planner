// Roda no fim do "npm run build": desenha as páginas públicas com o React (dist/ssr/entry-server.js) e grava o HTML de
// cada uma em dist/public/prerender.json. O servidor (server/vite.ts) põe esse HTML dentro do <div id="root">.
// Se alguma página der erro, ela só fica sem o HTML pronto (o site continua funcionando como antes).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { render } = await import(pathToFileURL(path.join(raiz, "dist/ssr/entry-server.js")).href);

const ROTAS = ["/", "/planos", "/indique", "/indique/termos", "/suporte", "/excluir-conta"];
const saida = {};
for (const rota of ROTAS) {
  try {
    const html = render(rota);
    const h1 = (html.match(/<h1[\s>]/g) || []).length;
    saida[rota] = html;
    console.log(`prerender ${rota}: ${html.length} caracteres, ${h1} h1`);
  } catch (e) {
    console.warn(`prerender ${rota}: erro (${String(e && e.message).split("\n")[0]}), segue sem HTML pronto`);
  }
}
fs.writeFileSync(path.join(raiz, "dist/public/prerender.json"), JSON.stringify(saida));
fs.rmSync(path.join(raiz, "dist/ssr"), { recursive: true, force: true });
