<template>
  <div class="interact-view" :style="{ background: char?.bgGradient }">
    <!-- Back button -->
    <button class="back-btn" @click="router.back()">← 返回</button>

    <div v-if="char && owned" class="interact-layout">
      <!-- Left: character display -->
      <div class="char-side">
        <div class="avatar-container" :class="char.rarity.toLowerCase()">
          <img :src="iconUrl(char.iconFile)" :alt="char.name" class="char-big-avatar" />
          <div class="char-glow" :style="{ boxShadow: `0 0 80px ${char.color}44` }"></div>
        </div>

        <div class="char-info-panel glass-card">
          <div class="char-rarity-badge" :class="char.rarity.toLowerCase()">{{ char.rarity }}</div>
          <div class="char-full-name">{{ char.fullName }}</div>
          <div class="char-type">{{ char.type }}</div>
          <p class="char-desc">{{ char.description }}</p>

          <!-- Count -->
          <div class="char-count">
            <span class="count-icon">📦</span>
            <span>已获得 <strong>{{ owned.count }}</strong> 次</span>
          </div>
        </div>
      </div>

      <!-- Right: interaction panel -->
      <div class="interact-side">
        <!-- Intimacy section -->
        <div class="intimacy-section glass-card">
          <div class="intimacy-header">
            <span class="intimacy-title">💕 亲密度</span>
            <div class="intimacy-badge" :class="intimacyInfo.cls">
              {{ intimacyInfo.name }}
            </div>
          </div>

          <div class="intimacy-value">
            <span class="intimacy-num" :style="{ color: char.color }">{{ owned.intimacy }}</span>
            <span class="intimacy-max"> / 1000</span>
          </div>

          <div class="intimacy-bar-outer">
            <div class="intimacy-bar-inner"
                 :style="{ width: (owned.intimacy / 1000 * 100) + '%', background: `linear-gradient(90deg, ${char.color}88, ${char.color})` }">
            </div>
          </div>

          <div v-if="intimacyInfo.next" class="intimacy-next">
            距离「{{ intimacyInfo.next }}」还需 {{ intimacyInfo.nextAt - owned.intimacy }} 点
          </div>
          <div v-else class="intimacy-next max">已达到最高好感度 ❤️</div>
        </div>

        <!-- Dialogue box -->
        <div class="dialogue-box glass-card" :class="{ active: currentDialogue }">
          <div class="dialogue-avatar-mini">
            <img :src="iconUrl(char.iconFile)" :alt="char.name" />
          </div>
          <div class="dialogue-content">
            <span class="dialogue-speaker">{{ char.name }}</span>
            <Transition name="dialogue" mode="out-in">
              <p class="dialogue-text" :key="currentDialogue">
                {{ currentDialogue || '点击下方按钮与我互动吧~' }}
              </p>
            </Transition>
          </div>
        </div>

        <!-- Interaction buttons -->
        <div class="action-buttons">
          <button class="action-btn talk" @click="doTalk">
            <div class="action-btn-icon">💬</div>
            <div class="action-btn-info">
              <span class="action-btn-name">对话</span>
              <span class="action-btn-reward">+5 亲密度</span>
            </div>
            <div class="action-btn-cost free">免费</div>
          </button>

          <button class="action-btn gift" @click="doGift">
            <div class="action-btn-icon">🎁</div>
            <div class="action-btn-info">
              <span class="action-btn-name">送礼物</span>
              <span class="action-btn-reward">+20 亲密度</span>
            </div>
            <div class="action-btn-cost">💎×50</div>
          </button>

          <button class="action-btn date" :disabled="owned.intimacy < 100" @click="doDate">
            <div class="action-btn-icon">🌸</div>
            <div class="action-btn-info">
              <span class="action-btn-name">约会</span>
              <span class="action-btn-reward">+40 亲密度</span>
            </div>
            <div class="action-btn-cost" :class="{ locked: owned.intimacy < 100 }">
              {{ owned.intimacy < 100 ? '🔒 需朋友' : '💎×100' }}
            </div>
          </button>
        </div>

        <!-- Intimacy milestones -->
        <div class="milestones glass-card">
          <div class="milestone-title">💫 好感度阶段</div>
          <div class="milestone-list">
            <div v-for="m in milestones" :key="m.name"
                 class="milestone-item"
                 :class="{ reached: owned.intimacy >= m.threshold, current: isCurrentMilestone(m) }">
              <span class="milestone-dot" :style="{ background: m.color }"></span>
              <span class="milestone-label" :class="m.cls">{{ m.name }}</span>
              <span class="milestone-threshold">{{ m.threshold }}</span>
              <span v-if="owned.intimacy >= m.threshold" class="milestone-check">✓</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Not owned fallback -->
    <div v-else-if="char && !owned" class="not-owned-msg">
      <p>还未获得 {{ char.fullName }}，快去抽卡吧！</p>
      <button class="btn btn-primary" @click="router.push('/gacha')">去抽卡</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGameStore } from '../store/gameStore.js'
import { iconUrl } from '../data/characters.js'

const route = useRoute()
const router = useRouter()
const store = useGameStore()

const charId = route.params.id
const char = computed(() => store.characters.find((c) => c.id === charId))
const owned = computed(() => store.getOwned(charId))
const intimacyInfo = computed(() => store.intimacyInfo(owned.value?.intimacy ?? 0))
const currentDialogue = ref('')

const milestones = [
  { name: '初识', threshold: 0,   cls: 'lv-stranger',   color: '#95a5a6' },
  { name: '朋友', threshold: 100, cls: 'lv-friend',     color: '#2ecc71' },
  { name: '好友', threshold: 300, cls: 'lv-goodfriend', color: '#3498db' },
  { name: '知己', threshold: 600, cls: 'lv-confidant',  color: '#9b59b6' },
  { name: '恋人', threshold: 800, cls: 'lv-lover',      color: '#ff69b4' },
  { name: '灵魂伴侣', threshold: 1000, cls: 'lv-soulmate', color: '#ff1493' },
]

function isCurrentMilestone(m) {
  const intimacy = owned.value?.intimacy ?? 0
  const idx = milestones.indexOf(m)
  const next = milestones[idx + 1]
  return intimacy >= m.threshold && (!next || intimacy < next.threshold)
}

function doTalk() {
  const line = store.talk(charId)
  if (line) currentDialogue.value = line
}

function doGift() {
  const ok = store.giveGift(charId)
  if (ok) currentDialogue.value = getRandomLine('gift')
}

function doDate() {
  const ok = store.goDate(charId)
  if (ok) currentDialogue.value = getRandomLine('date')
}

function getRandomLine(type) {
  const lines = {
    gift: ['谢谢你的礼物，我好喜欢！💕', '收到礼物好开心……你真好。', '这份心意，我会好好珍藏的！'],
    date: ['今天和你在一起真的很开心！', '时间过得太快了……还不想分开。', '每次和你约会，我都会很期待。'],
  }
  const arr = lines[type]
  return arr[Math.floor(Math.random() * arr.length)]
}
</script>

<style scoped>
.interact-view {
  height: 100%;
  overflow-y: auto;
  padding: 20px 28px;
  position: relative;
  transition: background 0.5s ease;
}
.interact-view::-webkit-scrollbar { width: 4px; }
.interact-view::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 2px; }

.back-btn {
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.12);
  color: var(--text-secondary);
  padding: 8px 16px;
  border-radius: 50px;
  font-size: 13px;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
  margin-bottom: 16px;
  display: inline-block;
}
.back-btn:hover { background: rgba(255,255,255,0.14); color: white; }

.interact-layout {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 20px;
  align-items: start;
}

/* Character side */
.char-side {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.avatar-container {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 2px solid rgba(255,255,255,0.1);
}
.avatar-container.ssr { border-color: rgba(255,215,0,0.4); }
.avatar-container.sr  { border-color: rgba(155,89,182,0.4); }

.char-big-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  display: block;
  transition: transform 0.4s ease;
}
.avatar-container:hover .char-big-avatar { transform: scale(1.04); }

.char-glow {
  position: absolute;
  inset: -20px;
  pointer-events: none;
  border-radius: 50%;
  opacity: 0.3;
}

.char-info-panel {
  padding: 16px;
}
.char-rarity-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 50px;
  margin-bottom: 8px;
}
.char-rarity-badge.ssr { background: linear-gradient(135deg, #f5a623, #ffd700); color: #1a0533; }
.char-rarity-badge.sr  { background: linear-gradient(135deg, #9b59b6, #c778ff); color: white; }

.char-full-name { font-size: 18px; font-weight: 700; margin-bottom: 3px; }
.char-type { font-size: 12px; color: var(--text-muted); margin-bottom: 10px; }
.char-desc { font-size: 13px; color: var(--text-secondary); line-height: 1.6; margin-bottom: 10px; }
.char-count { font-size: 12px; color: var(--text-muted); display: flex; align-items: center; gap: 6px; }
.char-count strong { color: var(--text-primary); }
.count-icon { font-size: 14px; }

/* Interact side */
.interact-side {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Intimacy */
.intimacy-section {
  padding: 18px 20px;
}
.intimacy-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.intimacy-title { font-size: 15px; font-weight: 600; }
.intimacy-badge {
  font-size: 12px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 50px;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.1);
}
.intimacy-value { margin-bottom: 8px; }
.intimacy-num { font-size: 32px; font-weight: 700; }
.intimacy-max { font-size: 14px; color: var(--text-muted); }

.intimacy-bar-outer {
  height: 8px;
  background: rgba(255,255,255,0.08);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}
.intimacy-bar-inner {
  height: 100%;
  border-radius: 4px;
  transition: width 0.6s ease;
}
.intimacy-next { font-size: 12px; color: var(--text-muted); }
.intimacy-next.max { color: #ff69b4; }

/* Dialogue */
.dialogue-box {
  padding: 16px;
  display: flex;
  gap: 12px;
  align-items: flex-start;
  min-height: 90px;
}
.dialogue-avatar-mini {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  border: 2px solid rgba(255,255,255,0.15);
}
.dialogue-avatar-mini img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
.dialogue-content { flex: 1; }
.dialogue-speaker { font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 5px; }
.dialogue-text { font-size: 14px; color: var(--text-primary); line-height: 1.7; }

.dialogue-enter-active, .dialogue-leave-active { transition: all 0.25s ease; }
.dialogue-enter-from { opacity: 0; transform: translateX(10px); }
.dialogue-leave-to   { opacity: 0; transform: translateX(-10px); }

/* Action buttons */
.action-buttons {
  display: flex;
  gap: 10px;
}

.action-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 14px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: rgba(255,255,255,0.05);
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
  text-align: center;
}

.action-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  background: rgba(255,255,255,0.1);
}
.action-btn:active:not(:disabled) { transform: scale(0.97); }
.action-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.action-btn.talk { border-color: rgba(74,158,255,0.3); }
.action-btn.talk:hover:not(:disabled) { border-color: rgba(74,158,255,0.6); box-shadow: 0 4px 15px rgba(74,158,255,0.2); }

.action-btn.gift { border-color: rgba(233,30,140,0.3); }
.action-btn.gift:hover:not(:disabled) { border-color: rgba(233,30,140,0.6); box-shadow: 0 4px 15px rgba(233,30,140,0.2); }

.action-btn.date { border-color: rgba(155,89,182,0.3); }
.action-btn.date:hover:not(:disabled) { border-color: rgba(155,89,182,0.6); box-shadow: 0 4px 15px rgba(155,89,182,0.2); }

.action-btn-icon { font-size: 26px; }
.action-btn-name { font-size: 14px; font-weight: 600; color: var(--text-primary); display: block; }
.action-btn-reward { font-size: 11px; color: var(--text-muted); display: block; }
.action-btn-cost { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }
.action-btn-cost.free { color: #2ecc71; }
.action-btn-cost.locked { color: #ff4757; }

/* Milestones */
.milestones {
  padding: 14px 16px;
}
.milestone-title { font-size: 13px; font-weight: 600; color: var(--text-muted); margin-bottom: 10px; }
.milestone-list { display: flex; flex-direction: column; gap: 7px; }
.milestone-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  opacity: 0.5;
  transition: opacity 0.3s;
}
.milestone-item.reached { opacity: 1; }
.milestone-item.current { opacity: 1; }
.milestone-item.current .milestone-label { font-weight: 700; }

.milestone-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.milestone-label { flex: 1; }
.milestone-threshold { font-size: 11px; color: var(--text-muted); }
.milestone-check { color: #2ecc71; font-size: 14px; font-weight: 700; }

/* Not owned */
.not-owned-msg {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60%;
  gap: 20px;
  font-size: 16px;
  color: var(--text-secondary);
}
</style>
