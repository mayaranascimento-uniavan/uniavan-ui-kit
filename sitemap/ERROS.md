# Erros e inconsistências conhecidos

Verificação de 08/12/2026. Este arquivo é mantido à mão: ao corrigir um item, apague a linha e registre a mudança em [relatorios/](../relatorios/README.md).

## Páginas do sitemap com erro 404

Continuam listadas no mapa de links até serem publicadas ou retiradas.

| Página | Endereço |
| --- | --- |
| Abertura de Turmas da Pós-Graduação | <https://conteudo.uniavan.edu.br/trilha-abertura-turmas-pos-graduacao/> |
| Operação e Acompanhamento Acadêmico | <https://conteudo.uniavan.edu.br/trilha-operacao-acompanhamento-academico/> |
| Gestão Documental da Pós-Graduação | <https://conteudo.uniavan.edu.br/trilha-gestao-documental-pos-graduacao/> |
| Ajustes Acadêmicos e Históricos | <https://conteudo.uniavan.edu.br/trilha-ajustes-academicos-historicos/> |
| Certificação, Atas e Encerramento | <https://conteudo.uniavan.edu.br/trilha-certificacao-atas-encerramento/> |
| Administração e Gestão de UAN (caderno EPS) | <https://conteudo.uniavan.edu.br/ADMGN/index.html> |

## Dados das planilhas de cadernos

| Item | Situação |
| --- | --- |
| Administração Estratégica - Business Games (EPS) | o endereço tem uma vírgula a mais (`/ADMBG,/`); ficou fora do sitemap |
| Disciplinas sem link (ex.: Bromatologia, Hematologia Clínica, Evangelhos e Atos dos Apóstolos) | fora do sitemap |
| Fundamentos e Vivências em Fisioterapia, Terapia Ocupacional Social, Treinamento Esportivo | marcados como "Correção" na planilha, mas incluídos |
| `/COS-ADM/` | na planilha é autoestudo; no hub aparece como "Cadernos pedagógicos" |
| Caderno `/admbg/` | erro de script ao carregar (`require is not defined`); origem a confirmar |

## Links quebrados em páginas publicadas

| Link quebrado | Código | Onde aparece |
| --- | --- | --- |
| <https://drive.usercontent.google.com/download?id=1joAjiTq-D037b2uEw545ztLrBE8lPXpI&export=download> | 404 | página inicial |
| <https://drive.usercontent.google.com/download?id=1dToolaNIWttAOzHU-Khl4mOCE2p8AzDh&export=download> | 404 | página inicial |
| <https://drive.usercontent.google.com/download?id=1KMBSXbLZjjc8cUFQwJAvvnWRPd0WfowE&export=download> | 404 | página inicial |
| <https://drive.google.com/drive/folders/164jIrjlT_lppmgJzwDXGYUcFRbCn4R2S?usp=sharing> | 404 | página inicial |
| <https://drive.google.com/file/d/1cNBvkf6eMhUDA6FsBcgm9iMm0XRZLtd5/view> | 404 | `/estrutura/` |
| <https://drive.google.com/file/d/1KMBSXbLZjjc8cUFQwJAvvnWRPd0WfowE/view> | 404 | `/estrutura/` |
| <https://drive.google.com/file/d/1dToolaNIWttAOzHU-Khl4mOCE2p8AzDh/view> | 404 | `/estrutura/` |
| `/js/script.js` | 404 | `/estrutura` |
| `/a/DiwCeMjU.js`, `/a/BKXT7URc.css`, `/assets/favicon.png` | 404 | `/manual-conteudista` |
| Fontes `/assets/fonts/` (MuseoSans 500 e 700, Pacaembu Bold) | 404 | `/manual-conteudista/` |
| `/ds/img/u-icon.svg` e uma imagem externa de `localo.com` | 404 | `/ds/docs.html` |
| Vídeo `https://player.vimeo.com/video/903361375` | 403 | `/ds/` (pode ser bloqueio a robôs: conferir no navegador) |

## Observações sobre o Design System

O "Link para inscrição" era o formulário da Semana de Iniciação Científica (SIC), do NPC, que exige login no e-mail. Foi removido do modelo deste repositório. Não é um erro na página publicada do NPC.

## Reprovações conhecidas na bateria de testes

| Página | Etapa | Situação |
| --- | --- | --- |
| `tutoriais/` (página inicial e os 6 tutoriais) | Lighthouse, SEO 63 (celular e desktop) | **Exceção intencional.** As páginas são de uso interno e têm `<meta name="robots" content="noindex, nofollow">` para não aparecer no Google. O único item reprovado é "página bloqueada para indexação". Não retire o `noindex`. |
| `index.html` | Lighthouse, desempenho no celular 87 | já existia antes dos tutoriais (verificação de 10/12/2026) |
| `nucleo/exemplo.html` | Lighthouse, desempenho no celular 80 | já existia antes dos tutoriais (verificação de 10/12/2026) |

## Pendências de publicação

Não há endereço publicado confirmado para INOVA, Sala de Imprensa e Destaque Acadêmico.
