// Gera o HTML pronto das páginas públicas na hora da publicação (scripts/prerender.mjs). Assim o Google, o Bing e as IAs
// leem o texto e o título da página sem rodar JavaScript. No navegador o React desenha a página de novo por cima.
import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import App from "./App";

export function render(caminho: string): string {
  return renderToString(
    <Router ssrPath={caminho}>
      <App />
    </Router>,
  );
}
