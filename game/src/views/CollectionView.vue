<template>
  <div class="scroll-container collection-view">
    <div class="col-header">
      <h2 class="col-title">📖 角色图鉴</h2>
      <div class="col-stats">
        <span class="stat-item">
          <span class="stat-val">{{ ownedCount }}</span>
          <span class="stat-label"> / {{ store.characters.length }}</span>
        </span>
        <span class="stat-divider">·</span>
        <span class="stat-item">
          <span class="stat-val ssr-val">{{ ssrOwned }}</span>
          <span class="stat-label"> SSR</span>
        </span>
      </div>
    </div>

    <!-- Filter tabs -->
    <div class="filter-tabs">
      <button v-for="f in filters" :key="f.key"
              class="filter-tab" :class="{ active: activeFilter === f.key }"
              @click="activeFilter = f.key">
        {{ f.label }}
      </button>
    </div>

    <!-- Characters grid -->
    <div class="chars-grid">
      <CharacterCard
        v-for="char in filteredChars"
        :key="char.id"
        :char="char"
        :owned="store.isOwned(char.id)"
        :intimacy="store.getIntimacy(char.id)"
        @click="onCardClick(char)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '../store/gameStore.js'
import CharacterCard from '../components/CharacterCard.vue'

const store = useGameStore()
const router = useRouter()

const filters = [
  { key: 'all', label: '全部' },
  { key: 'owned', label: '已拥有' },
  { key: 'SSR', label: 'SSR' },
  { key: 'SR', label: 'SR' },
]
const activeFilter = ref('all')

const ownedCount = computed(() => store.characters.filter((c) => store.isOwned(c.id)).length)
const ssrOwned = computed(() =>
  store.characters.filter((c) => c.rarity === 'SSR' && store.isOwned(c.id)).length
)

const filteredChars = computed(() => {
  const chars = store.characters
  switch (activeFilter.value) {
    case 'owned': return chars.filter((c) => store.isOwned(c.id))
    case 'SSR':   return chars.filter((c) => c.rarity === 'SSR')
    case 'SR':    return chars.filter((c) => c.rarity === 'SR')
    default:      return chars
  }
})

function onCardClick(char) {
  if (store.isOwned(char.id)) {
    router.push(`/interact/${char.id}`)
  } else {
    store._notify('还未获得此角色，快去抽卡吧！', 'info')
  }
}
</script>

<style scoped>
.collection-view {
  padding: 28px 32px;
}

.col-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.col-title {
  font-size: 22px;
  font-weight: 700;
  background: linear-gradient(135deg, #c778ff, #ff69b4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.col-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--text-secondary);
}
.stat-val { font-weight: 700; color: var(--text-primary); font-size: 16px; }
.stat-val.ssr-val { color: var(--accent-gold); }
.stat-divider { opacity: 0.4; }

/* Filter tabs */
.filter-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}

.filter-tab {
  padding: 7px 18px;
  border-radius: 50px;
  border: 1px solid var(--border-subtle);
  background: transparent;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
}
.filter-tab:hover {
  background: rgba(255,255,255,0.06);
  color: var(--text-primary);
}
.filter-tab.active {
  background: linear-gradient(135deg, rgba(233,30,140,0.3), rgba(155,89,182,0.3));
  border-color: rgba(233,30,140,0.4);
  color: white;
}

/* Grid */
.chars-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
</style>
