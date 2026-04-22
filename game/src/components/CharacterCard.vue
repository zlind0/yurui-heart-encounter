<template>
  <div class="char-card" :class="[`rarity-${char.rarity.toLowerCase()}`, { owned, 'not-owned': !owned }]"
       @click="$emit('click', char)">
    <div class="rarity-badge" :class="char.rarity.toLowerCase()">{{ char.rarity }}</div>
    <div class="avatar-wrap">
      <img :src="iconUrl(char.iconFile)" :alt="char.fullName" class="avatar" draggable="false" />
      <div v-if="!owned" class="lock-overlay">
        <span class="lock-icon">🔒</span>
      </div>
    </div>
    <div class="card-info">
      <div class="char-title">{{ char.title }}</div>
      <div class="char-name">{{ char.name }}</div>
      <div v-if="owned && intimacy !== undefined" class="intimacy-wrap">
        <div class="intimacy-bar-bg">
          <div class="intimacy-bar-fill" :style="{ width: (intimacy / 1000 * 100) + '%', background: intimacyColor }"></div>
        </div>
        <span class="intimacy-label" :class="intimacyInfo.cls">{{ intimacyInfo.name }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { iconUrl } from '../data/characters.js'
import { useGameStore } from '../store/gameStore.js'

const props = defineProps({
  char: { type: Object, required: true },
  owned: { type: Boolean, default: false },
  intimacy: { type: Number, default: 0 },
})
defineEmits(['click'])

const store = useGameStore()
const intimacyInfo = computed(() => store.intimacyInfo(props.intimacy))

const intimacyColor = computed(() => {
  const lv = intimacyInfo.value.level
  const colors = ['#95a5a6', '#2ecc71', '#3498db', '#9b59b6', '#ff69b4', '#ff1493']
  return colors[lv] || '#95a5a6'
})
</script>

<style scoped>
.char-card {
  position: relative;
  width: 150px;
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.25s ease;
  user-select: none;
}

.char-card:hover {
  transform: translateY(-4px) scale(1.03);
  border-color: rgba(255,255,255,0.2);
  box-shadow: 0 8px 24px rgba(0,0,0,0.4);
}

.char-card.not-owned {
  filter: grayscale(0.6) brightness(0.6);
}

.char-card.rarity-ssr {
  border-color: rgba(255, 215, 0, 0.35);
  box-shadow: 0 0 12px rgba(255, 215, 0, 0.15);
}

.char-card.rarity-ssr:hover {
  border-color: rgba(255, 215, 0, 0.6);
  box-shadow: 0 8px 24px rgba(255, 215, 0, 0.25);
}

.rarity-badge {
  position: absolute;
  top: 6px;
  left: 6px;
  z-index: 2;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 50px;
}
.rarity-badge.ssr {
  background: linear-gradient(135deg, #f5a623, #ffd700);
  color: #1a0533;
}
.rarity-badge.sr {
  background: linear-gradient(135deg, #9b59b6, #c778ff);
  color: white;
}

.avatar-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
}

.avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  display: block;
  transition: transform 0.3s ease;
}

.char-card:hover .avatar {
  transform: scale(1.06);
}

.lock-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.35);
}
.lock-icon { font-size: 28px; opacity: 0.7; }

.card-info {
  padding: 8px 10px 10px;
}
.char-title {
  font-size: 10px;
  color: var(--text-muted);
  margin-bottom: 2px;
}
.char-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 6px;
}
.intimacy-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
}
.intimacy-bar-bg {
  flex: 1;
  height: 4px;
  background: rgba(255,255,255,0.1);
  border-radius: 2px;
  overflow: hidden;
}
.intimacy-bar-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.4s ease;
}
.intimacy-label {
  font-size: 10px;
  font-weight: 500;
  white-space: nowrap;
}
</style>
