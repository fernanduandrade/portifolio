import { THOUGHT_MAX_LENGTH } from '~/constants/room'

/** Grava o pensamento escrito. Texto vazio volta para a bebida. */
export default defineEventHandler(async (event) => {
  const member = await requireMember(event)

  const input = await readBody(event)
  if (typeof input?.thought !== 'string') throw createError({ statusCode: 422, statusMessage: 'Invalid thought' })
  const thought = input.thought.replace(/\s+/g, ' ').trim()
  if (thought.length > THOUGHT_MAX_LENGTH) throw createError({ statusCode: 422, statusMessage: 'Invalid thought' })

  await db()`
    update room_members set thought = ${thought || null}
    where member_iss = ${member.iss} and member_sub = ${member.sub} and left_at is null
  `
  return roomState(member)
})
