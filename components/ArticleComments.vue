<template>
  <div class="comments">
    <h2 class="comments-title">{{ $t('community.comments') }}<span v-if="publishedCount"> ({{ publishedCount }})</span></h2>

    <p v-if="status === 'error'" class="comments-muted" role="alert">{{ $t('community.unavailable') }}</p>
    <p v-else-if="status === 'success' && !comments.length" class="comments-muted">{{ $t('community.empty') }}</p>

    <ul v-if="comments?.length" class="comments-list">
      <li v-for="comment in comments" :key="comment.id" class="comment">
        <div class="comment-meta">
          <strong>{{ comment.name }}</strong>
          <time :datetime="comment.createdAt">{{ formatDate(comment.createdAt) }}</time>
          <span v-if="comment.pending" class="comment-pending">{{ $t('community.pending') }}</span>
          <button v-if="comment.canDelete" type="button" class="comments-link" :disabled="saving" @click="remove(comment)">
            {{ $t('community.delete') }}
          </button>
        </div>
        <p class="comment-body">{{ comment.body }}</p>
      </li>
    </ul>

    <form v-if="member" class="comments-form" @submit.prevent="publish">
      <label for="comment-body" class="comments-muted">{{ $t('community.commentAs', { name: member.name }) }}</label>
      <textarea
        id="comment-body"
        v-model="body"
        rows="4"
        required
        :maxlength="COMMENT_MAX_LENGTH"
        :placeholder="$t('community.placeholder')"
      />
      <p v-if="!member.isOwner" class="comments-muted">{{ $t('community.approvalHint') }}</p>
      <div class="comments-actions">
        <button type="submit" class="comments-submit" :disabled="saving || !body.trim()">{{ $t('community.publish') }}</button>
        <NuxtLinkLocale v-if="member.isOwner" to="/moderation" class="comments-link">{{ $t('moderation.title') }}</NuxtLinkLocale>
        <button type="button" class="comments-link" @click="signOut">{{ $t('community.signOut') }}</button>
      </div>
    </form>
    <template v-else-if="sessionStatus === 'success'">
      <a :href="loginUrl" rel="nofollow" class="comments-submit">{{ $t('community.signIn') }}</a>
      <p class="comments-muted">{{ $t('room.signInHint') }}</p>
    </template>

    <p v-if="errorMessage" class="comments-muted" role="alert">{{ errorMessage }}</p>
  </div>
</template>

<script setup>
import { COMMENT_MAX_LENGTH } from '~/constants/comments'

const props = defineProps({ postId: { type: String, required: true } })

const { locale, t } = useI18n()
const { member, status: sessionStatus, loginUrl, signOut } = useMember()
const { data: comments, status } = useFetch(() => `/api/comments/${props.postId}`, { server: false })

const publishedCount = computed(() => comments.value?.filter((comment) => !comment.pending).length ?? 0)

const body = ref('')
const saving = ref(false)
const errorMessage = ref('')

const ERRORS = { 403: 'community.blocked', 429: 'community.tooMany' }

async function save(request) {
  saving.value = true
  errorMessage.value = ''
  try {
    comments.value = await request()
    return true
  } catch (error) {
    errorMessage.value = t(ERRORS[error.statusCode] ?? 'community.saveError')
    return false
  } finally {
    saving.value = false
  }
}

async function publish() {
  const saved = await save(() =>
    $fetch(`/api/comments/${props.postId}`, { method: 'POST', body: { body: body.value } })
  )
  if (saved) body.value = ''
}

function remove(comment) {
  if (!window.confirm(t('community.confirmDelete'))) return
  save(() => $fetch(`/api/comments/${props.postId}/${comment.id}`, { method: 'DELETE' }))
}

function formatDate(date) {
  return new Date(date).toLocaleDateString(locale.value, { year: 'numeric', month: 'long', day: 'numeric' })
}
</script>

<style scoped>
.comments { margin-top: var(--space-10); }

.comments-title {
  margin-bottom: var(--space-4);
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text);
}

.comments-muted {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  list-style: none;
}

.comment-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-3);
  font-size: 0.8125rem;
  color: var(--text-faint);
}

.comment-meta strong { font-size: 0.875rem; color: var(--text); }

.comment-pending {
  padding: 0 var(--space-2);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-full);
  font-size: 0.75rem;
}

.comment-body {
  margin-top: var(--space-1);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: var(--text-muted);
}

.comments-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin-top: var(--space-8);
}

.comments-form textarea {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  resize: vertical;
}

.comments-actions {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.comments-submit {
  display: inline-block;
  padding: var(--space-2) var(--space-5);
  border: 0;
  border-radius: var(--radius-full);
  background: var(--accent);
  color: var(--bg);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
}

a.comments-submit { margin: var(--space-6) 0 var(--space-3); }
.comments-submit:disabled { opacity: 0.5; cursor: default; }

.comments-link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--text-faint);
  font: inherit;
  font-size: 0.8125rem;
  text-decoration: underline;
  cursor: pointer;
}

.comments-link:hover { color: var(--text); }
</style>
