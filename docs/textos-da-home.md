# Textos da home

Decidido em 2026-12-28. Os textos ficam em `i18n/locales/*.json`, nas chaves `hero` e `home.seo`.

## Contexto

A home chegou a ter um destaque sobre geoprocessamento e agronegócio, seguido de uma bio com stack e um caso de produção. O resultado ficou longo e foi desfeito no mesmo dia. O título da aba, curto e direto, é a referência de tom.

## Decisões

| Decisão | Motivo | Alternativa descartada |
| --- | --- | --- |
| Abaixo do nome, a mesma linha do `ogTitle`: "Software Engineer \| .NET, Cloud e GIS" | É curta e direta, e a home diz o mesmo que o link compartilhado | "Construo o backend de plataformas de geoprocessamento e agronegócio."; "Sou Software Engineer e trabalho com sistemas distribuídos, cloud e geoprocessamento." |
| Sem bio | Os artigos e projetos logo abaixo já mostram o trabalho | Parágrafo com stack e o job que caiu de 6h18 para 40 segundos |
| Sem selo de cargo acima do nome | Repetia o "Software Engineer" da linha de baixo | Selo com "Software Engineer" ou só "Brasil" |
| O nome continua como `h1` | Quem procura pelo nome encontra a página, e o layout não muda | Frase de destaque como `h1` |
| Título da aba e de compartilhamento com ".NET, Cloud e GIS" | São termos que recrutadores buscam | Só nome e cargo |

## Ao editar

- A linha fica em `hero.lead`, nas três traduções. Se mudar, mude também `home.seo.title` e `home.seo.ogTitle`.
- O `vue-i18n` usa `|` para separar plurais. Para exibir o caractere, escreva `{'|'}`.
