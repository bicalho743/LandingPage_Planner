// Título principal conforme o anúncio que trouxe a visita (utm_content). Textos iguais aos dos anúncios, aprovados pelo dono em
// 19/12/2026. Usado pelo servidor (server/vite.ts: o HTML já sai com o título certo, sem piscar) e pelo React (LandingPage.tsx).
// O valor do link só serve para procurar nesta lista: ele nunca é escrito na página.
export type TituloAnuncio = { titulo: string; destaque: string };

export const TITULOS_ANUNCIO: ReadonlyMap<string, TituloAnuncio> = new Map([
  ["PLANNER_PRECO_TRIAL_V3", { titulo: "Calcule", destaque: "antes de cobrar" }],
  ["PLANNER_PRECO_ANUNCIO_CLARA_V3", { titulo: "Descubra sua", destaque: "hora mínima" }],
  ["PLANNER_PROPOSTA_ANUNCIO_CLARA_V3", { titulo: "A ajudinha que", destaque: "vira orçamento" }],
  ["PLANNER_POSVENDA_ANUNCIO_CLARA_V3", { titulo: "Casa linda,", destaque: "saldo em aberto" }],
]);

/** busca: a parte do endereço depois do "?". Só o endereço atual conta (não a origem guardada), para bater com o servidor. */
export function tituloDoAnuncio(busca: string): TituloAnuncio | undefined {
  return TITULOS_ANUNCIO.get(new URLSearchParams(busca).get("utm_content") || "");
}
