import type { H3Event } from 'h3'
import { serverQueryContent } from '#content/server'

/** Devolve o `postId` da rota, que é o mesmo nas três traduções do artigo. */
export async function requirePost(event: H3Event) {
  const postId = getRouterParam(event, 'post')!
  const posts = await serverQueryContent(event).where({ postId }).only('postId').find()
  if (!posts.length) throw createError({ statusCode: 404, statusMessage: 'Post not found' })
  return postId
}
