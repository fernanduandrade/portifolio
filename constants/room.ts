export const MESSAGE_MAX_LENGTH = 280
export const THOUGHT_MAX_LENGTH = 60
export const SEATS_PER_TABLE = 4

export const DRINKS = ['coffee', 'energy'] as const
export type Drink = (typeof DRINKS)[number]

/** Onde ficam os pés do avatar: `x` em % da largura da sala e `y` em pixels a partir do topo. */
export type RoomPosition = { x: number; y: number }

export type RoomPerson = {
  id: string
  name: string
  online: boolean
  isOwner: boolean
  /** `null` para quem está no próprio lugar da mesa. */
  position: RoomPosition | null
  drink: Drink
  /** Pensamento escrito, que substitui a bebida. Sempre `null` para quem não está sentado na sala. */
  thought: string | null
}

export type RoomMessage = {
  id: string
  personId: string
  name: string
  body: string
  createdAt: string
  /** Recente o bastante para aparecer no balão sobre o avatar. */
  fresh: boolean
  canDelete: boolean
}

export type RoomState = {
  people: RoomPerson[]
  /** `null` para visitantes e para quem ainda não tem avatar. */
  me: { id: string; seated: boolean } | null
  /** Vazio para quem não está sentado na sala. */
  messages: RoomMessage[]
}
