import { defineStore } from 'pinia'
import { ALL_CHARACTERS, SSR_POOL, SR_POOL } from '../data/characters.js'

const SAVE_KEY = 'heart-encounter-v1'

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const useGameStore = defineStore('game', {
  state: () => {
    const saved = loadSave()
    const today = new Date().toDateString()
    return {
      gems: saved?.gems ?? 12450,
      tickets: saved?.tickets ?? 8,
      pityCount: saved?.pityCount ?? 0,
      owned: saved?.owned ?? {},        // { [id]: { count, intimacy } }
      lastLoginDate: saved?.lastLoginDate ?? null,
      loginClaimed: saved?.loginClaimed ?? false,
      lastGachaResults: [],              // transient – last pull results
      notification: null,               // transient – { msg, type }
    }
  },

  getters: {
    characters: () => ALL_CHARACTERS,

    isOwned: (state) => (id) => Boolean(state.owned[id]),

    getOwned: (state) => (id) => state.owned[id] ?? null,

    getIntimacy: (state) => (id) => state.owned[id]?.intimacy ?? 0,

    intimacyInfo: () => (intimacy) => {
      if (intimacy >= 1000) return { level: 5, name: '灵魂伴侣', cls: 'lv-soulmate', next: null, nextAt: null }
      if (intimacy >= 800)  return { level: 4, name: '恋人',     cls: 'lv-lover',    next: '灵魂伴侣', nextAt: 1000 }
      if (intimacy >= 600)  return { level: 3, name: '知己',     cls: 'lv-confidant', next: '恋人',    nextAt: 800 }
      if (intimacy >= 300)  return { level: 2, name: '好友',     cls: 'lv-goodfriend', next: '知己',   nextAt: 600 }
      if (intimacy >= 100)  return { level: 1, name: '朋友',     cls: 'lv-friend',   next: '好友',    nextAt: 300 }
      return                       { level: 0, name: '初识',     cls: 'lv-stranger', next: '朋友',    nextAt: 100 }
    },

    canDailyLogin: (state) => {
      const today = new Date().toDateString()
      return state.lastLoginDate !== today || !state.loginClaimed
    },

    ownedCount: (state) => Object.keys(state.owned).length,
  },

  actions: {
    _save() {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          gems: this.gems,
          tickets: this.tickets,
          pityCount: this.pityCount,
          owned: this.owned,
          lastLoginDate: this.lastLoginDate,
          loginClaimed: this.loginClaimed,
        }),
      )
    },

    checkDay() {
      const today = new Date().toDateString()
      if (this.lastLoginDate !== today) {
        this.lastLoginDate = today
        this.loginClaimed = false
        this._save()
      }
    },

    claimDailyLogin() {
      const today = new Date().toDateString()
      if (this.loginClaimed && this.lastLoginDate === today) return false
      this.gems += 200
      this.tickets += 1
      this.lastLoginDate = today
      this.loginClaimed = true
      this._save()
      this._notify('每日登录奖励：+200💎 +1张票', 'success')
      return true
    },

    // ── Gacha ──────────────────────────────────────────────────
    canPull(count) {
      if (count === 10) return this.tickets >= 10 || this.gems >= 1600
      return this.tickets >= 1 || this.gems >= 160
    },

    pull(count = 1) {
      if (!this.canPull(count)) {
        this._notify('资源不足！', 'error')
        return []
      }
      // Deduct cost (tickets first, then gems)
      if (count === 10) {
        if (this.tickets >= 10) this.tickets -= 10
        else this.gems -= 1600
      } else {
        if (this.tickets >= 1) this.tickets -= 1
        else this.gems -= 160
      }

      const results = []
      for (let i = 0; i < count; i++) {
        const char = this._singleDraw()
        results.push(char)
        // Register character
        if (!this.owned[char.id]) {
          this.owned[char.id] = { count: 1, intimacy: 0 }
        } else {
          this.owned[char.id].count++
          // Duplicate bonus
          const bonus = char.rarity === 'SSR' ? 500 : 50
          this.gems += bonus
        }
      }

      this.lastGachaResults = results
      this._save()
      return results
    },

    _singleDraw() {
      this.pityCount++
      let isSSR = false

      if (this.pityCount >= 90) {
        isSSR = true
        this.pityCount = 0
      } else {
        isSSR = Math.random() < 0.03
        if (isSSR) this.pityCount = 0
      }

      const pool = isSSR ? SSR_POOL : SR_POOL
      return pool[Math.floor(Math.random() * pool.length)]
    },

    // ── Interactions ───────────────────────────────────────────
    _getDialogue(char, intimacy) {
      let key = 0
      if (intimacy >= 800) key = 800
      else if (intimacy >= 600) key = 600
      else if (intimacy >= 300) key = 300
      else if (intimacy >= 100) key = 100
      const lines = char.dialogues[key] || char.dialogues[0]
      return lines[Math.floor(Math.random() * lines.length)]
    },

    talk(id) {
      if (!this.owned[id]) return null
      this.owned[id].intimacy = Math.min(1000, this.owned[id].intimacy + 5)
      this._save()
      const char = ALL_CHARACTERS.find((c) => c.id === id)
      return this._getDialogue(char, this.owned[id].intimacy)
    },

    giveGift(id) {
      if (!this.owned[id]) return false
      if (this.gems < 50) { this._notify('钻石不足（需要50💎）', 'error'); return false }
      this.gems -= 50
      this.owned[id].intimacy = Math.min(1000, this.owned[id].intimacy + 20)
      this._save()
      this._notify('+20 亲密度 💕', 'success')
      return true
    },

    goDate(id) {
      if (!this.owned[id]) return false
      const intimacy = this.owned[id].intimacy
      if (intimacy < 100) { this._notify('需要达到「朋友」才能约会！', 'error'); return false }
      if (this.gems < 100) { this._notify('钻石不足（需要100💎）', 'error'); return false }
      this.gems -= 100
      this.owned[id].intimacy = Math.min(1000, this.owned[id].intimacy + 40)
      this._save()
      this._notify('+40 亲密度 💖', 'success')
      return true
    },

    // ── Util ───────────────────────────────────────────────────
    _notify(msg, type = 'info') {
      this.notification = { msg, type }
      setTimeout(() => { this.notification = null }, 2800)
    },
  },
})
