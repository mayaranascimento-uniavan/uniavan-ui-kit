# Site de tutoriais do EPS para teste

## Pedido

Publicar o site de tutoriais (versão conteúdo) neste repositório para rodar os testes antes da versão oficial.

## O que mudou

| Item | Mudança |
| --- | --- |
| `tutoriais/` | novo: página inicial com busca e filtro (`index.html` + `tutoriais.json`), 6 tutoriais em `tutoriais/tutoriais/`, modelo `_modelo-tutorial.html`, prints em `tutoriais/tutoriais/img/` e cópia própria dos estilos em `tutoriais/ds/` |
| `ferramentas/rodar.mjs` | a bateria passa a testar a página inicial e os tutoriais de `tutoriais/` (arquivos que começam com `_` ficam de fora) |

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

## Testes

Conferência manual no navegador: sem rolagem horizontal de 320 a 1440 px nas 7 páginas, marcações dos prints alinhadas e visualizador de prints testado em 375, 768 e 1440 px. A bateria `npm test` ainda não foi executada: a máquina de origem não tem Node.

## Falta aprovar

- Aprovação visual do site publicado.
- `npm test` com 100% de aprovação nas páginas de `tutoriais/`.
- Revisão do conteúdo dos tutoriais por quem usa o EPS.
