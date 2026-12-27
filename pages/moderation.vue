<template>
  <div class="container moderation">
    <h1 class="article-title">{{ $t('moderation.title') }}</h1>

    <template v-if="queue">
      <p v-if="!queue.pending.length" class="moderation-muted">{{ $t('moderation.empty') }}</p>

      <ul class="moderation-list">
        <li v-for="comment in queue.pending" :key="comment.id" class="moderation-item">
          <p class="moderation-muted">
            <strong>{{ comment.name }}</strong> ·
            <NuxtLink v-if="comment.postPath" :to="comment.postPath">{{ comment.postTitle }}</NuxtLink>
            <template v-else>{{ comment.postTitle }}</template>
          </p>
          <p class="moderation-body">{{ comment.body }}</p>
          <div class="moderation-actions">
            <button type="button" :disabled="saving" @click="approve(comment)">{{ $t('moderation.approve') }}</button>
            <button type="button" :disabled="saving" @click="remove(comment)">{{ $t('moderation.delete') }}</button>
            <button type="button" :disabled="saving" @click="block(comment)">{{ $t('moderation.block') }}</button>
          </div>
        </li>
      </ul>

      <template v-if="queue.blocked.length">
        <h2 class="moderation-subtitle">{{ $t('moderation.blocked') }}</h2>
        <ul class="moderation-list">
          <li v-for="person in queue.blocked" :key="person.id" class="moderation-actions">
            <span>{{ person.name }}</span>
            <button type="button" :disabled="saving" @click="unblock(person)">{{ $t('moderation.unblock') }}</button>
          </li>
        </ul>
      </template>
    </template>

    <p v-else-if="error?.statusCode === 401">
      <a :href="loginUrl" rel="nofollow">{{ $t('moderation.signIn') }}</a>
    </p>
    <p v-else-if="error" class="moderation-muted" role="alert">
      {{ $t(error.statusCode === 403 ? 'moderation.forbidden' : 'community.unavailable') }}
    </p>

    <p v-if="failed" class="moderation-muted" role="alert">{{ $t('community.saveError') }}</p>
  </div>
</template>

<script setup>
const { t } = useI18n()
const { loginUrl } = useMember()
const { data: queue, error } = useFetch('/api/moderation', { server: false })

const saving = ref(false)
const failed = ref(false)

useSeoMeta({ title: () => t('moderation.title'), robots: 'noindex, nofollow' })

async function save(path, options) {
  saving.value = true
  failed.value = false
  try {
    queue.value = await $fetch(`/api/moderation/${path}`, options)
  } catch {
    failed.value = true
  } finally {
    saving.value = false
  }
}

const approve = (comment) => save(`comments/${comment.id}`, { method: 'PUT' })
const remove = (comment) => save(`comments/${comment.id}`, { method: 'DELETE' })
const unblock = (person) => save(`blocks/${person.id}`, { method: 'DELETE' })

function block(comment) {
  if (!window.confirm(t('moderation.confirmBlock', { name: comment.name }))) return
  save('blocks', { method: 'POST', body: { commentId: comment.id } })
}
</script>

<style scoped>
.moderation {
  padding-top: var(--space-10);
  padding-bottom: var(--space-12);
}

.moderation-muted {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.moderation a { text-decoration: underline; }

.moderation-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  list-style: none;
}

.moderation-item {
  padding: var(--space-5);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface);
}

.moderation-body {
  margin: var(--space-3) 0 var(--space-4);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.moderation-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.moderation-actions button {
  padding: var(--space-1) var(--space-4);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 0.8125rem;
  cursor: pointer;
}

.moderation-actions button:hover:not(:disabled) { background: var(--bg-hover); }
.moderation-actions button:disabled { opacity: 0.5; cursor: default; }

.moderation-subtitle {
  margin: var(--space-10) 0 var(--space-4);
  font-size: 1.125rem;
  font-weight: 600;
}
</style>
