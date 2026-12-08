# Publicação do hub no GitHub Pages

## Pedido

Abrir o hub por um link na internet.

## O que mudou

| Item | Mudança |
| --- | --- |
| Configuração do repositório | GitHub Pages ativado na branch `main`, pasta raiz |
| `.nojekyll` | novo: os arquivos são servidos sem processamento |
| `README.md` | endereço do site |

## Inconsistências

- O site é público: mapa de links, sitemap, relatórios e erros conhecidos podem ser acessados por qualquer pessoa.
- Cada envio para a `main` é publicado automaticamente. A aprovação precisa acontecer antes do envio.
- Os arquivos `.md` aparecem como texto simples no site; para leitura formatada, use o GitHub.

## Testes

As cinco páginas carregam no site publicado, sem arquivo ou imagem faltando. Links e sintaxe aprovados após a mudança no README. Contraste, responsividade e Lighthouse não foram repetidos: nenhuma página mudou.

## Falta aprovar

Conferência visual do site publicado.
