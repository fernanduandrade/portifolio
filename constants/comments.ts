export const COMMENT_MAX_LENGTH = 2000

export type Comment = {
  id: string
  name: string
  body: string
  createdAt: string
  canDelete: boolean
}
