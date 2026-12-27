export default defineEventHandler(async (event) => {
  const member = await requireMember(event)
  const reaction = requireReaction(event)
  const postId = await requirePost(event)

  await db()`
    insert into reactions (post_id, member_iss, member_sub, reaction)
    values (${postId}, ${member.iss}, ${member.sub}, ${reaction})
    on conflict do nothing
  `
  return reactionSummary(postId, member)
})
