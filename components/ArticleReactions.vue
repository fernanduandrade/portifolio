<template>
  <div>
    <div class="reactions" role="group" :aria-label="$t('community.reactions')">
      <button
        v-for="{ key, emoji } in REACTIONS"
        :key="key"
        type="button"
        class="reaction"
        :class="{ active: isMine(key) }"
        :aria-pressed="isMine(key)"
        :aria-label="`${$t(`community.reaction.${key}`)}: ${count(key)}`"
        :title="$t(`community.reaction.${key}`)"
        :disabled="saving || status !== 'success'"
        @click="toggle(key)"
      >
        <span aria-hidden="true">{{ emoji }}</span>
        <span aria-hidden="true">{{ count(key) }}</span>
      </button>
    </div>
    <p v-if="failed || status === 'error'" class="reactions-error" role="alert">
      {{ $t(failed ? 'community.saveError' : 'community.unavailable') }}
    </p>
  </div>
</template>

<script setup>
import { REACTIONS } from '~/constants/reactions'

const props = defineProps({ postId: { type: String, required: true } })

const { member, loginUrl } = useMember()
const { data, status } = useFetch(() => `/api/reactions/${props.postId}`, { server: false })

const saving = ref(false)
const failed = ref(false)

const count = (key) => data.value?.counts[key] ?? 0
const isMine = (key) => data.value?.mine.includes(key) ?? false

async function toggle(key) {
  if (!member.value) {
    window.location.href = loginUrl.value
    return
  }

  saving.value = true
  failed.value = false
  try {
    data.value = await $fetch(`/api/reactions/${props.postId}/${key}`, { method: isMine(key) ? 'DELETE' : 'PUT' })
  } catch {
    failed.value = true
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.reactions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.reaction {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--border);
  border-radius: var(--radius-full);
  background: var(--surface);
  color: var(--text-muted);
  font: inherit;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: background var(--transition-fast), border-color var(--transition-fast);
}

.reaction:hover:not(:disabled) { background: var(--bg-hover); }
.reaction:disabled { cursor: default; }

.reaction.active {
  border-color: var(--text);
  color: var(--text);
  font-weight: 600;
}

.reactions-error {
  margin-top: var(--space-3);
  font-size: 0.875rem;
  color: var(--text-muted);
}
</style>
