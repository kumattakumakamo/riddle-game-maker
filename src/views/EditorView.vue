<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useEditorStore } from '@/stores/editor'

const router = useRouter()
const editor = useEditorStore()

onMounted(() => {
  if (!editor.game) router.replace('/')
})

function goHome() {
  if (editor.isDirty) {
    if (confirm('保存していない変更があります。ホームに戻りますか？')) {
      router.push('/')
    }
  } else {
    router.push('/')
  }
}

function save() {
  editor.saveToLocalStorage()
}

function exportJson() {
  const json = editor.exportJson()
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${editor.game?.meta.title ?? 'game'}.json`
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div v-if="editor.game" class="editor-layout">
    <!-- トップバー -->
    <header class="editor-header">
      <button class="btn-ghost header-btn" @click="goHome">← ホーム</button>
      <div class="game-title-area">
        <input
          class="title-input"
          :value="editor.game.meta.title"
          @input="editor.updateMeta({ title: ($event.target as HTMLInputElement).value })"
          placeholder="ゲームタイトル"
        />
        <span v-if="editor.isDirty" class="dirty-badge">未保存</span>
      </div>
      <div class="header-actions">
        <button class="btn-ghost header-btn" @click="save">保存</button>
        <button class="btn-ghost header-btn" @click="exportJson">JSONエクスポート</button>
      </div>
    </header>

    <!-- メインエリア（3ペイン） -->
    <div class="editor-body">
      <!-- 左: シーン一覧 -->
      <aside class="scene-sidebar">
        <div class="sidebar-header">
          <span>シーン</span>
          <button class="btn-primary add-btn" @click="editor.addScene">＋</button>
        </div>
        <ul class="scene-list">
          <li
            v-for="scene in editor.sceneList"
            :key="scene.id"
            class="scene-item"
            :class="{ active: scene.id === editor.selectedSceneId }"
            @click="editor.selectScene(scene.id)"
          >
            <span class="scene-name">{{ scene.name }}</span>
            <span v-if="scene.id === editor.game?.startScene" class="start-badge">START</span>
            <button
              class="delete-scene-btn"
              @click.stop="editor.deleteScene(scene.id)"
              :disabled="editor.sceneList.length <= 1"
            >×</button>
          </li>
        </ul>
      </aside>

      <!-- 中央: キャンバス（Phase 3で実装） -->
      <main class="scene-canvas-area">
        <div class="canvas-placeholder">
          <p>シーンキャンバス</p>
          <p class="hint">Phase 3 で実装予定</p>
        </div>
      </main>

      <!-- 右: プロパティパネル（Phase 3で実装） -->
      <aside class="property-panel">
        <div class="sidebar-header">プロパティ</div>
        <div v-if="editor.currentScene" class="scene-props">
          <div class="form-group">
            <label>シーン名</label>
            <input
              :value="editor.currentScene.name"
              @input="editor.updateScene(editor.currentScene!.id, { name: ($event.target as HTMLInputElement).value })"
            />
          </div>
          <div class="form-group">
            <label>背景色</label>
            <input
              type="color"
              :value="editor.currentScene.backgroundColor"
              @input="editor.updateScene(editor.currentScene!.id, { backgroundColor: ($event.target as HTMLInputElement).value })"
              style="height: 36px; padding: 2px 4px;"
            />
          </div>
          <div class="form-group">
            <label>スタートシーンに設定</label>
            <button
              class="btn-ghost"
              style="width: 100%"
              :disabled="editor.currentScene.id === editor.game?.startScene"
              @click="editor.game && (editor.game.startScene = editor.currentScene!.id)"
            >
              {{ editor.currentScene.id === editor.game?.startScene ? '✓ スタートシーン' : 'スタートに設定' }}
            </button>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.editor-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.editor-header {
  height: 48px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 12px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;
}

.header-btn { font-size: 12px; padding: 5px 12px; }

.game-title-area {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-input {
  background: transparent;
  border: none;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  width: auto;
  min-width: 200px;
}
.title-input:focus { background: var(--color-surface2); border: 1px solid var(--color-accent); }

.dirty-badge {
  font-size: 11px;
  color: var(--color-warning);
  background: rgba(245,158,11,0.1);
  border: 1px solid rgba(245,158,11,0.3);
  padding: 2px 8px;
  border-radius: 20px;
}

.header-actions { display: flex; gap: 8px; }

.editor-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* 左サイドバー */
.scene-sidebar {
  width: 200px;
  flex-shrink: 0;
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 10px 12px;
  font-size: 12px;
  font-weight: 700;
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.add-btn { padding: 2px 8px; font-size: 14px; }

.scene-list {
  list-style: none;
  overflow-y: auto;
  flex: 1;
}

.scene-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  cursor: pointer;
  border-bottom: 1px solid rgba(255,255,255,0.04);
}
.scene-item:hover { background: var(--color-surface2); }
.scene-item.active { background: rgba(124,58,237,0.2); border-left: 3px solid var(--color-accent); }

.scene-name { flex: 1; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.start-badge { font-size: 9px; background: var(--color-accent); color: white; padding: 1px 5px; border-radius: 3px; }
.delete-scene-btn {
  background: none; border: none; color: var(--color-muted);
  font-size: 14px; padding: 2px 4px; cursor: pointer; opacity: 0;
}
.scene-item:hover .delete-scene-btn { opacity: 1; }
.delete-scene-btn:hover { color: var(--color-danger); }

/* 中央キャンバス */
.scene-canvas-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0a0a14;
}

.canvas-placeholder {
  text-align: center;
  color: var(--color-muted);
}
.canvas-placeholder p { margin-bottom: 8px; font-size: 18px; }
.hint { font-size: 13px; }

/* 右パネル */
.property-panel {
  width: 240px;
  flex-shrink: 0;
  background: var(--color-surface);
  border-left: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
}

.scene-props { padding: 12px; overflow-y: auto; }
</style>
