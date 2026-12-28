import { DRINKS, type Drink, type RoomMessage, type RoomState } from '~/constants/room'

type PersonRow = {
  id: string
  member_iss: string
  member_sub: string
  member_name: string
  online: boolean
  seated: boolean
  position_x: number | null
  position_y: number | null
  drink: Drink | null
  thought: string | null
}

type MessageRow = {
  id: string
  room_member_id: string
  member_name: string
  body: string
  created_at: Date
  fresh: boolean
}

/** Cria o avatar no primeiro login. Quem saiu da sala continua fora. */
export async function joinRoom(member: Member) {
  await db()`
    insert into room_members (member_iss, member_sub, member_name)
    values (${member.iss}, ${member.sub}, ${member.name})
    on conflict (member_iss, member_sub) do update set member_name = excluded.member_name
  `
}

export async function isBlocked(member: Member) {
  const [{ blocked }] = await db()<{ blocked: boolean }[]>`
    select exists (
      select 1 from blocked_members where member_iss = ${member.iss} and member_sub = ${member.sub}
    ) as blocked
  `
  return blocked
}

export async function roomState(member: Member | null): Promise<RoomState> {
  const rows = await db()<PersonRow[]>`
    select
      id, member_iss, member_sub, member_name, position_x, position_y, drink, thought,
      coalesce(seen_at > now() - interval '30 seconds', false) as online,
      left_at is null as seated
    from room_members
    where not exists (
      select 1
      from blocked_members
      where blocked_members.member_iss = room_members.member_iss
        and blocked_members.member_sub = room_members.member_sub
    )
    order by joined_at, id
  `
  const mine = rows.find((row) => row.member_iss === member?.iss && row.member_sub === member?.sub)

  const people = rows
    .filter((row) => row.seated)
    .map((row) => ({
      id: row.id,
      name: row.member_name,
      online: row.online,
      isOwner: isOwner({ iss: row.member_iss, sub: row.member_sub, name: row.member_name }),
      position:
        row.position_x === null || row.position_y === null ? null : { x: row.position_x, y: row.position_y },
      // Sem escolha, o próprio id define a bebida, para a sala ter variedade desde o início.
      drink: row.drink ?? DRINKS[Number.parseInt(row.id[0], 16) % DRINKS.length],
      // O texto não passa por aprovação, então não aparece para o público.
      thought: mine?.seated ? row.thought : null,
    }))
    .sort((a, b) => Number(b.isOwner) - Number(a.isOwner))

  return {
    people,
    me: mine ? { id: mine.id, seated: mine.seated } : null,
    messages: mine?.seated ? await recentMessages(mine.id, isOwner(member)) : [],
  }
}

async function recentMessages(personId: string, owner: boolean): Promise<RoomMessage[]> {
  const rows = await db()<MessageRow[]>`
    select
      room_messages.id, room_member_id, member_name, body, created_at,
      created_at > now() - interval '20 seconds' as fresh
    from room_messages
    join room_members on room_members.id = room_member_id
    where created_at > now() - interval '30 minutes'
      and left_at is null
      and not exists (
        select 1
        from blocked_members
        where blocked_members.member_iss = room_members.member_iss
          and blocked_members.member_sub = room_members.member_sub
      )
    order by created_at desc, room_messages.id
    limit 50
  `
  return rows.reverse().map((row) => ({
    id: row.id,
    personId: row.room_member_id,
    name: row.member_name,
    body: row.body,
    createdAt: row.created_at.toISOString(),
    fresh: row.fresh,
    canDelete: owner || row.room_member_id === personId,
  }))
}
