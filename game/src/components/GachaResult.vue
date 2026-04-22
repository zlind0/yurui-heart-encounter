<template>
  <Teleport to="body">
    <div class="result-overlay" @click.self="$emit('close')">
      <div class="result-panel glass-card">
        <div class="result-header">
          <span class="result-title">✨ 召唤结果</span>
          <button class="close-btn" @click="$emit('close')">×</button>
        </div>

        <!-- Cards grid -->
        <div class="cards-grid" :class="{ single: results.length === 1 }">
          <div v-for="(char, i) in results" :key="i"
               class="result-card"
               :class="char.rarity.toLowerCase()"
               :style="{ animationDelay: `${i * 80}ms` }">
            <div class="card-rarity-badge" :class="char.rarity.toLowerCase()">{{ char.rarity }}</div>
            <div class="card-avatar-wrap">
              <img :src="iconUrl(char.iconFile)" :alt="char.name" class="card-avatar" />
            </div>
            <div class="card-name">
              <div class="card-title-sm">{{ char.title }}</div>
              <div class="card-name-main">{{ char.name }}</div>
            </div>
            <div v-if="isDuplicate(char)" class="dup-badge">
              +{{ char.rarity === 'SSR' ? 500 : 50 }}💎
            </div>
          </div>
        </div>

        <!-- Summary -->
        <div class="result-summary">
          <div class="summary-counts">
            <span v-if="ssrCount > 0" class="count-ssr">{{ ssrCount }} SSR</span>
            <span class="count-sr">{{ srCount }} SR</span>
          </div>
          <button class="btn btn-primary" @click="$emit('close')">确认</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue'
import { iconUrl } from '../data/characters.js'
import { useGameStore } from '../store/gameStore.js'

const props = defineProps({
  results: { type: Array, required: true },
})
defineEmits(['close'])

const store = useGameStore()

const ssrCount = computed(() => props.results.filter((c) => c.rarity === 'SSR').length)
const srCount = computed(() => props.results.filter((c) => c.rarity === 'SR').length)

// Track which chars were duplicates (count > 1 before this pull would have been 0)
function isDuplicate(char) {
  const owned = store.owned[char.id]
  return owned && owned.count > 1
}
</script>

<style scoped>
.result-overlay {
  position: fixed;
  inset: 0;
  z-index: 500;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(4px);
}

.result-panel {
  width: min(900px, 95vw);
  max-height: 90vh;
  overflow-y: auto;
  padding: 24px;
  border: 1px solid rgba(155, 89, 182, 0.4);
  box-shadow: 0 0 60px rgba(155, 89, 182, 0.3);
}

.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.result-title {
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(135deg, #ff69b4, #ffd700);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 24px;
  cursor: pointer;
  padding: 0 4px;
  line-height: 1;
  transition: color 0.2s;
}
.close-btn:hover { color: white; }

.cards-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
  margin-bottom: 20px;
}

.cards-grid.single {
  justify-content: center;
}

.result-card {
  position: relative;
  width: 120px;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 2px solid transparent;
  animation: slideInUp 0.4s ease both;
  background: rgba(255,255,255,0.05);
}

.result-card.ssr {
  border-color: rgba(255, 215, 0, 0.7);
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.3), inset 0 0 20px rgba(255, 215, 0, 0.05);
}

.result-card.sr {
  border-color: rgba(155, 89, 182, 0.7);
  box-shadow: 0 0 12px rgba(155, 89, 182, 0.25);
}

.card-rarity-badge {
  position: absolute;
  top: 5px;
  left: 5px;
  z-index: 2;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 50px;
}
.card-rarity-badge.ssr { background: linear-gradient(135deg, #f5a623, #ffd700); color: #1a0533; }
.card-rarity-badge.sr  { background: linear-gradient(135deg, #9b59b6, #c778ff); color: white; }

.card-avatar-wrap {
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
}
.card-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

.card-name {
  padding: 6px 8px 8px;
  text-align: center;
}
.card-title-sm { font-size: 9px; color: var(--text-muted); }
.card-name-main { font-size: 13px; font-weight: 600; }

.dup-badge {
  position: absolute;
  bottom: 34px;
  right: 5px;
  background: rgba(255, 215, 0, 0.9);
  color: #1a0533;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 5px;
  border-radius: 4px;
}

.result-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 16px;
  border-top: 1px solid var(--border-subtle);
}
.summary-counts { display: flex; gap: 12px; }
.count-ssr {
  font-weight: 700;
  color: var(--accent-gold);
  font-size: 15px;
  text-shadow: 0 0 8px rgba(255,215,0,0.4);
}
.count-sr { font-weight: 600; color: #c778ff; font-size: 15px; }
</style>
