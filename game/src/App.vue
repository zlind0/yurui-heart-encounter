<template>
  <div class="app-container">
    <NavBar v-if="showNav" />
    <main class="main-content" :class="{ 'with-nav': showNav }">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import NavBar from './components/NavBar.vue'

const route = useRoute()
const showNav = computed(() => !route.path.startsWith('/interact'))
</script>
