<template>
  <div ref="cursor" class="custom-cursor hidden lg:block" :class="{ hover: isHovering }"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const cursor = ref(null)
const isHovering = ref(false)

function moveCursor(e) {
  if (cursor.value) {
    cursor.value.style.left = e.clientX + 'px'
    cursor.value.style.top = e.clientY + 'px'
  }
}

function onMouseOver(e) {
  if (e.target.closest('a, button, [role="button"], input, textarea, select')) {
    isHovering.value = true
  } else {
    isHovering.value = false
  }
}

onMounted(() => {
  window.addEventListener('mousemove', moveCursor, { passive: true })
  window.addEventListener('mouseover', onMouseOver, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('mousemove', moveCursor)
  window.removeEventListener('mouseover', onMouseOver)
})
</script>
