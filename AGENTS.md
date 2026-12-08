# Regras para agentes de IA

Vale para qualquer agente (Claude Code, OpenCode, Hermes, Codex, Cursor, Gemini CLI e outros). Leia este arquivo e o [README.md](README.md) antes de gerar ou alterar uma página.

## Atenção: leia antes de alterar qualquer coisa

Este repositório destina-se à equipe de desenvolvimento de conteúdo, para padronizar e criar materiais conforme a identidade e a qualidade da empresa.

**Não aplique as recomendações de forma automática.** Crie o conteúdo, execute os testes e obtenha 100% de aprovação antes de publicar ou implantar o material, em qualquer meio. Publicação inclui site, WordPress, servidor, repositório público, e-mail e impressão.

Antes de qualquer alteração, leia `relatorios/` e `sitemap/ERROS.md` e diga ao usuário o que afeta o pedido.

## Relatório obrigatório

Sempre que alterar o projeto, adicionar arquivos ou identificar uma inconsistência nos dados apresentados, crie um arquivo em `relatorios/` (mesmo que não corrija nada).

- Nome: `AAAA-MM-DD-assunto.md`, sem acentos nem espaços.
- Conteúdo: o que foi pedido; o que mudou (arquivos); inconsistências encontradas; testes executados e resultado; o que falta aprovar.
- Não registre nomes de pessoas, dados pessoais, senhas ou chaves.
- Não apague relatórios anteriores.

## O que é este repositório

Padrões de página da Uniavan em duas versões, cada uma com um exemplo que abre direto no navegador, sem build.

| Versão | Base | Classe no `body` | Estilos |
| --- | --- | --- | --- |
| Núcleo (verde) | `nucleo/exemplo.html` | `gp-nucleo` | `nucleo/assets/` + `comum/comum.css` |
| Conteúdo (roxo) | `conteudo/exemplo.html` | `gp-conteudo` | `conteudo/assets/` + `comum/comum.css` |

Se o pedido não disser a versão, pergunte. Não misture componentes das duas na mesma página.

## Passos para criar uma página

1. Copie o exemplo da versão escolhida.
2. Troque os textos e itens de menu de exemplo pelo conteúdo fornecido.
3. Rode `node ferramentas/auditar-contraste.mjs` se tiver criado ou mudado alguma cor, após incluir o par no script.
4. Confira no navegador em 1280 px e 390 px: sem rolagem lateral, foco visível pelo teclado.

## Testes

A bateria (`cd ferramentas && npm test`) só roda depois que o usuário aprovar o visual da página. Se algo falhar, corrija e rode de novo; não reduza metas nem remova verificações para passar.

## Ícones

Na versão núcleo, use só o Flaticon UIcons Regular Rounded 2.6.0 (`fi fi-rr-*`), conforme a seção "Ícones" de [nucleo/design-system.html](nucleo/design-system.html#icones). Os componentes e seus códigos estão na mesma página; use `nucleo/exemplo.html` como base para copiar. Ícones são decorativos (`aria-hidden="true"`) e nunca substituem texto. A versão conteúdo usa o Font Awesome de `conteudo/assets/`, que contém apenas os ícones já usados no site.

## Obrigatório

- Logo da Uniavan no cabeçalho e no rodapé (`alt="Uniavan"`, 120 × 49 px, sem distorcer nem recolorir).
- Link "Ir para o conteúdo" como primeiro elemento do `body`.
- `lang="pt-BR"`, um único `h1`, títulos sem saltos.
- Rodapé `gp-footer` copiado do exemplo, sem alterar textos, links, razão social ou CNPJ.
- Texto com contraste mínimo de 7:1, usando os pares da tabela do README.
- Alvos de toque com 44 px ou mais.

## Não faça

- Não invente conteúdo, nomes, e-mails, números ou datas: peça o que faltar.
- Não edite `nucleo/assets/` nem `conteudo/assets/`: são cópias geradas em outros projetos. Ajustes vão em `comum/comum.css`.
- Não use Tailwind via CDN nem crie tokens ou componentes novos sem pedido.
- Não use as cores decorativas do README em texto sobre fundo claro.
- Na versão conteúdo, o `inicio.min.css` transforma todo `<nav>` em menu fixo: mantenha a regra `.gp-header nav` de `comum/comum.css` e não crie outro `<nav>` sem anular esse estilo.
- Não faça commit nem push sem pedido do usuário. Não acrescente linhas de coautoria.
