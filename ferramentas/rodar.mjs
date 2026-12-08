// Bateria de testes do UI Kit: contraste, responsividade e Lighthouse.
// Uso: npm test   |   node rodar.mjs [contraste] [responsividade] [lighthouse]
// Páginas testadas: todo .html em nucleo/ e conteudo/.
import { createServer } from "node:http";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { join, extname, dirname, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { chromium } from "playwright-core";

const run = promisify(execFile);
const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, "..");
const out = join(aqui, "relatorios");
const LARGURAS = [320, 360, 390, 414, 768, 1024, 1280, 1440];
const META = 90;
const ETAPAS = ["contraste", "responsividade", "lighthouse"];
const etapas = process.argv.slice(2).length ? process.argv.slice(2) : ETAPAS;
if (etapas.some((e) => !ETAPAS.includes(e))) throw new Error(`Etapas válidas: ${ETAPAS.join(", ")}`);
const TIPOS = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2" };

const paginas = [];
for (const versao of ["nucleo", "conteudo"]) {
  for (const arquivo of await readdir(join(raiz, versao))) {
    if (arquivo.endsWith(".html")) paginas.push([`${versao}-${arquivo.slice(0, -5)}`, `${versao}/${arquivo}`]);
  }
}

await mkdir(join(out, "screenshots"), { recursive: true });
await mkdir(join(out, "lighthouse"), { recursive: true });

const server = createServer(async (req, res) => {
  try {
    const path = normalize(join(raiz, decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!path.startsWith(raiz + sep)) throw new Error("fora");
    const body = await readFile(path);
    res.writeHead(200, { "content-type": TIPOS[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end("404");
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const linhas = ["# Relatório de testes", "", `Data: ${new Date().toISOString()}`, ""];
const falhas = [];
const registrar = (etapa, pagina, problemas, nota = "") => {
  linhas.push(`- ${problemas.length ? "FALHOU" : "OK"} · ${pagina}${nota ? ` · ${nota}` : ""}`);
  for (const p of problemas) {
    linhas.push(`  - ${p}`);
    falhas.push(`${etapa} · ${pagina} · ${p}`);
  }
};

// CHROME_PATH tem prioridade; sem ela, usa o Chrome instalado.
const abrirChrome = () => chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });

async function contraste(browser) {
  linhas.push("## Contraste", "");
  try {
    await run(process.execPath, [join(aqui, "auditar-contraste.mjs")]);
    registrar("contraste", "paleta (pares aprovados)", []);
  } catch (error) {
    registrar("contraste", "paleta (pares aprovados)", (error.stdout || error.message).split("\n").filter((l) => /REPROVA|\| AA \||Error/.test(l)));
  }
  const axe = await readFile(join(aqui, "node_modules", "axe-core", "axe.min.js"), "utf8");
  for (const [nome, arquivo] of paginas) {
    for (const largura of [390, 1280]) {
      const page = await browser.newPage({ viewport: { width: largura, height: 900 }, reducedMotion: "reduce" });
      await page.goto(`${base}/${arquivo}`, { waitUntil: "networkidle" });
      await page.addScriptTag({ content: axe });
      const r = await page.evaluate(async () => {
        const res = await window.axe.run(document, { runOnly: { type: "rule", values: ["color-contrast", "color-contrast-enhanced"] } });
        return {
          erros: res.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")}`)),
          manuais: new Set(res.incomplete.flatMap((v) => v.nodes.map((n) => n.target.join(" ")))).size,
        };
      });
      registrar("contraste", `${nome} (${largura} px)`, r.erros, r.manuais ? `${r.manuais} elemento(s) para conferir a olho` : "");
      await page.close();
    }
  }
  linhas.push("");
}

async function responsividade(browser) {
  linhas.push("## Responsividade", "");
  for (const [nome, arquivo] of paginas) {
    const problemas = [];
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    page.on("pageerror", (e) => problemas.push(`erro de JavaScript: ${e.message}`));
    page.on("requestfailed", (r) => problemas.push(`arquivo não carregou: ${r.url()}`));
    page.on("response", (r) => r.status() >= 400 && problemas.push(`HTTP ${r.status()}: ${r.url()}`));
    await page.goto(`${base}/${arquivo}`, { waitUntil: "networkidle" });
    for (const width of LARGURAS) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForTimeout(150);
      const r = await page.evaluate(() => ({
        estouro: document.documentElement.scrollWidth - window.innerWidth,
        pequenos: [...document.querySelectorAll("button, summary, .gp-header a, .gp-footer a")].filter((el) => {
          const b = el.getBoundingClientRect();
          return b.width > 0 && (b.height < 44 || b.width < 44);
        }).map((el) => el.textContent.trim().slice(0, 30) || el.className),
      }));
      if (r.estouro > 0) problemas.push(`${width} px: rolagem horizontal de ${r.estouro} px`);
      if (r.pequenos.length) problemas.push(`${width} px: alvos menores que 44 px: ${r.pequenos.join(", ")}`);
      if ([390, 768, 1280].includes(width)) await page.screenshot({ path: join(out, "screenshots", `${nome}-${width}.png`), fullPage: true });
    }
    await context.close();
    // zoom de 200%: metade da largura em pixels CSS
    const zoom = await browser.newPage({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 });
    await zoom.goto(`${base}/${arquivo}`, { waitUntil: "networkidle" });
    if (await zoom.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) problemas.push("zoom 200%: rolagem horizontal");
    await zoom.close();
    registrar("responsividade", nome, [...new Set(problemas)], `${LARGURAS[0]}–${LARGURAS.at(-1)} px e zoom 200%`);
  }
  linhas.push("");
}

async function lighthouse() {
  linhas.push("## Lighthouse", "", `Meta: ${META} ou mais nas 4 categorias (mediana de 3 execuções).`, "");
  const cli = join(aqui, "node_modules", "lighthouse", "cli", "index.js");
  const categorias = ["performance", "accessibility", "best-practices", "seo"];
  for (const [nome, arquivo] of paginas) {
    for (const modo of ["mobile", "desktop"]) {
      const notas = [];
      let erro = "";
      for (let i = 1; i <= 3; i += 1) {
        const destino = join(out, "lighthouse", `${nome}-${modo}-${i}.json`);
        await writeFile(destino, "");
        try {
          await run(process.execPath, [cli, `${base}/${arquivo}`, "--quiet", "--output=json", `--output-path=${destino}`, `--only-categories=${categorias.join(",")}`, "--chrome-flags=--headless=new", ...(modo === "desktop" ? ["--preset=desktop"] : [])], { maxBuffer: 1 << 26 });
        } catch (error) {
          // no Windows o Lighthouse pode falhar ao apagar a pasta temporária depois de gravar o relatório
          erro = String(error.message).slice(0, 300);
        }
        try {
          const json = JSON.parse(await readFile(destino, "utf8"));
          notas.push(categorias.map((c) => Math.round(json.categories[c].score * 100)));
        } catch {
          /* sem relatório nesta execução */
        }
      }
      if (!notas.length) {
        registrar("lighthouse", `${nome} (${modo})`, [`não executou: ${erro}`]);
        continue;
      }
      const mediana = categorias.map((_, c) => notas.map((n) => n[c]).sort((a, b) => a - b)[Math.floor(notas.length / 2)]);
      registrar("lighthouse", `${nome} (${modo})`, categorias.flatMap((c, k) => (mediana[k] < META ? [`${c}: ${mediana[k]}`] : [])), categorias.map((c, k) => `${c} ${mediana[k]}`).join(", "));
      process.stdout.write(`lighthouse: ${nome} ${modo} ${mediana.join("/")}\n`);
    }
  }
  linhas.push("");
}

const browser = await abrirChrome();
for (const etapa of etapas) await { contraste, responsividade, lighthouse }[etapa](browser);
await browser.close();
server.close();

await writeFile(join(out, "RELATORIO.md"), linhas.join("\n"));
process.stdout.write(`${linhas.join("\n")}\n\n${falhas.length ? `${falhas.length} falha(s)` : "Tudo aprovado"} · relatório em ferramentas/relatorios/RELATORIO.md\n`);
process.exitCode = falhas.length ? 1 : 0;
