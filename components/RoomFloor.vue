<template>
  <div
    ref="floor"
    class="floor"
    :class="{ walkable: me }"
    :style="{ height: `${floorHeight(tables)}px` }"
    :role="me ? 'group' : undefined"
    :tabindex="me ? 0 : undefined"
    :aria-label="me ? $t('room.floor') : undefined"
    @click="walkTo"
    @keydown="walkWithArrows"
  >
    <div class="floor-lights" aria-hidden="true"></div>
    <div class="floor-stage" aria-hidden="true"></div>
    <div
      v-for="{ index, x, y } in placedTables"
      :key="`rug-${index}`"
      class="floor-rug"
      :style="{ left: `${x}%`, top: `${y - 34}px` }"
      aria-hidden="true"
    ></div>
    <div
      v-for="(item, index) in scenery(tables)"
      :key="`scenery-${index}`"
      class="floor-scenery"
      :style="{
        left: `${item.x}%`,
        top: `${item.y}px`,
        width: `min(${item.width}px, ${item.width * 0.25}cqw)`,
        zIndex: item.y,
      }"
      aria-hidden="true"
    >
      <RoomSprite :kind="item.kind" />
    </div>

    <div
      v-for="{ index, x, y } in placedTables"
      :key="`table-${index}`"
      class="floor-table"
      :style="{
        top: `${y}px`,
        left: `${x}%`,
        width: `${TABLE.width}%`,
        height: `${TABLE.height}px`,
        zIndex: y + TABLE.height,
      }"
      aria-hidden="true"
    >
      {{ TREATS[index % TREATS.length] }}
    </div>

    <template v-for="seat in emptySeats" :key="seat.index">
      <button
        v-if="seat.mine"
        type="button"
        class="floor-seat"
        :style="seat.style"
        :title="$t('room.backToSeat')"
        :aria-label="$t('room.backToSeat')"
        @click.stop="$emit('move', null)"
      >
        🪑
      </button>
      <div v-else class="floor-seat" :style="seat.style" aria-hidden="true"></div>
    </template>

    <ul class="floor-people">
      <RoomPerson
        v-for="{ person, position, labelAbove } in placed"
        :key="person.id"
        :person="person"
        :position="position"
        :label-above="labelAbove"
        :is-me="person.id === meId"
        :speech="speech[person.id]"
      />
    </ul>
  </div>
</template>

<script setup>
import { SEATS_PER_TABLE } from '~/constants/room'

const TREATS = ['☕💻', '🍕🥤', '🎲🃏', '🍰☕']
const STEPS = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }

const props = defineProps({
  people: { type: Array, required: true },
  /** Mensagem recente de cada pessoa, pelo id dela. */
  speech: { type: Object, required: true },
  /** Quem pode andar. Sem ele, a sala é só para olhar. */
  meId: { type: String, default: undefined },
})
const emit = defineEmits(['move'])

const floor = ref()
const tables = computed(() => tablesFor(props.people.length))

const placedTables = computed(() =>
  Array.from({ length: tables.value }, (_, index) => ({ index, ...tablePosition(index) }))
)

const placed = computed(() =>
  props.people.map((person, index) => {
    if (person.position) return { person, position: insideFloor(person.position, tables.value), labelAbove: false }
    const { x, y, behindTable } = seatPosition(index)
    return { person, position: { x, y }, labelAbove: behindTable }
  })
)

const me = computed(() => placed.value.find(({ person }) => person.id === props.meId))

const emptySeats = computed(() =>
  Array.from({ length: tables.value * SEATS_PER_TABLE }, (_, index) => index)
    .filter((index) => !props.people[index] || props.people[index].position)
    .map((index) => {
      const { x, y } = seatPosition(index)
      return {
        index,
        mine: !!props.meId && props.people[index]?.id === props.meId,
        style: { left: `${x}%`, top: `${y - 48}px` },
      }
    })
)

function move(position) {
  const target = insideFloor(position, tables.value)
  if (!isOnTable(target)) emit('move', target)
}

function walkTo(event) {
  if (!me.value) return
  const box = floor.value.getBoundingClientRect()
  move({
    x: Math.round(((event.clientX - box.left) / box.width) * 100),
    y: Math.round(event.clientY - box.top),
  })
}

function walkWithArrows(event) {
  const step = STEPS[event.key]
  if (!step || !me.value) return
  event.preventDefault()

  // As setas passam para o outro lado da mesa, para ninguém ficar preso nela.
  let { x, y } = me.value.position
  do {
    x += step[0]
    y += step[1]
  } while (isOnTable({ x, y }))
  move({ x, y })
}
</script>

<style scoped>
.floor {
  position: relative;
  container-type: inline-size;
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-lg);
  background: repeating-linear-gradient(var(--plank) 0 22px, var(--plank-gap) 22px 24px);
  --plank: #ecdcc4;
  --plank-gap: #dfcaa9;
  --rug: #d9c8f0;
  --rug-border: #b79fe0;
}

.dark .floor {
  --plank: #2a231d;
  --plank-gap: #211b16;
  --rug: #3a2f52;
  --rug-border: #56457a;
}

.floor-lights {
  position: absolute;
  inset: 0 0 auto;
  height: 22px;
  background:
    linear-gradient(#6b7280, #6b7280) 0 5px / 100% 1px no-repeat,
    radial-gradient(circle at 14px 11px, #f2b705 4px, transparent 4.5px) 0 0 / 112px 22px,
    radial-gradient(circle at 42px 11px, #ef5d77 4px, transparent 4.5px) 0 0 / 112px 22px,
    radial-gradient(circle at 70px 11px, #3b82f6 4px, transparent 4.5px) 0 0 / 112px 22px,
    radial-gradient(circle at 98px 11px, #4ade80 4px, transparent 4.5px) 0 0 / 112px 22px;
}

.floor-stage {
  position: absolute;
  top: 78px;
  right: 29%;
  left: 29%;
  height: 56px;
  border-bottom: 8px solid #6d4526;
  border-radius: var(--radius-sm);
  background: #a87446;
}

.floor-rug {
  position: absolute;
  width: 40%;
  height: 114px;
  border: 4px double var(--rug-border);
  border-radius: 50%;
  background: var(--rug);
  transform: translateX(-50%);
}

.floor-scenery {
  position: absolute;
  transform: translate(-50%, -100%);
}

.dark .floor-stage,
.dark .floor-scenery,
.dark .floor-table { filter: brightness(0.75); }

.walkable { cursor: pointer; }

.floor:focus-visible {
  outline: 2px solid var(--accent-green);
  outline-offset: 2px;
}

.floor-people { list-style: none; }

.floor-table {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #8a5a35;
  border-bottom-width: 6px;
  border-radius: 50%;
  background: #c08a5b;
  font-size: 1rem;
  white-space: nowrap;
  transform: translateX(-50%);
}

.floor-seat {
  position: absolute;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 5px solid #8a5a35;
  border-radius: 50%;
  background: #c9986a;
  font-size: 1.125rem;
  line-height: 1;
  transform: translateX(-50%);
}

button.floor-seat { cursor: pointer; }
button.floor-seat:hover { border-color: var(--accent-orange); }
</style>
