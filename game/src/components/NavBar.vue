<template>
  <nav class="navbar">
    <div v-if="isMac" class="mac-window-controls">
      <button class="mac-close-btn" @click="handleClose" aria-label="Close"></button>
    </div>
    <div class="nav-left" :style="isMac ? { marginLeft: '48px' } : {}">
      <span class="logo">💕 心动邂逅</span>
    </div>
    <div class="nav-center">
      <router-link to="/" class="nav-link" :class="{ active: route.path === '/' }">
        <span class="nav-icon">🏠</span> 主页
      </router-link>
      <router-link to="/gacha" class="nav-link" :class="{ active: route.path === '/gacha' }">
        <span class="nav-icon">✨</span> 抽卡
      </router-link>
      <router-link to="/collection" class="nav-link" :class="{ active: route.path === '/collection' }">
        <span class="nav-icon">📖</span> 图鉴
      </router-link>
    </div>
    <div class="nav-right">
      <div class="currency gems">
        <span class="currency-icon">💎</span>
        <span class="currency-value">{{ store.gems.toLocaleString() }}</span>
      </div>
      <div class="currency tickets">
        <span class="currency-icon">🎫</span>
        <span class="currency-value">{{ store.tickets }}</span>
      </div>
    </div>
  </nav>

  <!-- Global notification toast -->
  <Transition name="toast">
    <div v-if="store.notification" class="toast" :class="store.notification.type">
      {{ store.notification.msg }}
    </div>
  </Transition>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { useGameStore } from '../store/gameStore.js'

const route = useRoute()
const store = useGameStore()

// Detect macOS (provided by preload)
const isMac = typeof window !== 'undefined' && window.electronAPI && window.electronAPI.platform === 'darwin'

function handleClose() {
  if (window?.electronAPI?.closeWindow) window.electronAPI.closeWindow()
}
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--nav-height);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: rgba(13, 1, 32, 0.85);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(155, 89, 182, 0.25);
  box-shadow: 0 2px 20px rgba(0,0,0,0.4);
  -webkit-app-region: drag;
}

.logo {
  font-size: 18px;
  font-weight: 700;
  background: linear-gradient(135deg, #ff69b4, #c778ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 1px;
}

.nav-center {
  display: flex;
  gap: 4px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 50px;
  text-decoration: none;
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
}

.nav-link:hover {
  color: var(--text-primary);
  background: rgba(255,255,255,0.08);
}

.nav-link.active {
  color: white;
  background: linear-gradient(135deg, rgba(233,30,140,0.3), rgba(155,89,182,0.3));
  border: 1px solid rgba(233,30,140,0.4);
}

.nav-icon {
  font-size: 15px;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* Make interactive elements clickable even though the navbar is draggable */
.logo,
.nav-link,
.nav-right,
.mac-window-controls,
.mac-close-btn {
  -webkit-app-region: no-drag;
}

.mac-window-controls {
  position: absolute;
  left: 20px;
  top: calc(var(--nav-height) / 2 - 8px);
  display: flex;
  gap: 8px;
  z-index: 110;
}

.mac-close-btn {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #ff5f57;
  border: 1px solid rgba(0,0,0,0.12);
  padding: 0;
  cursor: pointer;
  box-shadow: 0 1px 0 rgba(0,0,0,0.25) inset;
}

.mac-close-btn:hover {
  filter: brightness(0.95);
}

.currency {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  border-radius: 50px;
  background: rgba(255,255,255,0.07);
  border: 1px solid rgba(255,255,255,0.1);
  font-size: 13px;
}

.currency-icon { font-size: 15px; }
.currency-value { font-weight: 600; color: var(--text-primary); }

/* Toast */
.toast {
  position: fixed;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 999;
  padding: 10px 24px;
  border-radius: 50px;
  font-size: 14px;
  font-weight: 500;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
  white-space: nowrap;
}
.toast.success {
  background: rgba(46, 213, 115, 0.2);
  border: 1px solid rgba(46, 213, 115, 0.4);
  color: #2ed573;
}
.toast.error {
  background: rgba(255, 71, 87, 0.2);
  border: 1px solid rgba(255, 71, 87, 0.4);
  color: #ff4757;
}
.toast.info {
  background: rgba(155, 89, 182, 0.2);
  border: 1px solid rgba(155, 89, 182, 0.4);
  color: #c778ff;
}

.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(-50%) translateY(-10px); }
</style>
