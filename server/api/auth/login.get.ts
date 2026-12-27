import * as oidc from 'openid-client'

export default defineEventHandler(async (event) => {
  const returnTo = localPage(getQuery(event).returnTo)

  try {
    const client = await he4rtClient()
    const state = oidc.randomState()
    const nonce = oidc.randomNonce()
    const verifier = oidc.randomPKCECodeVerifier()

    const attempt = await useLoginAttempt(event)
    await attempt.update({ state, nonce, verifier, returnTo })

    const url = oidc.buildAuthorizationUrl(client, {
      redirect_uri: useRuntimeConfig().he4rt.redirectUri,
      scope: 'openid profile',
      state,
      nonce,
      code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
      code_challenge_method: 'S256',
    })
    return sendRedirect(event, url.href)
  } catch (error) {
    console.error('He4rt ID: não foi possível iniciar o login.', (error as Error).message)
    return sendRedirect(event, `${returnTo}?login=error#community`)
  }
})
