import type { Drink, RoomPosition, RoomState } from '~/constants/room'

const ALONE_INTERVAL = 5_000
const COMPANY_INTERVAL = 2_000
const VISITOR_INTERVAL = 30_000
const MOVE_DELAY = 250

/** Estado da sala, renovado enquanto a aba está visível. Para quem entrou, cada renovação também marca presença. */
export function useRoom() {
  const { member, status } = useMember()
  const visibility = useDocumentVisibility()

  const room = ref<RoomState | null>(null)
  const loadError = ref<number | null>(null)
  const saveError = ref<number | null>(null)
  const saving = ref(false)

  const ready = computed(() => status.value === 'success' || status.value === 'error')
  const interval = computed(() => {
    if (!member.value) return VISITOR_INTERVAL
    const company = room.value?.people.some((person) => person.online && person.id !== room.value?.me?.id)
    return company ? COMPANY_INTERVAL : ALONE_INTERVAL
  })

  // Uma renovação que começou antes de um envio ou passo traria a sala desatualizada.
  let version = 0

  // Passo já mostrado na tela e ainda não confirmado pelo servidor. `null` é o lugar na mesa.
  let unsaved: { position: RoomPosition | null } | undefined
  let moveTimer: ReturnType<typeof setTimeout> | undefined

  function show(state: RoomState) {
    const mine = state.people.find((person) => person.id === state.me?.id)
    if (mine && unsaved) mine.position = unsaved.position
    room.value = state
  }

  async function refresh() {
    if (saving.value || unsaved) return
    const started = version
    try {
      const state = member.value
        ? await $fetch<RoomState>('/api/room/presence', { method: 'PUT' })
        : await $fetch<RoomState>('/api/room')
      if (started !== version) return
      show(state)
      loadError.value = null
    } catch (error) {
      const { statusCode = 500 } = error as { statusCode?: number }
      if (statusCode === 401) await refreshNuxtData('member')
      loadError.value = statusCode
    }
  }

  async function save(path: string, options: { method: 'POST' | 'PUT' | 'DELETE'; body?: Record<string, string> }) {
    version++
    saving.value = true
    saveError.value = null
    try {
      show(await $fetch<RoomState>(`/api/room/${path}`, options))
      return true
    } catch (error) {
      saveError.value = (error as { statusCode?: number }).statusCode ?? 500
      return false
    } finally {
      saving.value = false
    }
  }

  /** Mostra o passo na hora e grava quando a pessoa para de andar. `null` volta para o lugar na mesa. */
  function moveTo(position: RoomPosition | null) {
    version++
    unsaved = { position }
    if (room.value) show({ ...room.value })
    clearTimeout(moveTimer)
    moveTimer = setTimeout(saveMove, MOVE_DELAY)
  }

  async function saveMove() {
    const move = unsaved
    if (!move) return
    try {
      const state = await $fetch<RoomState>('/api/room/position', {
        method: move.position ? 'PUT' : 'DELETE',
        body: move.position ?? undefined,
      })
      if (move !== unsaved) return
      unsaved = undefined
      show(state)
    } catch (error) {
      if (move !== unsaved) return
      unsaved = undefined
      saveError.value = (error as { statusCode?: number }).statusCode ?? 500
    }
  }

  async function block(personId: string) {
    saveError.value = null
    try {
      await $fetch('/api/moderation/blocks', { method: 'POST', body: { personId } })
      await refresh()
    } catch (error) {
      saveError.value = (error as { statusCode?: number }).statusCode ?? 500
    }
  }

  const { pause, resume } = useTimeoutPoll(refresh, interval, { immediate: false })

  watch(
    () => ready.value && visibility.value === 'visible',
    (active) => (active ? resume() : pause()),
    { immediate: import.meta.client }
  )

  return {
    room,
    loadError,
    saveError,
    saving,
    send: (body: string) => save('messages', { method: 'POST', body: { body } }),
    removeMessage: (id: string) => save(`messages/${id}`, { method: 'DELETE' }),
    moveTo,
    setDrink: (drink: Drink) => save('drink', { method: 'PUT', body: { drink } }),
    setThought: (thought: string) => save('thought', { method: 'PUT', body: { thought } }),
    removeThought: (personId: string) => save(`thought/${personId}`, { method: 'DELETE' }),
    leave: () => save('seat', { method: 'DELETE' }),
    sitAgain: () => save('seat', { method: 'PUT' }),
    block,
  }
}
