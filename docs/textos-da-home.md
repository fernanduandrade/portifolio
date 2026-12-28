# Textos da home

Decidido em 2026-12-28. Os textos ficam em `i18n/locales/*.json`, nas chaves `hero` e `home.seo`.

## Contexto

A home dizia "trabalho com sistemas distribuídos, cloud e geoprocessamento". A frase citava áreas, mas não o que é construído nem para quem, e o geoprocessamento, que é o diferencial, vinha por último.

## Decisões

| Decisão | Motivo | Alternativa descartada |
| --- | --- | --- |
| Destaque: "Construo o backend de plataformas de geoprocessamento e agronegócio." | Diz o que é construído e para qual setor | "Especializado em sistemas distribuídos e dados geográficos" (mais genérica); "Sistemas de geoprocessamento de ponta a ponta" (mais full stack) |
| O nome continua como `h1` | Quem procura pelo nome encontra a página, e o layout não muda | Frase de destaque como `h1` |
| Citar o job que caiu de 6h18 para 40 segundos | É um resultado concreto, contado no artigo sobre índices | Adjetivos como "escalável" e "alta performance" |
| Título da aba e de compartilhamento com ".NET, Cloud e GIS" | São termos que recrutadores buscam | Só nome e cargo |

## Ao editar

- A primeira frase de `hero.bio` vira o destaque, e o restante vira o texto de apoio (`pages/index.vue`).
- O `vue-i18n` usa `|` para separar plurais. Para exibir o caractere, escreva `{'|'}`.
- Se o artigo sobre índices sair do ar, retire o número da home.
