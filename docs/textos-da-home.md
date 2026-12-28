# Textos da home

Decidido em 2026-12-28. Os textos ficam em `i18n/locales/*.json`, nas chaves `hero` e `home.seo`.

## Contexto

A home chegou a ter um destaque sobre geoprocessamento e agronegócio, seguido de uma bio com stack e um caso de produção. O resultado ficou longo e foi desfeito no mesmo dia. O título da aba, curto e direto, é a referência de tom.

## Decisões

| Decisão | Motivo | Alternativa descartada |
| --- | --- | --- |
| Uma frase só: "Sou Software Engineer e trabalho com sistemas distribuídos, cloud e geoprocessamento." | Resume a atuação em uma linha | "Construo o backend de plataformas de geoprocessamento e agronegócio." |
| Sem bio | Os artigos e projetos logo abaixo já mostram o trabalho | Parágrafo com stack e o job que caiu de 6h18 para 40 segundos |
| O nome continua como `h1` | Quem procura pelo nome encontra a página, e o layout não muda | Frase de destaque como `h1` |
| Título da aba e de compartilhamento com ".NET, Cloud e GIS" | São termos que recrutadores buscam | Só nome e cargo |

## Ao editar

- A frase fica em `hero.lead`, nas três traduções.
- O `vue-i18n` usa `|` para separar plurais. Para exibir o caractere, escreva `{'|'}`.
