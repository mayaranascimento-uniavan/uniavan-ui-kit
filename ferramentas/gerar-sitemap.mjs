// Lê sitemap/modelos.json e gera mapa.html, sitemap/sitemap.xml, sitemap/README.md e comum/hub-dados.js.
// Uso: node ferramentas/gerar-sitemap.mjs
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const { grupos } = JSON.parse(await readFile(join(raiz, "sitemap", "modelos.json"), "utf8"));
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const ICONES = { academy: "graduation-cap", nucleos: "building", cadernos: "book-alt", ead: "computer" };
const grava = (arquivo, texto) => writeFile(join(raiz, arquivo), texto);

await grava(
  "sitemap/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${grupos.flatMap((g) => g.itens).map((i) => `  <url><loc>${esc(i.url)}</loc></url>`).join("\n")}\n</urlset>\n`,
);

const md = ["# Sitemap", "", "Todos os links por frente. A versão navegável é [mapa.html](../mapa.html) e a versão para buscadores é [sitemap.xml](sitemap.xml).", "", "Erros e inconsistências conhecidos: [ERROS.md](ERROS.md).", "", "Para mudar a lista, edite [modelos.json](modelos.json) e rode `node ferramentas/gerar-sitemap.mjs`.", ""];
for (const g of grupos) {
  md.push(`## ${g.nome}`, "", "| Página | Publicada em |", "| --- | --- |", ...g.itens.map((i) => `| ${i.nome.replace(/\|/g, "-")} | <${i.url}> |`), "");
}
await grava("sitemap/README.md", md.join("\n"));
await grava("comum/hub-dados.js", `// Gerado por ferramentas/gerar-sitemap.mjs. Não edite.\nwindow.HUB_DADOS = ${JSON.stringify([...grupos.flatMap(({ id, exemplos }) => exemplos.map((e) => ({ icone: ICONES[id], ...e })))])};\n`);

const secoes = grupos
  .map((g) => `      <section id="${g.id}" class="natep-section" aria-labelledby="${g.id}-t">
        <h2 id="${g.id}-t" class="natep-heading">${esc(g.nome)}</h2>
        <ul class="mapa-lista">
${g.itens.map((i) => `          <li><a href="${esc(i.url)}">${esc(i.nome)}<span>${esc(i.url.replace("https://", ""))}</span></a></li>`).join("\n")}
        </ul>
      </section>`)
  .join("\n");
const sumario = grupos.map((g) => `<a class="natep-toc-link" href="#${g.id}" data-toc-target="${g.id}">${esc(g.nome)}</a>`).join("");

await grava("mapa.html", `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mapa de links | Uniavan UI Kit</title>
<meta name="description" content="Todos os links das páginas da Uniavan, organizados por frente.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="image" href="nucleo/assets/img/hero-nucleos-lamina-mobile.png" media="(max-width: 767px)" fetchpriority="high">
<link rel="preload" as="image" href="nucleo/assets/img/hero-nucleos-lamina-tablet.png" media="(min-width: 768px) and (max-width: 1023px)" fetchpriority="high">
<link rel="preload" as="image" href="nucleo/assets/img/hero-nucleos-lamina-desktop.png" media="(min-width: 1024px)" fetchpriority="high">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@500;600;700;800&amp;family=Roboto:wght@400;500;700&amp;display=swap">
<link rel="stylesheet" href="nucleo/assets/css/nucleos.css">
<link rel="stylesheet" href="comum/comum.css">
<script>document.documentElement.classList.add("js")</script>
<script src="nucleo/assets/js/nucleos.js" defer></script>
<script src="comum/mapa.js" defer></script>
</head>
<body class="gp-nucleo gp-mapa">
<a class="gp-skip" href="#conteudo">Ir para o conteúdo</a>
<header class="gp-header">
  <div class="gp-header__inner">
    <a href="https://uniavan.edu.br/"><img src="conteudo/assets/img/logo-uniavan-branco.webp" alt="Uniavan" width="120" height="49"></a>
    <nav aria-label="Navegação principal"><ul>
      <li><a href="index.html">Modelos</a></li>
      <li><a href="mapa.html" aria-current="page">Mapa de links</a></li>
    </ul></nav>
  </div>
</header>
<main id="conteudo">
<div id="natep-1" class="unv-nucleos uniavan-natep-wrapper" data-nucleo="natep">
<div class="natep-progress-track unv-no-print" aria-hidden="true"><div class="natep-progress-bar" data-progress-bar></div></div>
<section class="natep-hero" aria-labelledby="titulo">
  <span class="natep-hero__art unv-hero-art" aria-hidden="true"></span>
  <div class="unv-container natep-hero__inner">
    <nav class="natep-breadcrumb" aria-label="Você está aqui"><ol class="natep-breadcrumb__list"><li class="natep-breadcrumb__item"><a class="natep-breadcrumb__link" href="index.html">Modelos</a></li></ol></nav>
    <h1 id="titulo" class="natep-hero__title">Mapa de links</h1>
    <p class="natep-hero__lead">Todos os links, organizados por frente.</p>
  </div>
</section>
<div class="unv-container natep-shell">
  <div class="mapa-busca unv-no-print">
    <label for="busca">Buscar página</label>
    <input type="search" id="busca" autocomplete="off" placeholder="Nome ou endereço">
    <p id="resultado" aria-live="polite"></p>
  </div>
  <details class="natep-toc-mobile unv-no-print"><summary class="natep-toc-mobile__summary">Sumário da página</summary><nav class="natep-toc-mobile__nav" aria-label="Sumário da página">${sumario}</nav></details>
  <div class="natep-layout">
    <div class="natep-content">
${secoes}
    </div>
    <aside class="natep-toc unv-no-print" aria-label="Sumário da página"><div class="natep-toc__card"><div class="natep-toc__header"><svg class="natep-toc__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true" focusable="false"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h12M4 18h8"></path></svg><p class="natep-toc__title">Nesta página</p></div><nav aria-label="Nesta página">${sumario}</nav></div></aside>
  </div>
</div>
</div>
</main>
<footer class="gp-footer">
  <div class="gp-footer__inner">
    <a href="https://uniavan.edu.br/"><img src="conteudo/assets/img/logo-uniavan-branco.webp" alt="Uniavan" width="120" height="49"></a>
    <ul>
      <li><a href="https://uniavan.edu.br/politica-de-cookies/">Política de cookies</a></li>
      <li><a href="https://uniavan.edu.br/politica-de-privacidade/">Política de privacidade</a></li>
    </ul>
    <div class="gp-footer__legal">
      <p>Todos os direitos reservados à Sociedade Avantis de Ensino e Escola de Aviação Civil S.A.</p>
      <p>Razão social: SOCIEDADE AVANTIS DE ENSINO E ESCOLA DE AVIACAO CIVIL S.A. · CNPJ: 04.204.407/0001-91</p>
    </div>
  </div>
</footer>
</body>
</html>
`);
