export const COMMENT_MAX_LENGTH = 2000

export type Comment = {
  id: string
  name: string
  body: string
  createdAt: string
  pending: boolean
  canDelete: boolean
}

export type ModerationQueue = {
  pending: {
    id: string
    postId: string
    postTitle: string
    postPath: string | null
    name: string
    body: string
    createdAt: string
  }[]
  blocked: { id: string; name: string }[]
}
