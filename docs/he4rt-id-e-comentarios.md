# Login com He4rt ID, reações e comentários

Decidido em 2026-12-26.

## Contexto

Os artigos do blog não tinham como receber retorno dos leitores. O He4rt ID confirma quem é a pessoa, mas não guarda dados dos apps.

## Decisões

| Decisão | Motivo | Alternativa descartada |
| --- | --- | --- |
| `openid-client` com `client_secret_basic` e `enableNonRepudiationChecks` | O `/token` do He4rt ID recusa o segredo no corpo, e a biblioteca não confere a assinatura do ID token por padrão | `nuxt-auth-utils` 0.6: exige Nuxt 4.6+, envia o segredo no corpo e não confere a assinatura |
| Sessão de 7 dias em cookie criptografado (`useSession` do h3) | Dispensa uma tabela de sessões | Sessão no banco |
| A tentativa de login vale 30 minutos. Vencida ou sem cookie, a pessoa volta para `/community` com um aviso | Dá tempo de criar a conta no He4rt ID, e a pessoa entende o que houve. Antes ela caía na home, sem mensagem | 10 minutos, voltar para a home |
| Só os escopos `openid profile` | O nome basta para assinar um comentário | Pedir também o e-mail |
| Autor identificado por `iss` + `sub` | O nome pode mudar. A API nunca expõe o `sub` | Nome ou e-mail |
| Postgres no Neon, com o driver `postgres` | O site precisa de um banco que persista fora do servidor | JSON ou SQLite no projeto, Giscus (login do GitHub) |
| `postId` no frontmatter, igual nas três traduções | Os slugs mudam por idioma, e a conversa deve ser uma só | Usar o caminho da página |
| Comentário em texto puro, apagado de vez pelo autor ou pelo dono do site | Evita HTML de terceiros e respeita quem quer remover o que escreveu | Markdown, exclusão lógica |
| Todo comentário espera a aprovação do dono do site em `/moderation`. Os do dono entram direto | Só assim nada impróprio é publicado, e o volume é pequeno | Lista de palavras, moderação por IA, aprovar só o primeiro comentário de cada pessoa |
| Bloqueio por `iss` + `sub`, que também apaga os pendentes da pessoa e a tira da [sala](sala-da-comunidade.md) | O He4rt ID não permite ao dono do app barrar alguém | Suspensão da conta, que só a administração da He4rt faz |
| Aviso no Discord, por webhook, quando um comentário aguarda aprovação. É opcional e uma falha não impede o comentário | Sem aviso, o comentário ficaria parado até alguém abrir `/moderation` | E-mail, que exige outro serviço |
| Até 5 comentários por pessoa a cada 10 minutos | Contém spam sem outro serviço | Captcha |
| Sessão, reações e comentários carregados no navegador | O artigo continua legível se o banco ou o He4rt ID caírem | Buscar durante o SSR |
| O Claude Code não lê os arquivos `.env*`, só o `.env.example` (`.claude/settings.json`) | O `.env` guarda o segredo do He4rt ID e a senha do banco | Só pedir isso no `CLAUDE.md`, que não bloqueia nada |

O nome fica gravado junto do comentário, como estava no login. Se a pessoa mudar o nome no He4rt ID, os comentários antigos mantêm o anterior.

## Configurar

1. Copie `.env.example` para `.env` e preencha os valores.
2. Rode `pnpm db:migrate`. O comando executa os arquivos de `database/` em ordem e pode ser repetido.
3. Rode `pnpm dev` e abra `http://localhost:3000`. Use `localhost`, porque o endereço de retorno é comparado por inteiro.

`NUXT_HE4RT_OWNER_SUB` é o identificador do dono do site naquele emissor. Ele muda entre o He4rt ID local e o de produção. Sem ele, ninguém consegue aprovar comentários.

`NUXT_DISCORD_WEBHOOK_URL` vem de um canal privado do Discord, em Editar canal > Integrações > Webhooks. A URL é secreta: quem a tem consegue escrever no canal.

## Novo artigo

Coloque o mesmo `postId` nas três traduções. Sem ele, o artigo aparece sem reações e comentários. Não mude o `postId` depois de publicar, porque ele liga o artigo ao que já foi gravado.

## Publicar

1. Cadastre outro app em `https://id.heartdevs.com/app/developers`, no ambiente **Produção**, com o retorno `https://<domínio>/api/auth/callback`. Ele passa por aprovação.
2. Configure na hospedagem as variáveis do `.env.example`, com `NUXT_HE4RT_ISSUER=https://id.heartdevs.com` e uma `NUXT_SESSION_PASSWORD` nova.
3. Use outro banco ou outra branch do Neon. Reações e comentários feitos localmente apareceriam no site se o banco fosse o mesmo.
