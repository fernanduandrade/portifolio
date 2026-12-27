import * as oidc from 'openid-client'

let discovery: Promise<oidc.Configuration> | undefined

export function he4rtClient() {
  const { issuer, clientId, clientSecret } = useRuntimeConfig().he4rt
  const server = new URL(issuer)

  // O He4rt ID só aceita o segredo por HTTP Basic, e a biblioteca só confere a assinatura do ID token se pedirmos.
  const execute = [oidc.enableNonRepudiationChecks]
  if (server.hostname === 'localhost') execute.push(oidc.allowInsecureRequests)

  discovery ??= oidc
    .discovery(server, clientId, undefined, oidc.ClientSecretBasic(clientSecret), { execute })
    .catch((error) => {
      discovery = undefined
      throw error
    })

  return discovery
}
