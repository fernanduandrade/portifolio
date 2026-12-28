<template>
  <svg class="sprite" :viewBox="`0 0 ${sprite.size.join(' ')}`" shape-rendering="crispEdges" aria-hidden="true">
    <rect v-for="([x, y, width, height, fill], index) in sprite.rects" :key="index" :x="x" :y="y" :width="width" :height="height" :fill="fill" />
  </svg>
</template>

<script setup>
const props = defineProps({ kind: { type: String, required: true } })

const RED = '#d1495b'
const YELLOW = '#f2b705'
const BLUE = '#3b82f6'
const PURPLE = '#7c3aed'
const METAL = '#6b7280'
const DARK = '#2b2730'
const CREAM = '#fdfcf7'
const WOOD = '#8a5a35'
const WOOD_LIGHT = '#b07d4f'
const LEAF = '#4f9d45'
const LEAF_LIGHT = '#6dbb5c'

// Cada retângulo é [x, y, largura, altura, cor], de trás para a frente.
const SPRITES = {
  screen: {
    size: [32, 22],
    rects: [
      [8, 19, 1, 3, METAL], [23, 19, 1, 3, METAL],
      [0, 0, 32, 19, DARK], [1, 1, 30, 17, PURPLE],
      [12, 4, 3, 1, CREAM], [17, 4, 3, 1, CREAM], [11, 5, 10, 3, CREAM], [12, 8, 8, 1, CREAM],
      [13, 9, 6, 1, CREAM], [14, 10, 4, 1, CREAM], [15, 11, 2, 1, CREAM],
      [8, 14, 16, 1, '#c4b5fd'], [11, 16, 10, 1, '#c4b5fd'],
    ],
  },
  bar: {
    size: [30, 24],
    rects: [
      [1, 0, 28, 1, WOOD],
      [4, 1, 1, 1, RED], [3, 2, 3, 5, RED], [8, 1, 1, 1, LEAF], [7, 2, 3, 5, LEAF], [12, 3, 3, 4, BLUE], [17, 1, 1, 1, YELLOW],
      [16, 2, 3, 5, YELLOW], [21, 3, 3, 4, PURPLE], [25, 2, 3, 5, RED],
      [1, 7, 28, 1, WOOD],
      [2, 9, 8, 6, METAL], [3, 10, 2, 1, YELLOW], [4, 13, 4, 2, DARK],
      [13, 12, 3, 3, CREAM], [16, 13, 1, 1, CREAM], [19, 11, 2, 4, DARK], [19, 12, 2, 1, '#7ddf3c'], [23, 11, 2, 4, DARK], [23, 12, 2, 1, '#7ddf3c'],
      [0, 15, 30, 2, WOOD_LIGHT], [1, 17, 28, 7, WOOD], [8, 17, 1, 7, WOOD_LIGHT], [15, 17, 1, 7, WOOD_LIGHT], [22, 17, 1, 7, WOOD_LIGHT],
    ],
  },
  turntables: {
    size: [28, 18],
    rects: [
      [9, 1, 10, 6, METAL], [10, 2, 8, 4, '#93c5fd'], [13, 3, 2, 2, CREAM],
      [1, 5, 7, 2, DARK], [3, 4, 3, 1, RED], [20, 5, 7, 2, DARK], [22, 4, 3, 1, BLUE],
      [0, 7, 28, 2, METAL], [1, 9, 26, 9, DARK],
      ...[RED, YELLOW, LEAF, BLUE, PURPLE].map((color, index) => [4 + index * 4, 14 - (index % 3) * 1.5, 3, 3, color]),
    ],
  },
  speaker: {
    size: [8, 15],
    rects: [
      [0, 0, 8, 15, DARK], [2, 2, 4, 3, METAL], [3, 3, 2, 1, CREAM], [1, 7, 6, 6, METAL], [2, 8, 4, 4, DARK], [3, 9, 2, 2, METAL],
    ],
  },
  microphone: {
    size: [5, 14],
    rects: [[1, 0, 3, 3, METAL], [1, 1, 3, 1, CREAM], [2, 3, 1, 10, DARK], [0, 13, 5, 1, DARK]],
  },
  plant: {
    size: [11, 16],
    rects: [
      [5, 2, 1, 9, LEAF], [2, 1, 2, 5, LEAF], [3, 5, 2, 3, LEAF], [7, 0, 2, 5, LEAF], [6, 4, 2, 3, LEAF],
      [0, 5, 2, 3, LEAF], [1, 7, 4, 2, LEAF], [9, 5, 2, 3, LEAF], [6, 7, 4, 2, LEAF],
      [2, 1, 1, 3, LEAF_LIGHT], [7, 0, 1, 3, LEAF_LIGHT], [0, 5, 1, 2, LEAF_LIGHT],
      [2, 11, 7, 1, '#e08a5b'], [3, 12, 5, 4, '#c96f43'],
    ],
  },
  balloons: {
    size: [13, 24],
    rects: [
      [3, 7, 1, 8, METAL], [4, 15, 2, 1, METAL], [6, 7, 1, 15, METAL], [10, 8, 1, 6, METAL], [7, 14, 3, 1, METAL],
      [1, 1, 4, 6, RED], [0, 2, 6, 4, RED], [1, 2, 1, 2, '#f5a3ae'],
      [8, 2, 4, 6, BLUE], [7, 3, 6, 4, BLUE], [9, 3, 1, 2, '#93c5fd'],
      [5, 0, 4, 7, YELLOW], [4, 1, 5, 5, YELLOW], [5, 1, 1, 2, '#fbe08a'],
      [5, 22, 3, 2, PURPLE],
    ],
  },
}

const sprite = computed(() => SPRITES[props.kind])
</script>

<style scoped>
.sprite {
  display: block;
  width: 100%;
  height: auto;
}
</style>
