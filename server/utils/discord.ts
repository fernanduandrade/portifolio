/** Avisa o dono do site em um canal do Discord. Não faz nada sem webhook, e uma falha não interrompe quem chamou. */
export async function notifyOwner(content: string) {
  const { discordWebhookUrl } = useRuntimeConfig()
  if (!discordWebhookUrl) return

  try {
    await $fetch(discordWebhookUrl, {
      method: 'POST',
      timeout: 3000,
      retry: 0,
      // O texto vem de terceiros e não pode marcar ninguém no servidor.
      body: { content, allowed_mentions: { parse: [] } },
    })
  } catch (error) {
    // A mensagem do erro inclui a URL do webhook, que é secreta.
    console.error('Discord: o aviso não foi enviado.', (error as { statusCode?: number }).statusCode ?? 'sem resposta')
  }
}
