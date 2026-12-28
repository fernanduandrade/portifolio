import { DRINKS } from '~/constants/room'

export default defineEventHandler(async (event) => {
  const member = await requireMember(event)

  const input = await readBody(event)
  const drink = DRINKS.find((option) => option === input?.drink)
  if (!drink) throw createError({ statusCode: 422, statusMessage: 'Invalid drink' })

  await db()`
    update room_members set drink = ${drink}, thought = null
    where member_iss = ${member.iss} and member_sub = ${member.sub}
  `
  return roomState(member)
})
