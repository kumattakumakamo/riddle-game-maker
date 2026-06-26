<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useEditorStore } from '@/stores/editor'

const router = useRouter()
const editor = useEditorStore()

const savedGames = computed(() => Object.values(editor.getAllGames()))

function createNew() {
  editor.newGame()
  router.push('/editor')
}

function openGame(id: string) {
  const games = editor.getAllGames()
  const g = games[id]
  if (g) {
    editor.loadGame(g)
    router.push('/editor')
  }
}

function deleteGame(id: string) {
  if (confirm('このゲームを削除しますか？')) {
    editor.deleteGame(id)
  }
}

function importGame() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        editor.importJson(ev.target?.result as string)
        router.push('/editor')
      } catch {
        alert('JSONの読み込みに失敗しました')
      }
    }
    reader.readAsText(file)
  }
  input.click()
}
</script>

<template>
  <div class="home">
    <header class="home-header">
      <h1>Riddle Game Maker</h1>
      <p class="subtitle">謎解きゲームを作ろう</p>
    </header>

    <main class="home-main">
      <div class="actions">
        <button class="btn-primary action-btn" @click="createNew">
          <span class="icon">＋</span>
          新しいゲームを作る
        </button>
        <button class="btn-ghost action-btn" @click="importGame">
          <span class="icon">↑</span>
          JSONから読み込む
        </button>
      </div>

      <section v-if="savedGames.length > 0" class="saved-section">
        <h2>保存済みゲーム</h2>
        <ul class="game-list">
          <li v-for="g in savedGames" :key="g.meta.id" class="game-card">
            <div class="game-info" @click="openGame(g.meta.id)">
              <div class="game-thumb" :style="g.meta.thumbnail ? `background-image:url(${g.meta.thumbnail})` : ''">
                <span v-if="!g.meta.thumbnail">🎮</span>
              </div>
              <div class="game-text">
                <div class="game-title">{{ g.meta.title }}</div>
                <div class="game-meta">
                  シーン数: {{ Object.keys(g.scenes).length }} ·
                  更新: {{ new Date(g.meta.updatedAt).toLocaleDateString('ja-JP') }}
                </div>
              </div>
            </div>
            <button class="btn-danger delete-btn" @click.stop="deleteGame(g.meta.id)">削除</button>
          </li>
        </ul>
      </section>

      <div v-else class="empty">
        <p>保存済みのゲームはありません</p>
        <p class="empty-hint">「新しいゲームを作る」から始めてください</p>
      </div>
    </main>
  </div>
</template>

<style scoped>
.home {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 24px;
  overflow-y: auto;
}

.home-header {
  text-align: center;
  margin-bottom: 40px;
}

.home-header h1 {
  font-size: 32px;
  font-weight: 700;
  color: #a78bfa;
  letter-spacing: 0.05em;
}

.subtitle {
  color: var(--color-muted);
  margin-top: 8px;
}

.home-main {
  width: 100%;
  max-width: 640px;
}

.actions {
  display: flex;
  gap: 12px;
  margin-bottom: 40px;
}

.action-btn {
  flex: 1;
  padding: 14px;
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: var(--radius-md);
}

.icon {
  font-size: 18px;
}

.saved-section h2 {
  font-size: 14px;
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 12px;
}

.game-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.game-card {
  display: flex;
  align-items: center;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.game-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
  padding: 12px 16px;
  cursor: pointer;
}

.game-info:hover {
  background: var(--color-surface2);
}

.game-thumb {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-sm);
  background: var(--color-surface2);
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.game-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 4px;
}

.game-meta {
  font-size: 12px;
  color: var(--color-muted);
}

.delete-btn {
  margin: 12px;
  padding: 6px 12px;
  font-size: 12px;
  flex-shrink: 0;
}

.empty {
  text-align: center;
  color: var(--color-muted);
  padding: 40px;
}

.empty-hint {
  font-size: 12px;
  margin-top: 8px;
}
</style>
