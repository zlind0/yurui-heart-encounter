<template>
  <div class="gacha-view">
    <!-- Pool banner -->
    <div class="pool-header">
      <div class="pool-title-wrap">
        <div class="pool-badge">常驻卡池</div>
        <h1 class="pool-title">💕 心动邂逅</h1>
        <p class="pool-subtitle">十连必出SR或以上英雄，累计90次必出SSR英雄</p>
      </div>
      <div class="pity-info">
        <div class="pity-item">
          <span class="pity-label">距下次SSR保底</span>
          <span class="pity-count">{{ 90 - store.pityCount }} 抽</span>
        </div>
        <div class="pity-bar-wrap">
          <div class="pity-bar-bg">
            <div class="pity-bar-fill" :style="{ width: (store.pityCount / 90 * 100) + '%' }"></div>
          </div>
          <span class="pity-num">{{ store.pityCount }}/90</span>
        </div>
      </div>
    </div>

    <!-- Characters preview -->
    <div class="chars-preview">
      <div v-for="char in store.characters" :key="char.id"
           class="preview-card" :class="char.rarity.toLowerCase()">
        <div class="preview-rarity">{{ char.rarity }}</div>
        <img :src="iconUrl(char.iconFile)" :alt="char.name" class="preview-img" />
        <div class="preview-name">{{ char.fullName }}</div>
        <div v-if="store.isOwned(char.id)" class="owned-check">✓</div>
      </div>
    </div>

    <!-- Pull buttons -->
    <div class="pull-section">
      <div class="pull-buttons">
        <!-- Single pull -->
        <div class="pull-btn-wrap">
          <button class="btn btn-secondary pull-btn" @click="doPull(1)"
                  :disabled="pulling || !store.canPull(1)">
            <span class="pull-icon">🔮</span>
            <div class="pull-btn-text">
              <span class="pull-label">召唤 1 次</span>
              <span class="pull-cost">
                <span v-if="store.tickets >= 1">🎫 ×1</span>
                <span v-else>💎 ×160</span>
              </span>
            </div>
          </button>
        </div>

        <!-- Ten pull -->
        <div class="pull-btn-wrap">
          <button class="btn btn-gold pull-btn large" @click="doPull(10)"
                  :disabled="pulling || !store.canPull(10)">
            <span class="pull-icon">✨</span>
            <div class="pull-btn-text">
              <span class="pull-label">召唤 10 次</span>
              <span class="pull-cost">
                <span v-if="store.tickets >= 10">🎫 ×10</span>
                <span v-else>💎 ×1600</span>
              </span>
            </div>
            <div class="guarantee-badge">必得SR或以上</div>
          </button>
        </div>
      </div>

      <div class="currency-display">
        <div class="currency-item">
          <span>💎</span>
          <span>{{ store.gems.toLocaleString() }}</span>
        </div>
        <div class="currency-item">
          <span>🎫</span>
          <span>{{ store.tickets }}</span>
        </div>
      </div>
    </div>

    <!-- Result modal -->
    <GachaResult v-if="showResult && results.length"
                 :results="results"
                 @close="showResult = false" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useGameStore } from '../store/gameStore.js'
import { iconUrl } from '../data/characters.js'
import GachaResult from '../components/GachaResult.vue'

const store = useGameStore()
const pulling = ref(false)
const showResult = ref(false)
const results = ref([])

async function doPull(count) {
  if (pulling.value) return
  if (!store.canPull(count)) {
    store._notify('资源不足！', 'error')
    return
  }
  pulling.value = true
  // Brief pull animation delay
  await new Promise((r) => setTimeout(r, 300))
  results.value = store.pull(count)
  showResult.value = true
  pulling.value = false
}
</script>

<style scoped>
.gacha-view {
  height: 100%;
  overflow-y: auto;
  padding: 28px 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.gacha-view::-webkit-scrollbar { width: 4px; }
.gacha-view::-webkit-scrollbar-thumb { background: var(--accent-purple); border-radius: 2px; }

/* Pool header */
.pool-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  background: linear-gradient(135deg, rgba(233,30,140,0.12), rgba(155,89,182,0.12));
  border: 1px solid rgba(233,30,140,0.2);
  border-radius: var(--radius-lg);
  padding: 24px 30px;
}

.pool-badge {
  display: inline-block;
  background: linear-gradient(135deg, var(--accent-pink), var(--accent-purple));
  color: white;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 50px;
  margin-bottom: 8px;
}

.pool-title {
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, #ff69b4, #ffd700);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 6px;
}

.pool-subtitle { font-size: 13px; color: var(--text-secondary); }

.pity-info { text-align: right; min-width: 180px; }
.pity-label { font-size: 12px; color: var(--text-muted); display: block; margin-bottom: 4px; }
.pity-count { font-size: 22px; font-weight: 700; color: var(--accent-gold); display: block; margin-bottom: 8px; }
.pity-bar-wrap { display: flex; align-items: center; gap: 8px; }
.pity-bar-bg {
  flex: 1;
  height: 6px;
  background: rgba(255,255,255,0.1);
  border-radius: 3px;
  overflow: hidden;
}
.pity-bar-fill {
  height: 100%;
  border-radius: 3px;
  background: linear-gradient(90deg, var(--accent-purple), var(--accent-gold));
  transition: width 0.5s ease;
}
.pity-num { font-size: 12px; color: var(--text-muted); white-space: nowrap; }

/* Characters preview */
.chars-preview {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
}

.preview-card {
  position: relative;
  width: 108px;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1.5px solid rgba(255,255,255,0.1);
  background: rgba(255,255,255,0.04);
  transition: all 0.2s;
  cursor: default;
}

.preview-card:hover {
  transform: translateY(-3px);
  border-color: rgba(255,255,255,0.2);
}

.preview-card.ssr { border-color: rgba(255,215,0,0.3); }
.preview-card.sr  { border-color: rgba(155,89,182,0.3); }

.preview-rarity {
  position: absolute;
  top: 4px;
  left: 4px;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 50px;
  z-index: 1;
}
.preview-card.ssr .preview-rarity { background: linear-gradient(135deg, #f5a623, #ffd700); color: #1a0533; }
.preview-card.sr  .preview-rarity { background: linear-gradient(135deg, #9b59b6, #c778ff); color: white; }

.preview-img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  object-position: top;
  display: block;
}

.preview-name {
  padding: 4px 6px 6px;
  font-size: 10px;
  color: var(--text-secondary);
  text-align: center;
  line-height: 1.3;
}

.owned-check {
  position: absolute;
  top: 4px;
  right: 4px;
  background: rgba(46,213,115,0.8);
  color: white;
  font-size: 10px;
  font-weight: 700;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Pull section */
.pull-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.pull-buttons {
  display: flex;
  gap: 14px;
  flex: 1;
}

.pull-btn-wrap { flex: 1; }

.pull-btn {
  width: 100%;
  padding: 16px 20px;
  border-radius: var(--radius-md);
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  position: relative;
  font-size: 14px;
  height: auto;
}

.pull-btn.large {
  font-size: 16px;
}

.pull-btn-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
}

.pull-label { font-size: 16px; font-weight: 700; }
.pull-cost { font-size: 12px; opacity: 0.85; }
.pull-icon { font-size: 24px; }

.guarantee-badge {
  position: absolute;
  top: 8px;
  right: 10px;
  background: rgba(255,255,255,0.2);
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 50px;
}

.currency-display {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 120px;
  padding: 16px 20px;
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
}
.currency-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
}
</style>
