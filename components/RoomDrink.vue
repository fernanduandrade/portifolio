<template>
  <PixelArt :layers="[{ row: 0, pixels: ART[drink] }]" :colors="COLORS" />
</template>

<script setup>
defineProps({ drink: { type: String, required: true } })

const COLORS = { m: '#e2583e', k: '#4a2c17', v: '#a8a29e', d: '#1c1b1f', g: '#7ddf3c', a: '#aab0ba' }

const ART = {
  coffee: [
    '...v...v....',
    '....v...v...',
    '...v...v....',
    '............',
    '.mmmmmmmm...',
    '.mkkkkkkmmm.',
    '.mmmmmmmm.m.',
    '.mmmmmmmm.m.',
    '.mmmmmmmmmm.',
    '.mmmmmmmm...',
    '..mmmmmm....',
    '............',
  ],
  energy: [
    '....aaaa....',
    '...dddddd...',
    '...ddddgd...',
    '...dddgdd...',
    '...ddggdd...',
    '...dggggd...',
    '...ddggdd...',
    '...ddgddd...',
    '...dgdddd...',
    '...dddddd...',
    '...dddddd...',
    '....aaaa....',
  ],
}
</script>
