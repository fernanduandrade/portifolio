import type { H3Event } from 'h3'
import { serverQueryContent } from '#content/server'
import type { ModerationQueue } from '~/constants/comments'

type PendingRow = { id: string; post_id: string; member_name: string; body: string; created_at: Date }

export async function moderationQueue(event: H3Event): Promise<ModerationQueue> {
  const [pending, blocked, posts] = await Promise.all([
    db()<PendingRow[]>`
      select id, post_id, member_name, body, created_at
      from comments
      where approved_at is null
      order by created_at, id
    `,
    db()<{ id: string; name: string }[]>`
      select id, member_name as name from blocked_members order by blocked_at desc
    `,
    serverQueryContent(event, '/pt/blog').only(['postId', 'title', '_path']).find(),
  ])

  return {
    pending: pending.map((row) => {
      const post = posts.find(({ postId }) => postId === row.post_id)
      return {
        id: row.id,
        postId: row.post_id,
        postTitle: post?.title ?? row.post_id,
        postPath: post?._path ?? null,
        name: row.member_name,
        body: row.body,
        createdAt: row.created_at.toISOString(),
      }
    }),
    blocked: [...blocked],
  }
}
