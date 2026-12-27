/** Quem entrou com He4rt ID. A sessão é lida só no navegador, para o HTML do artigo ser igual para todos. */
export function useMember() {
  const route = useRoute()
  const { data, status } = useFetch('/api/auth/session', { key: 'member', server: false })

  const member = computed(() => data.value?.member ?? null)
  const loginUrl = computed(() => `/api/auth/login?returnTo=${encodeURIComponent(route.path)}`)

  async function signOut() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    window.location.reload()
  }

  return { member, status, loginUrl, signOut }
}
