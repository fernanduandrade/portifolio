<template>
  <li class="person" :class="{ offline: !person.online, 'label-above': labelAbove, flip: position.x > 50 }" :style="style">
    <p v-if="speech" class="person-speech" aria-hidden="true"><span>{{ speech }}</span></p>
    <p v-else-if="person.thought" :key="person.thought" class="person-cloud"><span>{{ person.thought }}</span></p>
    <span v-else-if="person.online" :key="person.drink" class="person-thought" aria-hidden="true">
      <RoomDrink :drink="person.drink" />
    </span>

    <div class="person-label">
      <p class="person-name" :title="person.name">{{ person.name }}</p>
      <p class="person-status">
        <span v-if="person.online" class="person-dot"></span>
        {{ $t(person.online ? 'room.online' : 'room.offline') }}
        <template v-if="isMe"> · {{ $t('room.you') }}</template>
        <template v-else-if="person.isOwner"> · {{ $t('room.host') }}</template>
      </p>
    </div>
    <div class="person-avatar"><RoomAvatar :id="person.id" /></div>
  </li>
</template>

<script setup>
const PIXELS_PER_SECOND = 240
const THOUGHT_CYCLE = 12

const props = defineProps({
  person: { type: Object, required: true },
  position: { type: Object, required: true },
  /** Põe o nome acima da cabeça, para quem está atrás da mesa. */
  labelAbove: { type: Boolean, required: true },
  isMe: { type: Boolean, required: true },
  speech: { type: String, default: undefined },
})

const walkTime = ref(0)

watch(
  () => props.position,
  (to, from) => {
    // 1% da largura equivale a uns 5 pixels no computador.
    const distance = Math.hypot((to.x - from.x) * 5, to.y - from.y)
    if (distance) walkTime.value = Math.min(1.8, Math.max(0.15, distance / PIXELS_PER_SECOND))
  }
)

// Perto das paredes, nome e balões se deslocam para dentro da sala.
const align = computed(() => {
  const { x } = props.position
  if (x < 16) return 50 - (16 - x) * 4.5
  if (x > 84) return 50 + (x - 84) * 4.5
  return 50
})

const style = computed(() => ({
  left: `${props.position.x}%`,
  top: `${props.position.y}px`,
  zIndex: props.position.y,
  '--align': `-${align.value}%`,
  '--walk': `${walkTime.value}s`,
  // Cada pessoa pensa em um momento diferente. Quem está usando a sala vê o próprio balão logo.
  '--think': `-${props.isMe ? 1.5 : Number.parseInt(props.person.id.slice(9, 11), 16) % THOUGHT_CYCLE}s`,
}))
</script>

<style scoped>
/* O ponto de origem são os pés do avatar, e tudo se posiciona a partir dele. */
.person {
  position: absolute;
  width: 0;
  height: 0;
  transition: left var(--walk) linear, top var(--walk) linear;
}

.person-avatar {
  position: absolute;
  bottom: 0;
  left: -28px;
  width: 56px;
}

.person:not(.offline) .person-avatar { animation: breathe 2.4s ease-in-out infinite; }

.offline .person-avatar {
  filter: grayscale(0.8);
  opacity: 0.8;
}

.person-label {
  position: absolute;
  top: 2px;
  width: max-content;
  max-width: clamp(88px, 27cqw, 130px);
  padding: 0 4px;
  border-radius: var(--radius-sm);
  background: color-mix(in srgb, var(--surface) 88%, transparent);
  text-align: center;
  transform: translateX(var(--align));
}

.label-above .person-label {
  top: auto;
  bottom: 58px;
}

.person-name {
  overflow: hidden;
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text);
}

.offline .person-name { color: var(--text-muted); }

.person-status {
  font-size: 0.6875rem;
  line-height: 1.5;
  white-space: nowrap;
  color: var(--text-muted);
}

.person-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 2px;
  border-radius: 50%;
  background: var(--accent-green);
}

.person-speech,
.person-cloud {
  position: absolute;
  bottom: 62px;
  z-index: 2;
  width: max-content;
  max-width: min(136px, 32cqw);
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  background: var(--surface);
  box-shadow: var(--shadow-md);
  font-size: 0.75rem;
  line-height: 1.35;
  text-align: center;
  overflow-wrap: anywhere;
  color: var(--text);
  transform: translateX(var(--align));
}

.label-above .person-speech { bottom: 98px; }

.person-cloud {
  bottom: 72px;
  border-radius: 14px;
  animation: think 12s var(--think) ease-in-out infinite;
}

.label-above .person-cloud { bottom: 106px; }

.person-cloud::after {
  position: absolute;
  top: calc(100% + 1px);
  left: calc(var(--align) * -1);
  width: 6px;
  height: 6px;
  border: 1px solid var(--border-strong);
  border-radius: 50%;
  background: var(--surface);
  content: '';
}

.person-speech span,
.person-cloud span {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

/* Claro nos dois temas, para a lata escura aparecer. */
.person-thought {
  position: absolute;
  bottom: 34px;
  left: 30px;
  z-index: 1;
  width: 36px;
  padding: 6px;
  border: 1px solid #cfcec8;
  border-radius: 50%;
  background: #fdfcf7;
  box-shadow: var(--shadow-md);
  animation: think 12s var(--think) ease-in-out infinite;
}

.person-thought::before,
.person-thought::after {
  position: absolute;
  border: 1px solid #cfcec8;
  border-radius: 50%;
  background: #fdfcf7;
  content: '';
}

.person-thought::before {
  bottom: -3px;
  left: -1px;
  width: 8px;
  height: 8px;
}

.person-thought::after {
  bottom: -8px;
  left: -5px;
  width: 5px;
  height: 5px;
}

.flip .person-thought {
  right: 30px;
  left: auto;
}

.flip .person-thought::before { right: -1px; left: auto; }
.flip .person-thought::after { right: -5px; left: auto; }

@keyframes breathe {
  50% { transform: translateY(-2px); }
}

@keyframes think {
  0%, 4%, 76%, 100% { opacity: 0; }
  10%, 70% { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .person { transition: none; }
  .person:not(.offline) .person-avatar,
  .person-cloud,
  .person-thought { animation: none; }
}
</style>
