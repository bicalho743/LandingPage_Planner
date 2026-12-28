"""
Gera client/public/privacidade.html e termos.html a partir do texto oficial do sistema (repositório PlannerOrganizer,
pages/politica_privacidade.py e pages/termos_de_uso.py), para o Google achar as duas páginas no domínio principal.

Quando o texto mudar no PlannerOrganizer, rode de novo (precisa do Python com streamlit instalado):
    python scripts/gerar_legais.py ../PlannerOrganizer
"""
import html
import os
import sys

ORIGEM = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "..", "PlannerOrganizer"))
DESTINO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "client", "public")
sys.path.insert(0, ORIGEM)

from utils.texto_legal import para_html  # noqa: E402
from pages import politica_privacidade, termos_de_uso  # noqa: E402

SITE = "https://plannerorganiza.com.br"

MODELO = """<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{titulo} | Planner Organiza</title>
  <meta name="description" content="{descricao}" />
  <link rel="canonical" href="{url}" />
  <meta property="og:title" content="{titulo} | Planner Organiza" />
  <meta property="og:description" content="{descricao}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="{url}" />
  <meta property="og:site_name" content="Planner Organiza" />
  <meta property="og:locale" content="pt_BR" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <meta name="theme-color" content="#0D1B2A" />
  <link rel="preload" href="/fontes/cormorant.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/fontes/fontes.css" />
  <script type="application/ld+json">
  {{"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
    {{"@type": "ListItem", "position": 1, "name": "Planner Organiza", "item": "{site}/"}},
    {{"@type": "ListItem", "position": 2, "name": "{titulo}", "item": "{url}"}}]}}
  </script>
  <style>
    :root {{ --navy:#0D1B2A; --texto:#16283E; --medio:#3A4E68; --claro:#6B7C94; --borda:#E0DACB; --ouro:#C9A84C; --ouro-escuro:#8A6D12; }}
    * {{ box-sizing: border-box; }}
    body {{ margin:0; font-family:'DM Sans',sans-serif; color:var(--texto); background:#fff; line-height:1.7; font-size:16px; }}
    .topo {{ background:var(--navy); padding:14px 20px; display:flex; justify-content:space-between; align-items:center; gap:12px; }}
    .topo a.logo {{ color:#fff; text-decoration:none; font-family:'Cormorant Garamond',serif; font-size:1.45rem; font-weight:600; }}
    .topo a.logo em {{ color:var(--ouro); font-style:italic; font-weight:400; }}
    .topo a.entrar {{ color:#fff; font-size:.9rem; text-decoration:none; opacity:.85; }}
    nav.trilha {{ max-width:760px; margin:0 auto; padding:18px 20px 0; font-size:.85rem; color:var(--claro); }}
    nav.trilha a {{ color:var(--claro); }}
    main {{ max-width:760px; margin:0 auto; padding:12px 20px 24px; }}
    h1 {{ font-family:'Cormorant Garamond',serif; font-weight:600; font-size:2.2rem; line-height:1.15; margin:.4rem 0 .4rem; color:var(--navy); }}
    h3 {{ color:var(--navy); font-size:1.05rem; margin-top:1.6rem; padding-left:10px; border-left:3px solid var(--ouro); }}
    p, li {{ color:var(--medio); }}
    em {{ color:var(--claro); }}
    a {{ color:var(--ouro-escuro); }}
    footer {{ border-top:1px solid var(--borda); margin-top:2rem; padding:22px 20px 34px; text-align:center; color:var(--claro); font-size:.88rem; }}
    footer a {{ color:var(--medio); margin:0 8px; display:inline-block; }}
  </style>
</head>
<body>
  <header class="topo">
    <a class="logo" href="/">Planner <em>Organiza</em></a>
    <a class="entrar" href="https://app.plannerorganiza.com.br/?entrar=1">Entrar</a>
  </header>
  <nav class="trilha" aria-label="Você está em"><a href="/">Início</a> › {titulo}</nav>
  <main>
{corpo}
  </main>
  <footer>
    <a href="/">Início</a><a href="/planos">Planos</a><a href="/quanto-cobrar-personal-organizer">Quanto cobrar</a>
    <a href="/privacidade">Privacidade</a><a href="/termos">Termos de uso</a><a href="/suporte">Suporte</a>
    <p>© 2026 Candeia Tec · Planner Organiza</p>
  </footer>
</body>
</html>
"""

PAGINAS = [
    ("privacidade", politica_privacidade,
     "Quais dados o Planner Organiza trata, para quê, com quem são compartilhados e como pedir acesso ou exclusão."),
    ("termos", termos_de_uso,
     "Termos de uso do Planner Organiza: conta, período de teste, assinatura, cancelamento e responsabilidades."),
]

for nome, modulo, descricao in PAGINAS:
    url = f"{SITE}/{nome}"
    corpo = para_html(modulo.TITULO, modulo.INTRO, modulo.SECOES)
    texto = MODELO.format(titulo=html.escape(modulo.TITULO), descricao=html.escape(descricao), url=url, site=SITE, corpo=corpo)
    with open(os.path.join(DESTINO, f"{nome}.html"), "w", encoding="utf-8", newline="\n") as f:
        f.write(texto)
    print(f"{nome}.html: {len(texto)} caracteres")
