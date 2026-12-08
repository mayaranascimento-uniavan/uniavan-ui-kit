# Padrões de design de página — Uniavan

Como montar uma página nova nas duas versões visuais, com exemplos que abrem direto no navegador.

| | Núcleo | Conteúdo |
| --- | --- | --- |
| Exemplo | [nucleo/exemplo.html](nucleo/exemplo.html) (base para copiar) e [nucleo/design-system.html](nucleo/design-system.html) (referência) | [conteudo/exemplo.html](conteudo/exemplo.html) |
| Para | páginas institucionais dos núcleos (WordPress/Elementor) | site estático da Equipe Multidisciplinar EAD |
| Cor de marca | verde | roxo, com verde nos botões |
| Fontes | Pacaembu/Onest (títulos), Roboto (texto) | Pacaembu (títulos), Montserrat (texto) |
| Ícones | Flaticon UIcons Regular Rounded 2.6.0 | Font Awesome (arquivos locais) |
| Referência completa | `design-system.html` e `DESIGN-SYSTEM-NUCLEOS.md`, no projeto das páginas dos núcleos | projeto `uniavan-project` (`src/ds/assets`) |

## Atenção: finalidade e uso

Este repositório destina-se à equipe de desenvolvimento de conteúdo, para padronizar e criar materiais conforme a identidade e a qualidade da empresa.

**Não apliquem as recomendações de forma automática.** Criem o conteúdo, executem os testes e obtenham 100% de aprovação antes de publicar ou implantar o material, em qualquer meio.

Antes de qualquer alteração, leiam o [AGENTS.md](AGENTS.md), os [relatórios](relatorios/README.md) e os [erros conhecidos](sitemap/ERROS.md).

## Hub de modelos

No ar: <https://mayaranascimento-uniavan.github.io/uniavan-ui-kit/>. O site é público e é atualizado a cada envio para a branch `main`.

- [index.html](index.html): um modelo de referência de cada frente.
- [mapa.html](mapa.html): todos os links reunidos.
- [sitemap/](sitemap/README.md): a mesma lista em tabela e em `sitemap.xml`, e os [erros conhecidos](sitemap/ERROS.md).

No hub, o botão **Copiar para o agente** copia o título do modelo, o link de referência e a indicação das regras.

Para mudar os links ou os modelos do hub, edite `sitemap/modelos.json` e rode `node ferramentas/gerar-sitemap.mjs`. Não edite à mão `mapa.html`, `comum/hub-dados.js`, `sitemap/README.md` nem `sitemap.xml`.

## Obrigatório em toda página

1. **Logo da Uniavan** no cabeçalho e no rodapé, com `alt="Uniavan"` e link para `https://uniavan.edu.br/`. Em fundo escuro use `logo-uniavan-branco.webp`; em fundo claro, `logo-uniavan-escuro.webp`. Não distorça nem recolora (120 × 49 px).
2. **Link "Ir para o conteúdo"** como primeiro elemento.
3. **Um único `h1`** e hierarquia de títulos sem saltos.
4. **Rodapé padrão** (abaixo), com o texto sem alterações.
5. **Contraste AAA (7:1)** em texto, usando só os pares da tabela.
6. Alvos de toque com 44 px ou mais e foco visível.

## Estrutura da página

| Ordem | Núcleo | Conteúdo |
| --- | --- | --- |
| 1 | Cabeçalho com logo e menu | Cabeçalho com logo e menu |
| 2 | Hero com caminho de navegação e `h1` | Hero escuro com chamada, `h1`, frase e um botão |
| 3 | Seções com sumário lateral (recolhível no celular) | Seções em coluna, cartões em grade |
| 4 | Contato | Contato |
| 5 | Rodapé | Rodapé |

O cabeçalho e o rodapé **não fazem parte do `design-system.html`**: são definidos aqui, em [comum/comum.css](comum/comum.css).

## Paleta

- **Núcleo:** verde profundo `#00331a` (cabeçalho e rodapé), título `#004d25`, link e botão `#005c29`, texto `#1f2933`, secundário `#4b5563`, fundos `#ffffff` e `#f5f7f6`.
- **Conteúdo:** roxo escuro `#1a0033` (hero, cabeçalho e rodapé), título e link `#39027c`, botão `#1d5c1b`, destaque `#f6e184` (só sobre o roxo), texto `#333333`, secundário `#454545`, fundos `#f3f3f3` e `#ffffff`.
- **Só decorativas, nunca em texto sobre fundo claro:** `#16a34a`, `#52d546`, `#3aa935`, `#86efac`, `#b79cff`.

Alguns valores são mais escuros que os originais para chegar a AAA. A troca é feita em `comum.css` e vale só para os exemplos; os CSS de origem não foram alterados.

| Token | Original | Neste guia |
| --- | --- | --- |
| `--unv-primary` | `#0b7a36` | `#005c29` |
| `--unv-subtle` | `#6b7280` | `#374151` |
| `--unv-muted` | `#4b5563` | `#374151` |
| texto do aviso de atenção | `#92400e` | `#78350f` |
| `--text-muted-l` | `#666666` | `#454545` |
| `--ua-green-btn` | `#2b7f28` | `#1d5c1b` |
| `--ua-gold-warning` | `#f6e1849e` (semitransparente) | `#f6e184` |

### Auditoria de contraste

Gerada por `node ferramentas/auditar-contraste.mjs`, que falha se algum par ficar abaixo de 7:1. Ao criar uma cor nova, acrescente o par no script. Texto sobre imagem (hero do núcleo) não entra no cálculo: confira visualmente.

| Versão | Uso | Texto | Fundo | Contraste | Nível |
| --- | --- | --- | --- | --- | --- |
| Núcleo | Corpo | `#1f2933` | `#ffffff` | 14.76:1 | AAA |
| Núcleo | Texto secundário | `#4b5563` | `#ffffff` | 7.56:1 | AAA |
| Núcleo | Texto secundário em card | `#4b5563` | `#f5f7f6` | 7.02:1 | AAA |
| Núcleo | Título de marca | `#004d25` | `#ffffff` | 10.06:1 | AAA |
| Núcleo | Link | `#005c29` | `#ffffff` | 8.19:1 | AAA |
| Núcleo | Botão (texto branco) | `#ffffff` | `#005c29` | 8.19:1 | AAA |
| Núcleo | Texto no cabeçalho/rodapé | `#ffffff` | `#00331a` | 14.11:1 | AAA |
| Núcleo | Texto suave no rodapé | `#d8f5c8` | `#00331a` | 11.97:1 | AAA |
| Conteúdo | Corpo | `#333333` | `#f3f3f3` | 11.39:1 | AAA |
| Conteúdo | Texto secundário | `#454545` | `#f3f3f3` | 8.64:1 | AAA |
| Conteúdo | Título e link | `#39027c` | `#f3f3f3` | 12.84:1 | AAA |
| Conteúdo | Título em card | `#39027c` | `#ffffff` | 14.25:1 | AAA |
| Conteúdo | Botão (texto branco) | `#ffffff` | `#1d5c1b` | 8.08:1 | AAA |
| Conteúdo | Texto no hero/cabeçalho | `#ffffff` | `#1a0033` | 19.24:1 | AAA |
| Conteúdo | Destaque dourado no escuro | `#f6e184` | `#1a0033` | 14.68:1 | AAA |
| Conteúdo | Texto suave no rodapé | `#e4d9ff` | `#1a0033` | 14.35:1 | AAA |

## Rodapé padrão

Copie o bloco `<footer class="gp-footer">` de qualquer exemplo. Conteúdo:

- Logo da Uniavan
- [Política de cookies](https://uniavan.edu.br/politica-de-cookies/) e [Política de privacidade](https://uniavan.edu.br/politica-de-privacidade/)
- "Todos os direitos reservados à Sociedade Avantis de Ensino e Escola de Aviação Civil S.A."
- "Razão social: SOCIEDADE AVANTIS DE ENSINO E ESCOLA DE AVIACAO CIVIL S.A. · CNPJ: 04.204.407/0001-91"

A classe no `body` define as cores: `gp-nucleo` ou `gp-conteudo`.

## Como criar uma página

**Núcleo:** não copie o HTML à mão para produção. Crie `prototipos-nucleos/src/paginas/<pagina>.mjs` e siga o fluxo do projeto das páginas dos núcleos. Nos exemplos, o prefixo `natep-` representa o prefixo da sua página. No WordPress, cabeçalho e rodapé vêm do tema: o widget do Elementor leva só o miolo.

**Conteúdo:** use `conteudo/exemplo.html` como base e leve para `src/` do `uniavan-project` o HTML e as regras `.gp-*` de `comum.css`. Os scripts `ua-privacy` (aviso de privacidade) e `ua-a11y` (acessibilidade) já estão incluídos.

## Testes

Precisa de Node 18.17 ou mais novo e do Google Chrome (ou `CHROME_PATH` apontando para o executável).

```bash
cd ferramentas
npm install   # uma vez
npm test      # bateria completa
```

| Etapa | Comando | Aprova quando |
| --- | --- | --- |
| Contraste | `npm run contraste` | pares da paleta e texto renderizado (390 e 1280 px) em 7:1 ou mais |
| Responsividade | `npm run responsividade` | sem rolagem horizontal de 320 a 1440 px e em zoom 200%; botões e links de cabeçalho e rodapé com 44 px; sem erro de script ou arquivo ausente |
| Links | `npm run links` | âncoras com destino; arquivos e endereços externos (páginas e documentos .md) em HTTP 200, menos os links catalogados em `mapa.html` e no Design System; e-mail e telefone bem formados. Precisa de internet |
| Sintaxe | `npm run sintaxe` | html-validate, stylelint, ESLint e `node --check` sem erro; sem evento inline, `console`, comentário HTML, Tailwind CDN ou jQuery |
| Lighthouse | `npm run lighthouse` | 90 ou mais em desempenho, acessibilidade, boas práticas e SEO, no celular e no computador (mediana de 3) |

São testadas `index.html`, `mapa.html` e todas as páginas de `nucleo/` e `conteudo/`. O relatório e os prints ficam em `ferramentas/relatorios/` (não versionados). Texto sobre imagem não é medido automaticamente: confira os prints.

## Arquivos

| Arquivo | Função |
| --- | --- |
| `comum/comum.css` | cabeçalho, rodapé, ajustes de contraste e layout do exemplo de conteúdo |
| `ferramentas/auditar-contraste.mjs` | cálculo de contraste WCAG |
| `ferramentas/rodar.mjs` | bateria de testes |
| `conteudo/assets/` | cópia de CSS, fontes, scripts e logos (as logos servem às duas versões) |
| `index.html`, `comum/hub.*` | hub de modelos |
| `mapa.html`, `comum/mapa.js` | mapa de links com busca |
| `sitemap/` | lista de links, `sitemap.xml` e erros conhecidos |
| `relatorios/` | um relatório por alteração ou inconsistência |
| `nucleo/design-system.html` | cópia do Design System dos Núcleos (componentes e ícones) |
| `ferramentas/gerar-sitemap.mjs` | gera o mapa, o sitemap e os dados do hub |
| `nucleo/assets/` | cópia do CSS, do script e das imagens da versão núcleo |
| [AGENTS.md](AGENTS.md) | regras para agentes de IA |

## Pendência: fonte Pacaembu

O projeto não distribui o arquivo da Pacaembu e o Google Fonts não a fornece. Quem não a tiver instalada verá Onest (núcleo) ou uma fonte genérica (conteúdo). Para padronizar, é preciso incluir o `.woff2` licenciado.
