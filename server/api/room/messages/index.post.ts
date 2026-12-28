import { MESSAGE_MAX_LENGTH } from '~/constants/room'

const LIMIT = 10

export default defineEventHandler(async (event) => {
  const member = await requireMember(event)

  const input = await readBody(event)
  const body = typeof input?.body === 'string' ? input.body.trim() : ''
  if (!body || body.length > MESSAGE_MAX_LENGTH) {
    throw createError({ statusCode: 422, statusMessage: 'Invalid message' })
  }

  if (await isBlocked(member)) throw createError({ statusCode: 403, statusMessage: 'Member blocked' })

  const [person] = await db()<{ id: string; recent: number }[]>`
    select
      id,
      (
        select count(*)::int
        from room_messages
        where room_member_id = room_members.id and created_at > now() - interval '1 minute'
      ) as recent
    from room_members
    where member_iss = ${member.iss} and member_sub = ${member.sub} and left_at is null
  `
  if (!person) throw createError({ statusCode: 409, statusMessage: 'Not seated' })
  if (person.recent >= LIMIT) throw createError({ statusCode: 429, statusMessage: 'Too many messages' })

  await db()`insert into room_messages (room_member_id, body) values (${person.id}, ${body})`
  await db()`delete from room_messages where created_at < now() - interval '30 minutes'`

  setResponseStatus(event, 201)
  return roomState(member)
})
