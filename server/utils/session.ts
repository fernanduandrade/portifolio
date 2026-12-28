import type { H3Event } from 'h3'

export type Member = { iss: string; sub: string; name: string }

type LoginAttempt = { state: string; nonce: string; verifier: string; returnTo: string }

const MEMBER_COOKIE = 'member'
const WEEK = 60 * 60 * 24 * 7
const HALF_HOUR = 60 * 30

function sealedSession<T extends Record<string, any>>(event: H3Event, name: string, maxAge: number) {
  return useSession<T>(event, {
    name,
    maxAge,
    password: useRuntimeConfig().sessionPassword,
    cookie: { sameSite: 'lax' },
  })
}

export const useMemberSession = (event: H3Event) =>
  sealedSession<{ member?: Member }>(event, MEMBER_COOKIE, WEEK)

export const useLoginAttempt = (event: H3Event) =>
  sealedSession<Partial<LoginAttempt>>(event, 'he4rt-login', HALF_HOUR)

export async function currentMember(event: H3Event) {
  // Abrir a sessão criaria um cookie para quem só está lendo o artigo.
  if (!getCookie(event, MEMBER_COOKIE)) return null

  const session = await useMemberSession(event)
  return session.data.member ?? null
}

export async function requireMember(event: H3Event) {
  const member = await currentMember(event)
  if (!member) throw createError({ statusCode: 401, statusMessage: 'Login required' })
  return member
}

export function isOwner(member: Member | null) {
  const { issuer, ownerSub } = useRuntimeConfig().he4rt
  return !!member && !!ownerSub && member.sub === ownerSub && member.iss === issuer
}

export async function requireOwner(event: H3Event) {
  const member = await requireMember(event)
  if (!isOwner(member)) throw createError({ statusCode: 403, statusMessage: 'Owner only' })
}

/** Sala no idioma escolhido pela pessoa, para quando não se sabe de que página ela veio. */
export function communityPage(event: H3Event) {
  const locale = getCookie(event, 'i18n_redirected') ?? ''
  return `/${['pt', 'en', 'es'].includes(locale) ? locale : 'pt'}/community`
}

/** Aceita só páginas do próprio site, para o login não redirecionar a outro domínio. */
export function localPage(path: unknown) {
  return typeof path === 'string' && /^\/(?:pt|en|es)(?:\/[\w%-]+)*$/.test(path) ? path : '/'
}
