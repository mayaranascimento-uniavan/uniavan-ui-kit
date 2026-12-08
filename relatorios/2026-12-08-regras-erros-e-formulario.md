# Regras de uso, erros conhecidos e formulário do Design System

## Pedido

Documentar os erros junto ao sitemap, retirar o link de formulário do Design System descrevendo sua finalidade, atualizar o README e criar a regra de relatórios.

## O que mudou

| Arquivo | Mudança |
| --- | --- |
| `sitemap/ERROS.md` | novo: erros e inconsistências conhecidos |
| `nucleo/design-system.html` | link do formulário substituído pela descrição da finalidade |
| `README.md` | aviso de finalidade e uso; estrutura atualizada |
| `AGENTS.md` | aviso de aprovação e regra de relatório obrigatório |
| `ferramentas/gerar-sitemap.mjs`, `sitemap/README.md` | link para os erros conhecidos |
| `relatorios/` | nova pasta |

## Inconsistências

Listadas em [sitemap/ERROS.md](../sitemap/ERROS.md). Além delas, `nucleo/design-system.html` é uma cópia: o projeto de origem não recebeu a remoção do link nem os ajustes de contraste e toque feitos na cópia.

## Testes

Bateria completa (contraste, responsividade, links, sintaxe e Lighthouse) em 08/12/2026: tudo aprovado. A primeira rodada falhou em um link do README para a pasta de relatórios, corrigido antes do envio.

## Falta aprovar

Conferência humana dos textos de aviso e da lista de erros.
