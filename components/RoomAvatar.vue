<template>
  <PixelArt :layers="layers" :colors="colors" />
</template>

<script setup>
// O bichinho sai do id: a mesma pessoa tem sempre o mesmo visual, sem guardar nada nem supor a aparência dela.
const props = defineProps({ id: { type: String, required: true } })

const FUR = ['#f4a261', '#e9c46a', '#8ecae6', '#b8a1e3', '#f28fad', '#ff9b85', '#c9ada7', '#a3b1c6']
const SHIRT = ['#7c3aed', '#15803d', '#1d4ed8', '#c2410c', '#be185d', '#0f766e']

const EARS = [
  ['.b........b.', '.bb......bb.', '.bbb....bbb.'],
  ['............', 'bbb......bbb', 'bbbbbbbbbbbb'],
  ['..bb....bb..', '..bc....cb..', '..bb....bb..'],
  ['.....ss.....', '.....dd.....', '..bbbbbbbb..'],
]

const BODY = [
  '..bbbbbbbb..',
  '.bbbbbbbbbb.',
  '.bbdbbbbdbb.',
  '.bcbbddbbcb.',
  '.bbbbbbbbbb.',
  '..bbbbbbbb..',
  '...ssssss...',
  '..ssssssss..',
  '..ssssssss..',
]

// Pintados por cima do corpo, a partir da linha indicada.
const ACCESSORIES = [
  null,
  { row: 4, pixels: ['..www..www..', '..wdwwwwdw..', '..www..www..'] },
  { row: 2, pixels: ['..dddddddd..', '.d........d.', 'dd........dd', 'dd........dd', 'dd........dd'] },
  { row: 9, pixels: ['..yyyyyyyy..', '.......yy...'] },
]

const pick = (list, position) => list[Number.parseInt(props.id.slice(position, position + 2), 16) % list.length]

const colors = computed(() => ({
  b: pick(FUR, 0),
  s: pick(SHIRT, 2),
  c: '#ef7f8f',
  d: '#2b2730',
  w: '#fdfcf7',
  y: '#f2b705',
}))

const layers = computed(() => {
  const accessory = pick(ACCESSORIES, 6)
  return [{ row: 0, pixels: [...pick(EARS, 4), ...BODY] }, ...(accessory ? [accessory] : [])]
})
</script>
