# Planner Organiza: página de vendas (landing)

Responda em português, passo a passo e sem jargão. O README.md tem as seções da página e a medição.
Trabalho no PC: ver bicalho743/meu-enxoval-em-dia/docs/CLAUDE-NO-PC.md

## O que é
- **Site** (não é app de loja): React + Vite (TypeScript) com servidor Express (`server/index.ts`).
  Página única em `client/src/pages/LandingPage.tsx`, estilos em `client/src/index.css`.
- Domínio: **plannerorganiza.com.br** (e www). Os botões levam ao sistema em **app.plannerorganiza.com.br**
  (repositório bicalho743/PlannerOrganizer).
- Render: serviço `srv-d0jkn5l6ubrc73aijqgg` (workspace `tea-cvupfb7diees73e9o96g`). **Publica sozinho a cada push na
  `main`**: avise a dona antes, porque vai ao ar na hora.
- Sem RevenueCat, Supabase ou Expo aqui. Medição: Google Analytics e Pixel do Meta em `client/index.html`.

## Rodar
- `npm install` e `npm run dev` (porta do Express). Build de produção: `npm run build` e `npm run start`.
- `GET /api/app-assets` (server/index.ts): lista os arquivos do Streamlit para a landing pré-carregar o app.

## Peças principais
- `client/src/components/TelasReais.tsx`: demonstração com telas reais (Computador · Android · iPhone), 7 passos e o
  PDF real em 6 cores. Imagens em `client/public/telas/` (app_*, web_*, pdf_*.webp).
- Fotos de fundo das seções: `client/public/secao-*.jpg` (Unsplash). Vídeos: `client/public/videos/` e o tour de
  1min30 (deitado e em pé).
- Abertura do app: `preaquecerApp` (baixa os arquivos do app antes) e o aviso "Abrindo o seu Planner…" ao tocar.
- Os botões de cadastro abrem o sistema direto na pergunta do nome (19/12/2026; antes abriam as boas-vindas de novo).
- Como as telas reais e o vídeo são gerados: PlannerOrganizer/scripts/telas_reais/LEIAME.md.

## Onde paramos (06/12/2026) — LER PRIMEIRO
- **31/12: preços novos em todas as páginas, PUBLICADO com o sim do dono (`d9fa267`):** mensal R$ 29,90, trimestral R$ 79,90, anual R$ 199,90 (indicada R$ 179,90).
  Também no preço que o Google lê (`server/vite.ts`). Desfazer: `git revert d9fa267` (junto com o site, `0a9dae2`).
- **28/12: "grátis" fora de todas as páginas: PUBLICADO em 28/12, 14h36, com o sim do dono (`b931bf2`).** Botões "Criar minha proposta" e "Testar por 7 dias".
  Termos e privacidade gerados do texto novo do PlannerOrganizer (publicar juntos). Os vídeos do tour ainda terminam com "Teste grátis por 7 dias".
- **21/12, PUBLICADO com o sim do dono às 16h13 (landing `5f2576b`; site `6495f56`):** e-mail e códigos saem do endereço e da página anterior no alto de `client/index.html` e de
  `quanto-cobrar-personal-organizer.html`, antes das medições (par do `utils/endereco.py` do site). O e-mail do campo do topo não vai mais no link do cadastro. Desfazer: `git revert 6495f56` (site) e `git revert 5f2576b` (landing).
- **21/12, PUBLICADO com o sim do dono (site 15h35 `7e81783`; landing 15h37 `c64251f`):** quem já tem conta aberta ou respostas guardadas não vê a pergunta do nome de novo
  (cookies `po_volta` e `po_nome`, em `cadastroNaPagina.ts`); no computador a pergunta ocupa a tela inteira, como no app; evento `tela_nome` só no Google. Desfazer: `git revert 7e81783` (site) e `git revert c64251f` (landing). Falta: cadastro real por e-mail e pelo Google.
- **21/12, 6h36, PUBLICADO com o sim do dono (`e2b12f8`):** a pergunta do nome abre na própria página e o cadastro carrega por trás (`client/src/lib/cadastroNaPagina.ts`, par do
  `utils/cadastro_na_pagina.py` do site). `cadastro_aberto` sai daqui, no toque. Voltar: `git revert e2b12f8` (primeiro aqui, depois o site). Falta testar em celular de verdade, no Instagram.
- **21/12, Google Analytics religado, PUBLICADO com o sim do dono (landing 7h48 `dfb1470`, site 7h49 `51ce616`):** os códigos antigos (G-DNEQ1CZ89E e G-E9KP3F40VT) davam 404. Página e cadastro
  usam agora o mesmo código, **G-VNSQDY7WG2** (propriedade "PlannerOrganiza Principal", 494966713, conta Produtos Digitais Solano, conta Google do dono). Não há dados de antes de 21/12.
  O site manda ao Google só o endereço limpo (utm, fbclid, cadastro, ref), sem `?email=` nem `?onb=` (`utils/rastreamento.py`); o Pixel da Meta passou a receber o endereço limpo às 16h13 de 21/12 (item acima).
- **19/12: título conforme o anúncio** (sim do dono). `shared/tituloAnuncio.ts`: 4 valores de `utm_content` trocam só o H1; sem ele ou com outro valor,
  fica o geral. O servidor já manda o HTML com o título certo (`homeDoAnuncio` em `server/vite.ts`) e o React repete: mudou a marcação do H1 num,
  mudar no outro, senão pisca. O valor do link nunca é escrito na página. Voltar: `git revert` do commit (antes: `01e21d9`).
- **SEO (06/12):** `server/vite.ts` monta o HTML de cada endereço com título, descrição e `canonical` próprios (`PAGINAS`); endereço que não
  existe responde 404 com `noindex`. `client/public/robots.txt` e `sitemap.xml` (página nova → incluir no mapa). Página de conteúdo em HTML pronto
  `client/public/quanto-cobrar-personal-organizer.html` (rota sem `.html`; botões com origem `site / seo / quanto_cobrar`). Search Console (conta Google
  pessoal da dona, propriedade de domínio, confirmada pela Cloudflare) e mapa enviados em 06/12; indexação pedida para / e /quanto-cobrar. Relatório: planner-app/marketing/seo-2026-12-05.md.
- **SEO, parte 2 (07/12):** HTML pronto (texto + um H1) de /, /planos, /indique, /indique/termos, /suporte e /excluir-conta, feito no `npm run build`
  (`client/src/entry-server.tsx` + `scripts/prerender.mjs` → `dist/public/prerender.json`; `server/vite.ts` põe dentro do `#root`). Página nova do React:
  incluir em `ROTAS` do prerender. /privacidade e /termos agora são páginas da landing (antes iam para o login do app): `scripts/gerar_legais.py`
  copia o texto do PlannerOrganizer; **texto legal mudou lá → rodar de novo**. Fontes no próprio site (`client/public/fontes/`, sem Google Fonts).
  Home com dados da empresa e do app (JSON-LD) e a 1ª foto do topo carregando junto com a página.
- **Velocidade medida (07/12, PageSpeed celular):** nota 93 (antes 46), topo em 1,4 s (antes 6,2 s); SEO 100. Depois: zoom liberado no celular
  (sem `maximum-scale`), dourado de texto mais escuro no creme (`--ouro-texto` #80631A e `--ouro-titulo` #8A6D12; o `--terracota` segue nos botões),
  cinza `--lp-text-light` #5B6B82, rodapé mais legível, pulso do WhatsApp só com transform/opacity, telas do celular do topo em 320/440/585 px
  (`telaLeve` em LandingPage.tsx; arquivos `-320`/`-440.webp`) e capa do tour em pé em 608x1080. O cache que o Google aponta é do Pixel e da Brevo (de fora, não dá para mudar). Medido de novo no ar: desempenho 96, acessibilidade 98, SEO 100.
- Branch `android-google-play` (botão do Google Play no Android) segue **fora da `main`**, esperando o sim da dona.

## Onde paramos antes (03/12/2026)
- **No ar em 03/12:** textos do cartão depois da proposta (sem "sem cartão"; a branch `claude/cartao-apos-proposta` já entrou na `main`), ligados
  junto com `CARTAO_APOS_PROPOSTA=1` no site. Se um for desligado, o outro volta também.
- Ajustes da crítica à página: botão do topo e do fim "Criar minha proposta grátis" (visível sem rolar no celular), Cléo depois das telas reais e do vídeo,
  título dos planos "Cobre o preço certo e trabalhe como a profissional que você já é". Sem urgência falsa. Depoimentos publicados em 26/12 (`DEPOIMENTOS` em LandingPage.tsx; carrossel no celular).
- A dona apagou o projeto no Neon (03/12). Faltam só as variáveis que sobraram no Render desta página (manter `BREVO_API_KEY`).
- **A página não tem mais banco, login nem pagamento próprios** (no ar em 02/12). Saíram o Neon, o Firebase, os webhooks antigos do Stripe e
  as rotas de conta. Motivo: `/api/admin/users` estava aberto, sem senha. Contas e planos ficam só no PlannerOrganizer.
- `server/index.ts` faz só: redirecionamentos (inclusive das páginas antigas, `PAGINAS_ANTIGAS`), `GET /api/app-assets`, `POST /api/leads`
  (manda o contato ao Brevo). Qualquer outro `/api` responde 404. Não recriar rota que devolva dados de clientes.

## Onde paramos antes (30/11/2026, noite)
- Velocidade (publicado na `main`): o vídeo do tour (8 a 10 MB) só baixa e toca quando chega perto da tela (antes tinha
  autoPlay e baixava ao abrir a página); `/assets` (nomes com hash) sai com cache de 1 ano + immutable (`server/vite.ts`);
  saiu o script `replit-dev-banner.js`. Medido: servidor responde em ~0,5 s, planos pagos no Render (não dormem), região
  Virgínia (a mais perto do Brasil) — o Render não era o gargalo. Fotos grandes sem uso em `client/public`
  (stressed-woman.png, relaxed-*.png, ~2,5 MB cada) ainda podem ser apagadas.

## Onde paramos antes (26/11/2026)
- Tudo publicado na `main` (igual à branch `claude/dreamy-bohr-1tib91`). Nada em andamento.
- Planos na página com os preços de 23/11/2026 (trocados em 31/12): mensal R$ 59,90, trimestral R$ 149,90 e anual R$ 479,90.
  (O README ainda cita os antigos R$ 39,90 / R$ 199,90: vale o código.)
- Páginas /indique e /indique/termos (programa de afiliadas, 25% por 12 meses) estão no ar.
- **Remetente dos e-mails (pendente):** a branch `claude/remetente-candeiatec` (fora da `main`) troca o remetente de
  `contato@plannerorganiza.com.br` (API do Brevo, `server/brevo.ts`) e `suporte@plannerpro.com` (SMTP,
  `server/routes.ts`, que já saiu em 02/12) para `contato@candeiatec.com.br`. **Só levar para a `main` depois** de o
  remetente estar verificado no Brevo (de preferência com o domínio candeiatec.com.br autenticado), senão os e-mails param.
- 19/11: contatos públicos (Suporte, Excluir conta, rodapé, cancelamento, formulário) passaram a usar
  `contato@candeiatec.com.br`, o contato único dos apps da Candeia Tec.

## Regras
- Repositório público: nunca colocar chaves, senhas ou dados de clientes.
