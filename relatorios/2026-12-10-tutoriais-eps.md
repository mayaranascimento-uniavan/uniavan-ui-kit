# Site de tutoriais do EPS para teste

## Pedido

Publicar o site de tutoriais (versão conteúdo) neste repositório para rodar os testes antes da versão oficial.

## O que mudou

| Item | Mudança |
| --- | --- |
| `tutoriais/` | novo: página inicial com busca e filtro (`index.html` + `tutoriais.json`), 6 tutoriais em `tutoriais/tutoriais/`, modelo `_modelo-tutorial.html`, prints em `tutoriais/tutoriais/img/` e cópia própria dos estilos em `tutoriais/ds/` |
| `ferramentas/rodar.mjs` | a bateria passa a testar a página inicial e os tutoriais de `tutoriais/` (arquivos que começam com `_` ficam de fora) |
| 3 tutoriais | `<title>` encurtado para até 70 caracteres (regra `long-title` do html-validate); o `h1` não mudou |
| `sitemap/ERROS.md` | nova seção "Reprovações conhecidas na bateria de testes" |

Tutoriais incluídos:

- Como lançar a nota de Estágio e TCC no EPS
- Principais funcionalidades do EPS para professores
- Como criar e avaliar uma AP (Atividade Prática) no EPS
- Como simular o usuário do aluno no EPS
- Avaliações Supervisionadas: token, horários e folha de agendamentos
- RDA: como enviar mensagens aos alunos ou obter o WhatsApp

## Inconsistências

- `tutoriais/ds/` é uma cópia dos estilos do kit com `comum.css` e `tutoriais.css` próprios; não usa `conteudo/assets/` nem `comum/comum.css` deste repositório.
- O site é público: os tutoriais ficam acessíveis a qualquer pessoa, apesar do `noindex`.
- Os prints vieram de PDFs internos. Nomes, CPF, e-mail, matrícula, link de acesso do aluno e token do dia foram borrados; vale uma conferência de outra pessoa.
- `rodar.mjs` serve `.json` como `application/octet-stream`; a lista da página inicial carrega mesmo assim.
- As páginas são de uso interno, mas o GitHub Pages é público: o `noindex` só tira as páginas da busca; quem tiver o link abre normalmente.
- `tutoriais/robots.txt` não tem efeito: o robots.txt só vale na raiz do domínio. Quem impede a indexação é o `noindex` de cada página.

## Testes

`npm test` (Node 26.15.0, Chrome), nas 7 páginas de `tutoriais/`:

| Etapa | Resultado |
| --- | --- |
| Contraste (390 e 1280 px) | aprovado; 1 elemento para conferir a olho em `criacao-ap.html` (390 px) |
| Responsividade (320 a 1440 px e zoom 200%) | aprovado |
| Links | aprovado |
| Sintaxe | aprovado depois de encurtar 3 títulos |
| Lighthouse | desempenho 91 a 97 (celular) e 98 a 100 (desktop); acessibilidade 100; boas práticas 100; **SEO 63** |

SEO 63 é exceção intencional: o único item reprovado é "página bloqueada para indexação", causado pelo `noindex`, que fica porque as páginas são de uso interno. Registrado em `sitemap/ERROS.md`.

Fora dos tutoriais, a mesma execução reprovou o desempenho no celular de `index.html` (87) e `nucleo/exemplo.html` (80); essas páginas não foram alteradas.

## Falta aprovar

- Aceite da exceção de SEO por quem aprova a publicação.
- Aprovação visual do site publicado.
- Revisão do conteúdo dos tutoriais por quem usa o EPS.
