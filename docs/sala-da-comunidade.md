# Sala da comunidade

Decidido em 2026-12-28. O login está descrito em [he4rt-id-e-comentarios.md](he4rt-id-e-comentarios.md).

## Contexto

Os comentários só aparecem dentro de um artigo, então a comunidade quase não era vista no site. A sala, em `/community`, mostra quem entrou com o He4rt ID em volta de mesas, inspirada no Gather.

## Decisões

| Decisão | Motivo | Alternativa descartada |
| --- | --- | --- |
| O primeiro login cria o avatar, sem precisar estar online | A sala não parece vazia quando ninguém está conectado | Mostrar só quem está online, ou exigir um clique em "sentar" |
| Aviso junto do botão de login e opção de sair da sala | O nome fica público, e a pessoa precisa saber disso e poder desfazer | Só remover a pedido |
| Quem sai continua no banco com `left_at` | O próximo login não senta a pessoa de novo | Apagar o registro |
| Conversa sem aprovação prévia, lida só por quem está na sala | Conversa ao vivo não funciona com fila. Comentários continuam com aprovação, porque são públicos | Recados moderados, chat aberto a visitantes |
| Mensagens aparecem por 30 minutos | É uma conversa, não um arquivo, e reduz o que precisa ser moderado | Histórico permanente |
| O dono apaga mensagens e bloqueia pela conversa. O bloqueio é o mesmo dos comentários | Uma lista só de pessoas bloqueadas | Bloqueio separado para a sala |
| Até 10 mensagens por pessoa a cada minuto | Contém spam sem outro serviço | Captcha |
| O navegador consulta a sala a cada 2 segundos com companhia online, 5 sozinho e 30 como visitante, e para com a aba oculta | Usa só o Neon. O atraso curto basta para conversar e ver os outros andarem | WebSocket na Vercel: a conexão cai na duração máxima da função e as instâncias não compartilham memória |
| Avatar de bichinho gerado a partir do `id` do lugar | O He4rt ID não envia foto, e um bichinho não supõe a aparência de ninguém | Upload de foto, personagens humanos |
| Andar clicando no chão ou com as setas. O passo aparece na hora para quem anda e é gravado quando a pessoa para | Funciona sem WebSocket: os outros veem o avatar deslizar até o destino na próxima consulta | Transmitir cada passo ao vivo |
| Posição em % da largura e pixels de altura (`position_x`, `position_y`). Sem posição, a pessoa está no próprio lugar | A sala muda de largura entre celular e computador, mas não de altura | Pixels nos dois eixos |
| Quem anda mantém o lugar na mesa reservado | A pessoa sempre pode voltar com um clique | Liberar o lugar |
| Balão de pensamento com café ou energético, escolhido pela pessoa. Sem escolha, o `id` define | Dá vida à sala mesmo sem conversa. A lata é um desenho próprio, sem a marca de nenhum energético | Usar o logotipo da Monster |
| Pensamento escrito, de até 60 caracteres, só para quem está na sala. O dono pode apagar | O texto não passa por aprovação, então segue a regra da conversa. Visitantes veem a bebida | Mostrar a todos, aprovar cada pensamento |
| Convite do Discord da He4rt no topo da página, para visitantes e membros | A conversa da comunidade acontece lá, e a sala é a porta de entrada. No topo, o link aparece mesmo se a sala não carregar | Link só para quem entrou, ou só no rodapé |
| Cenário de evento entre amigos (palco, telão, bar e som) desenhado em código (`RoomSprite`), acima das mesas | Não depende de imagens nem de licença. Acima das mesas, ele não muda de lugar quando a sala cresce | Parquinho, que existiu antes do primeiro commit. Pacote de tiles pronto |
| Mesas de quatro lugares, no mínimo quatro mesas, por ordem de chegada e com o dono no primeiro lugar | Mesas pequenas lembram uma roda de amigos, e a pessoa quase sempre encontra seu lugar onde deixou | Uma mesa grande de seis lugares, mesas por tema |

"Online" é quem deu sinal nos últimos 30 segundos com a sala aberta. Navegar em outra página do site não conta.

As mensagens vencidas são apagadas do banco quando alguém envia uma nova. Até lá, ficam gravadas, mas não aparecem.

## Publicar

Rode `pnpm db:migrate` no banco de produção antes de publicar. Sem as tabelas, o login e os comentários funcionam, mas a sala não carrega.

## Evoluir

Mostrar cada passo dos outros ao vivo exige atualização imediata e um lugar único para o estado. A opção preferida é um Durable Object da Cloudflare por sala, se o uso justificar.
