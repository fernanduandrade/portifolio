<template>
  <div class="container room-page">
    <div class="page-header">
      <h1 class="page-title">{{ $t('room.title') }}</h1>
      <p class="page-subtitle">{{ $t('room.subtitle') }}</p>
      <a href="https://discord.com/invite/he4rt" target="_blank" rel="noopener" class="hero-link room-discord">
        <IconDiscord /> {{ $t('room.discord') }}
      </a>
    </div>

    <div id="community" class="room-layout">
      <div class="room">
        <p v-if="room" class="room-count" role="status">
          {{ $t('room.count', { total: room.people.length, online: onlineCount }) }}
        </p>
        <RoomFloor
          v-if="room"
          :people="room.people"
          :speech="speech"
          :me-id="room.me?.seated ? room.me.id : undefined"
          @move="moveTo"
        />
        <p v-else-if="!loadError" class="room-muted">{{ $t('room.loading') }}</p>
        <p v-if="room?.me?.seated" class="room-muted room-hint">{{ $t('room.walkHint') }}</p>
      </div>

      <aside class="room-side">
        <p v-if="loginNotice" class="room-muted" role="status">{{ loginNotice }}</p>

        <template v-if="member && me">
          <RoomChat
            :messages="room.messages"
            :me-id="room.me.id"
            :is-owner="member.isOwner"
            :saving="saving"
            :send="send"
            @remove="(message) => removeMessage(message.id)"
            @block="(message) => confirmBlock(message.personId, message.name)"
          />
          <fieldset class="room-drinks" :disabled="saving">
            <legend class="room-muted">{{ $t('room.thinkingOf') }}</legend>
            <label v-for="drink in DRINKS" :key="drink" class="room-drink">
              <input type="radio" name="drink" :value="drink" :checked="!me.thought && drink === me.drink" @change="setDrink(drink)" />
              <span class="room-drink-icon"><RoomDrink :drink="drink" /></span>
              {{ $t(`room.drink.${drink}`) }}
            </label>
            <form class="room-thought" @submit.prevent="setThought(thoughtDraft)">
              <input
                v-model="thoughtDraft"
                type="text"
                autocomplete="off"
                :maxlength="THOUGHT_MAX_LENGTH"
                :placeholder="$t('room.thoughtPlaceholder')"
                :aria-label="$t('room.thoughtPlaceholder')"
              />
              <button type="submit" :disabled="thoughtDraft.trim() === (me.thought ?? '')">{{ $t('room.think') }}</button>
            </form>
            <p class="room-muted">{{ $t('room.thoughtHint') }}</p>
          </fieldset>
          <div v-if="member.isOwner && otherThoughts.length">
            <p class="room-muted">{{ $t('room.thoughts') }}</p>
            <ul class="room-thoughts">
              <li v-for="person in otherThoughts" :key="person.id">
                <strong>{{ person.name }}</strong>: {{ person.thought }}
                <button type="button" class="room-link" :disabled="saving" @click="removeThought(person.id)">{{ $t('community.delete') }}</button>
                <button type="button" class="room-link" :disabled="saving" @click="confirmBlock(person.id, person.name)">{{ $t('moderation.block') }}</button>
              </li>
            </ul>
          </div>
          <div class="room-actions">
            <button type="button" class="room-link" :disabled="saving" @click="confirmLeave">{{ $t('room.leave') }}</button>
            <button type="button" class="room-link" @click="signOut">{{ $t('room.signOut') }}</button>
          </div>
        </template>

        <template v-else-if="member && room?.me">
          <p class="room-muted">{{ $t('room.left') }}</p>
          <button type="button" class="room-button" :disabled="saving" @click="sitAgain">{{ $t('room.sitAgain') }}</button>
        </template>

        <template v-else-if="!member && status === 'success'">
          <p>{{ $t('room.invite') }}</p>
          <a :href="loginUrl" rel="nofollow" class="room-button">{{ $t('moderation.signIn') }}</a>
          <p class="room-muted">{{ $t('room.signInHint') }}</p>
        </template>

        <p v-if="errorMessage" class="room-muted" role="alert">{{ errorMessage }}</p>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { DRINKS, THOUGHT_MAX_LENGTH } from '~/constants/room'

const { t } = useI18n()
const { member, status, loginUrl, signOut } = useMember()
const { room, loadError, saveError, saving, send, removeMessage, moveTo, setDrink, setThought, removeThought, leave, sitAgain, block } = useRoom()
const loginNotice = useLoginNotice()

useSeoMeta({
  title: () => `${t('room.title')} — Fernando Andrade`,
  description: () => t('room.subtitle'),
})

const onlineCount = computed(() => room.value.people.filter((person) => person.online).length)

const me = computed(() => room.value?.me?.seated && room.value.people.find((person) => person.id === room.value.me.id))
const otherThoughts = computed(() => room.value.people.filter((person) => person.thought && person !== me.value))

const thoughtDraft = ref('')
watch(() => me.value?.thought, (thought) => { thoughtDraft.value = thought ?? '' })

const speech = computed(() =>
  Object.fromEntries(room.value.messages.filter(({ fresh }) => fresh).map(({ personId, body }) => [personId, body]))
)

const SAVE_ERRORS = { 403: 'room.blocked', 429: 'room.tooMany' }

const errorMessage = computed(() => {
  if (saveError.value) return t(SAVE_ERRORS[saveError.value] ?? 'community.saveError')
  if (loadError.value) return t(loadError.value === 403 ? 'room.blocked' : 'community.unavailable')
  return ''
})

function confirmLeave() {
  if (window.confirm(t('room.confirmLeave'))) leave()
}

function confirmBlock(personId, name) {
  if (window.confirm(t('moderation.confirmBlock', { name }))) block(personId)
}
</script>

<style scoped>
.room-page { padding-bottom: var(--space-12); }

.room-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  align-items: start;
  gap: var(--space-6);
  scroll-margin-top: calc(var(--nav-height) + var(--space-6));
}

.room-count {
  margin-bottom: var(--space-3);
  font-size: 0.875rem;
  color: var(--text-muted);
}

.room-discord { margin-top: var(--space-4); }

.room-hint { margin-top: var(--space-3); }

.room-side {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.room-side:empty { display: none; }

.room-muted {
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.room-drinks {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  gap: var(--space-2);
  border: 0;
}

.room-drinks legend { margin-bottom: var(--space-2); }

.room-drink {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-full);
  font-size: 0.8125rem;
  cursor: pointer;
}

.room-drink:has(input:checked) { border-color: var(--accent-green); background: var(--bg-hover); }
.room-drink:has(input:focus-visible) { outline: 2px solid var(--accent-green); outline-offset: 2px; }

.room-drink input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.room-thought {
  display: flex;
  flex-basis: 100%;
  gap: var(--space-2);
}

.room-thought input {
  flex: 1;
  min-width: 0;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  background: var(--bg);
  color: var(--text);
  font: inherit;
  font-size: 0.8125rem;
}

.room-thought button {
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 0.8125rem;
  cursor: pointer;
}

.room-thought button:disabled { opacity: 0.5; cursor: default; }

.room-thoughts {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-top: var(--space-2);
  font-size: 0.8125rem;
  overflow-wrap: anywhere;
  list-style: none;
}

.room-thoughts .room-link { margin-left: var(--space-2); }

/* Claro nos dois temas, para a lata escura aparecer. */
.room-drink-icon {
  width: 24px;
  padding: 3px;
  border-radius: 50%;
  background: #fdfcf7;
}

.room-actions {
  display: flex;
  gap: var(--space-4);
}

.room-button {
  align-self: flex-start;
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

.room-button:disabled { opacity: 0.5; cursor: default; }

.room-link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--text-faint);
  font: inherit;
  font-size: 0.8125rem;
  text-decoration: underline;
  cursor: pointer;
}

.room-link:hover { color: var(--text); }

@media (max-width: 860px) {
  .room-layout { grid-template-columns: minmax(0, 1fr); }
}
</style>
