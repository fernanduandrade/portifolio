/** Mensagem para quem recusou o acesso no He4rt ID ou voltou de um login vencido ou com falha. */
export function useLoginNotice() {
  const route = useRoute()
  const { t } = useI18n()

  return computed(() => {
    if (route.query.login === 'denied') return t('community.loginDenied')
    if (route.query.login === 'expired') return t('community.loginExpired')
    if (route.query.login === 'error') return t('community.loginError')
    return ''
  })
}
