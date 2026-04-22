<template>
  <div class="scroll-container home-view">
    <!-- Hero banner -->
    <div class="hero-banner glass-card">
      <div class="hero-bg-petals">
        <span v-for="i in 12" :key="i" class="petal" :style="petalStyle(i)">🌸</span>
      </div>
      <div class="hero-content">
        <div class="hero-greeting">
          <h1 class="hero-title">💕 心动邂逅</h1>
          <p class="hero-subtitle">与命中注定的TA，开启专属的浪漫旅程</p>
        </div>
        <div class="hero-date">
          <span class="date-icon">📅</span>
          <span>{{ currentDate }}</span>
        </div>
      </div>
    </div>

    <!-- Daily login -->
    <div class="section-row">
      <div class="daily-card glass-card" :class="{ claimed: store.loginClaimed }">
        <div class="daily-icon">{{ store.loginClaimed ? '✅' : '🎁' }}</div>
        <div class="daily-info">
          <div class="daily-title">每日登录奖励</div>
          <div class="daily-desc">+200💎  +1🎫 召唤券</div>
        </div>
        <button class="btn btn-gold" :disabled="store.loginClaimed" @click="claimLogin">
          {{ store.loginClaimed ? '已领取' : '领取' }}
        </button>
      </div>
    </div>

    <!-- Quick actions -->
    <div class="section-title">✨ 快速入口</div>
    <div class="quick-actions">
      <div class="action-card glass-card" @click="router.push('/gacha')">
        <div class="action-icon">🔮</div>
        <div class="action-label">抽卡许愿</div>
        <div class="action-desc">十连必出SR</div>
        <div class="action-arrow">→</div>
      </div>
      <div class="action-card glass-card" @click="router.push('/collection')">
        <div class="action-icon">📖</div>
        <div class="action-label">角色图鉴</div>
        <div class="action-desc">已拥有 {{ store.ownedCount }}/{{ store.characters.length }}</div>
        <div class="action-arrow">→</div>
      </div>
    </div>

    <!-- Owned characters quick access -->
    <div v-if="ownedChars.length > 0">
      <div class="section-title">💌 互动角色</div>
      <div class="owned-chars-row">
        <div v-for="char in ownedChars" :key="char.id"
             class="mini-char" @click="router.push(`/interact/${char.id}`)">
          <div class="mini-avatar-wrap" :class="char.rarity.toLowerCase()">
            <img :src="iconUrl(char.iconFile)" :alt="char.name" class="mini-avatar" />
          </div>
          <div class="mini-name">{{ char.name }}</div>
          <div class="mini-intimacy" :class="store.intimacyInfo(store.getIntimacy(char.id)).cls">
            {{ store.intimacyInfo(store.getIntimacy(char.id)).name }}
          </div>
        </div>
      </div>
    </div>

    <!-- Gacha tips -->
    <div class="section-title">📋 卡池说明</div>
    <div class="tips-card glass-card">
      <div class="tip-row">
        <span class="tip-icon">⭐</span>
        <span>SSR 基础概率 <strong>3%</strong>，累计90抽必得SSR</span>
      </div>
      <div class="tip-row">
        <span class="tip-icon">💜</span>
        <span>每次召唤消耗 <strong>1张券</strong> 或 <strong>160💎</strong></span>
      </div>
      <div class="tip-row">
        <span class="tip-icon">💎</span>
        <span>十连消耗 <strong>10张券</strong> 或 <strong>1600💎</strong></span>
      </div>
      <div class="tip-row">
        <span class="tip-icon">🎁</span>
        <span>获得重复角色时自动转换为钻石</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '../store/gameStore.js'
import { iconUrl } from '../data/characters.js'

const store = useGameStore()
const router = useRouter()

store.checkDay()

const currentDate = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
})

const ownedChars = computed(() =>
  store.characters.filter((c) => store.isOwned(c.id))
)

function claimLogin() {
  store.claimDailyLogin()
}

function petalStyle(i) {
  const left = ((i * 37 + 5) % 100)
  const delay = (i * 0.7) % 5
  const size = 12 + (i % 3) * 4
  return {
    left: `${left}%`,
    animationDelay: `${delay}s`,
    fontSize: `${size}px`,
  }
}
</script>

<style scoped>
.home-view {
  padding: 28px 32px;
}

/* Hero */
.hero-banner {
  position: relative;
  overflow: hidden;
  padding: 32px 36px;
  margin-bottom: 20px;
  background: linear-gradient(135deg, rgba(233,30,140,0.15), rgba(155,89,182,0.15));
  border-color: rgba(233,30,140,0.25);
}
.hero-bg-petals {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}
.petal {
  position: absolute;
  bottom: 110%;
  opacity: 0.35;
  animation: fall linear infinite;
}
@keyframes fall {
  from { bottom: 110%; }
  to   { bottom: -20%; transform: rotate(360deg); }
}
/* Different durations per petal position */
.petal:nth-child(1) { animation-duration: 8s; }
.petal:nth-child(2) { animation-duration: 11s; }
.petal:nth-child(3) { animation-duration: 9s; }
.petal:nth-child(4) { animation-duration: 13s; }
.petal:nth-child(5) { animation-duration: 7s; }
.petal:nth-child(6) { animation-duration: 10s; }
.petal:nth-child(7) { animation-duration: 12s; }
.petal:nth-child(8) { animation-duration: 8.5s; }
.petal:nth-child(9) { animation-duration: 11.5s; }
.petal:nth-child(10) { animation-duration: 9.5s; }
.petal:nth-child(11) { animation-duration: 14s; }
.petal:nth-child(12) { animation-duration: 7.5s; }

.hero-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}
.hero-title {
  font-size: 32px;
  font-weight: 700;
  background: linear-gradient(135deg, #ff69b4, #ffd700, #c778ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 8px;
}
.hero-subtitle { font-size: 14px; color: var(--text-secondary); }
.hero-date {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-secondary);
  background: rgba(255,255,255,0.05);
  padding: 6px 14px;
  border-radius: 50px;
  border: 1px solid var(--border-subtle);
}

/* Section */
.section-row { margin-bottom: 20px; }
.section-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 12px;
  margin-top: 8px;
  letter-spacing: 0.5px;
}

/* Daily login */
.daily-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: linear-gradient(135deg, rgba(255,215,0,0.08), rgba(255,165,0,0.05));
  border-color: rgba(255,215,0,0.2);
}
.daily-card.claimed {
  opacity: 0.6;
}
.daily-icon { font-size: 32px; }
.daily-info { flex: 1; }
.daily-title { font-size: 15px; font-weight: 600; margin-bottom: 3px; }
.daily-desc { font-size: 13px; color: var(--text-secondary); }

/* Quick actions */
.quick-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-bottom: 24px;
}

.action-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 22px;
  cursor: pointer;
  transition: all 0.25s;
}
.action-card:hover {
  background: rgba(255,255,255,0.1);
  transform: translateY(-2px);
}
.action-icon { font-size: 32px; }
.action-label { font-size: 16px; font-weight: 600; flex: 1; }
.action-desc { font-size: 12px; color: var(--text-secondary); }
.action-arrow { font-size: 18px; color: var(--text-muted); }

/* Owned chars */
.owned-chars-row {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.mini-char {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  transition: transform 0.2s;
}
.mini-char:hover { transform: translateY(-3px); }

.mini-avatar-wrap {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid transparent;
}
.mini-avatar-wrap.ssr { border-color: var(--accent-gold); box-shadow: 0 0 10px rgba(255,215,0,0.3); }
.mini-avatar-wrap.sr  { border-color: var(--accent-purple); }

.mini-avatar { width: 100%; height: 100%; object-fit: cover; object-position: top; }
.mini-name { font-size: 12px; font-weight: 500; }
.mini-intimacy { font-size: 11px; }

/* Tips */
.tips-card {
  padding: 20px 24px;
  margin-bottom: 20px;
}
.tip-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  font-size: 13px;
  color: var(--text-secondary);
  border-bottom: 1px solid rgba(255,255,255,0.04);
}
.tip-row:last-child { border: none; }
.tip-icon { font-size: 16px; width: 24px; text-align: center; flex-shrink: 0; }
.tip-row strong { color: var(--text-primary); }
</style>
