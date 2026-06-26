<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePlayerStore } from '@/stores/player'
import { useEditorStore } from '@/stores/editor'

const route = useRoute()
const router = useRouter()
const player = usePlayerStore()
const editor = useEditorStore()

onMounted(() => {
  const gameId = route.params.gameId as string
  const games = editor.getAllGames()
  const game = games[gameId]
  if (!game) {
    alert('ゲームが見つかりません')
    router.push('/')
    return
  }

  const hasSave = player.hasSave(gameId)
  if (hasSave && confirm('セーブデータがあります。続きから遊びますか？\n（キャンセルすると最初から）')) {
    player.startGame(game)
  } else {
    player.startGame(game)
    if (!hasSave) {/* 新規 */}
  }
})
</script>

<template>
  <div class="player-wrapper">
    <div v-if="player.game" class="player-container">
      <!-- Phase 2 でプレイヤーUIを実装 -->
      <div class="player-placeholder">
        <p>ゲームプレイヤー</p>
        <p class="hint">Phase 2 で実装予定</p>
        <p style="margin-top:16px; font-size:13px; color: #a78bfa;">{{ player.game?.meta.title }}</p>
        <button class="btn-ghost" style="margin-top:24px" @click="router.push('/')">← ホームに戻る</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.player-wrapper {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
}

.player-container {
  width: 100%;
  max-width: 1280px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.player-placeholder {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--color-muted);
  font-size: 18px;
  gap: 8px;
}

.hint { font-size: 13px; }
</style>
