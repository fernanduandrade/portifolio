<template>
  <svg class="pixel-art" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">
    <rect v-for="pixel in pixels" :key="pixel.key" :x="pixel.x" :y="pixel.y" :width="pixel.width" height="1" :fill="pixel.color" />
  </svg>
</template>

<script setup>
const props = defineProps({
  /** Camadas `{ row, pixels }` de baixo para cima. Cada linha tem 12 caracteres, e "." é transparente. */
  layers: { type: Array, required: true },
  /** Cor de cada letra usada nas camadas. */
  colors: { type: Object, required: true },
})

const pixels = computed(() =>
  props.layers.flatMap((layer, index) =>
    layer.pixels.flatMap((line, offset) =>
      [...line.matchAll(/([a-z])\1*/g)].map((run) => ({
        key: `${index}-${offset}-${run.index}`,
        x: run.index,
        y: layer.row + offset,
        width: run[0].length,
        color: props.colors[run[1]],
      }))
    )
  )
)
</script>

<style scoped>
.pixel-art {
  display: block;
  width: 100%;
  height: auto;
}
</style>
