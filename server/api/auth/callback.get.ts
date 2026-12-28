import * as oidc from 'openid-client'

export default defineEventHandler(async (event) => {
  const attempt = await useLoginAttempt(event)
  const { state, nonce, verifier, returnTo = '/' } = attempt.data
  await attempt.clear()

  // Sem a tentativa guardada, o login expirou, foi concluído em outro navegador ou a URL foi aberta à mão.
  if (!state) return sendRedirect(event, `${communityPage(event)}?login=expired#community`)

  try {
    const client = await he4rtClient()
    const currentUrl = new URL(useRuntimeConfig().he4rt.redirectUri)
    currentUrl.search = getRequestURL(event).search

    const tokens = await oidc.authorizationCodeGrant(client, currentUrl, {
      expectedState: state,
      expectedNonce: nonce,
      pkceCodeVerifier: verifier,
      idTokenExpected: true,
    })
    const { iss, sub } = tokens.claims()!
    const { name = '' } = await oidc.fetchUserInfo(client, tokens.access_token, sub)

    const session = await useMemberSession(event)
    await session.update({ member: { iss, sub, name } })
    await joinRoom({ iss, sub, name }).catch((error) => {
      console.error('Sala: não foi possível criar o avatar.', error.message)
    })
    return sendRedirect(event, `${returnTo}#community`)
  } catch (error) {
    if (error instanceof oidc.AuthorizationResponseError && error.error === 'access_denied') {
      return sendRedirect(event, `${returnTo}?login=denied#community`)
    }
    console.error('He4rt ID: o retorno do login falhou.', (error as Error).message)
    return sendRedirect(event, `${returnTo}?login=error#community`)
  }
})
