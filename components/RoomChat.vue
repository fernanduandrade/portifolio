<template>
  <div class="chat">
    <h2 class="chat-title">{{ $t('room.chat') }}</h2>

    <ol ref="log" class="chat-log" role="log" tabindex="0" :aria-label="$t('room.chat')">
      <li v-if="!messages.length" class="chat-muted">{{ $t('room.noMessages') }}</li>
      <li v-for="message in messages" :key="message.id">
        <p class="chat-meta">
          <strong>{{ message.name }}</strong>
          <time :datetime="message.createdAt">{{ formatTime(message.createdAt) }}</time>
          <button v-if="message.canDelete" type="button" class="chat-link" :disabled="saving" @click="$emit('remove', message)">
            {{ $t('community.delete') }}
          </button>
          <button v-if="isOwner && message.personId !== meId" type="button" class="chat-link" :disabled="saving" @click="$emit('block', message)">
            {{ $t('moderation.block') }}
          </button>
        </p>
        <p class="chat-body">{{ message.body }}</p>
      </li>
    </ol>

    <form class="chat-form" @submit.prevent="submit">
      <input
        v-model="body"
        type="text"
        required
        autocomplete="off"
        :maxlength="MESSAGE_MAX_LENGTH"
        :placeholder="$t('room.placeholder')"
        :aria-label="$t('room.placeholder')"
      />
      <button type="submit" :disabled="saving || !body.trim()">{{ $t('room.send') }}</button>
    </form>
    <p class="chat-muted">{{ $t('room.chatHint') }}</p>
  </div>
</template>

<script setup>
import { MESSAGE_MAX_LENGTH } from '~/constants/room'

const props = defineProps({
  messages: { type: Array, required: true },
  meId: { type: String, required: true },
  isOwner: { type: Boolean, required: true },
  saving: { type: Boolean, required: true },
  /** Envia o texto e devolve se deu certo. */
  send: { type: Function, required: true },
})
defineEmits(['remove', 'block'])

const { locale } = useI18n()
const body = ref('')
const log = ref()

async function submit() {
  if (await props.send(body.value)) body.value = ''
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString(locale.value, { hour: '2-digit', minute: '2-digit' })
}

watch(
  () => props.messages.at(-1)?.id,
  () => log.value?.scrollTo({ top: log.value.scrollHeight }),
  { flush: 'post' }
)
onMounted(() => log.value.scrollTo({ top: log.value.scrollHeight }))
</script>

<style scoped>
.chat {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.chat-title {
  font-size: 1rem;
  font-weight: 600;
}

.chat-log {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  height: 280px;
  overflow-y: auto;
  list-style: none;
}

.chat-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--space-2);
  font-size: 0.75rem;
  color: var(--text-faint);
}

.chat-meta strong { color: var(--text); }

.chat-body {
  font-size: 0.875rem;
  overflow-wrap: anywhere;
  color: var(--text-muted);
}

.chat-muted {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.chat-link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--text-faint);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

.chat-link:hover { color: var(--text); }

.chat-form {
  display: flex;
  gap: var(--space-2);
}

.chat-form input {
  flex: 1;
  min-width: 0;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-size: 0.875rem;
}

.chat-form button {
  padding: var(--space-2) var(--space-4);
  border: 0;
  border-radius: var(--radius-full);
  background: var(--accent);
  color: var(--bg);
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
}

.chat-form button:disabled { opacity: 0.5; cursor: default; }
</style>
