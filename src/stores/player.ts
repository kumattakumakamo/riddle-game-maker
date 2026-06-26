import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Game, Scene, SaveData, Action, Condition, ConditionalAction } from '@/types/game'

const SAVE_KEY_PREFIX = 'rgm_save_'

export const usePlayerStore = defineStore('player', () => {
  // ─── 状態 ─────────────────────────────────────────────────────────────
  const game = ref<Game | null>(null)
  const currentSceneId = ref<string>('')
  const inventory = ref<string[]>([])
  const variables = ref<Record<string, string | number | boolean>>({})
  const solvedPuzzles = ref<string[]>([])
  const objectVisibilityOverrides = ref<Record<string, boolean>>({})

  // UI状態
  const message = ref<string | null>(null)
  const activePuzzleId = ref<string | null>(null)
  const selectedInventoryItemId = ref<string | null>(null)
  const isGameComplete = ref(false)
  const isGameOver = ref(false)
  const endMessage = ref<string>('')

  // ─── 算出プロパティ ────────────────────────────────────────────────────
  const currentScene = computed<Scene | null>(() => {
    if (!game.value || !currentSceneId.value) return null
    return game.value.scenes[currentSceneId.value] ?? null
  })

  const visibleObjects = computed(() => {
    if (!currentScene.value) return []
    return currentScene.value.objects.filter(obj => isObjectVisible(obj.id))
  })

  // ─── ゲーム開始・ロード ────────────────────────────────────────────────
  function startGame(g: Game) {
    game.value = g
    const saved = loadSave(g.meta.id)
    if (saved) {
      currentSceneId.value = saved.sceneId
      inventory.value = [...saved.inventory]
      variables.value = { ...g.variables, ...saved.variables }
      solvedPuzzles.value = [...saved.solvedPuzzles]
      objectVisibilityOverrides.value = { ...saved.objectVisibilityOverrides }
    } else {
      resetState(g)
    }
    isGameComplete.value = false
    isGameOver.value = false
    message.value = null
    activePuzzleId.value = null
    selectedInventoryItemId.value = null
  }

  function resetState(g: Game) {
    currentSceneId.value = g.startScene
    inventory.value = []
    variables.value = { ...g.variables }
    solvedPuzzles.value = []
    objectVisibilityOverrides.value = {}
  }

  function restartGame() {
    if (!game.value) return
    resetState(game.value)
    clearSave(game.value.meta.id)
    isGameComplete.value = false
    isGameOver.value = false
    message.value = null
    activePuzzleId.value = null
    selectedInventoryItemId.value = null
  }

  // ─── セーブ / ロード ──────────────────────────────────────────────────
  function save() {
    if (!game.value) return
    const data: SaveData = {
      gameId: game.value.meta.id,
      sceneId: currentSceneId.value,
      inventory: [...inventory.value],
      variables: { ...variables.value },
      solvedPuzzles: [...solvedPuzzles.value],
      objectVisibilityOverrides: { ...objectVisibilityOverrides.value },
      savedAt: new Date().toISOString(),
    }
    localStorage.setItem(SAVE_KEY_PREFIX + game.value.meta.id, JSON.stringify(data))
  }

  function loadSave(gameId: string): SaveData | null {
    const raw = localStorage.getItem(SAVE_KEY_PREFIX + gameId)
    if (!raw) return null
    try { return JSON.parse(raw) as SaveData } catch { return null }
  }

  function clearSave(gameId: string) {
    localStorage.removeItem(SAVE_KEY_PREFIX + gameId)
  }

  function hasSave(gameId: string): boolean {
    return localStorage.getItem(SAVE_KEY_PREFIX + gameId) !== null
  }

  // ─── 条件評価 ─────────────────────────────────────────────────────────
  function evalCondition(cond: Condition): boolean {
    switch (cond.type) {
      case 'hasItem':
        return inventory.value.includes(cond.itemId)
      case 'notHasItem':
        return !inventory.value.includes(cond.itemId)
      case 'variable': {
        const v = variables.value[cond.name]
        switch (cond.op) {
          case '==': return v == cond.value
          case '!=': return v != cond.value
          case '>':  return Number(v) > Number(cond.value)
          case '<':  return Number(v) < Number(cond.value)
        }
        break
      }
      case 'puzzleSolved':
        return solvedPuzzles.value.includes(cond.puzzleId)
      case 'objectVisible':
        return isObjectVisible(cond.objectId)
    }
    return false
  }

  function evalConditions(conditions: Condition[], mode: 'AND' | 'OR'): boolean {
    if (conditions.length === 0) return true
    return mode === 'AND'
      ? conditions.every(evalCondition)
      : conditions.some(evalCondition)
  }

  // ─── オブジェクト表示判定 ─────────────────────────────────────────────
  function isObjectVisible(objectId: string): boolean {
    const scene = currentScene.value
    if (!scene) return false
    const obj = scene.objects.find(o => o.id === objectId)
    if (!obj) return false
    // 手動上書きがあればそちらを優先
    if (objectId in objectVisibilityOverrides.value) {
      return objectVisibilityOverrides.value[objectId]
    }
    // 表示条件があれば評価
    if (obj.displayConditions.length > 0) {
      return evalConditions(obj.displayConditions, obj.displayConditionMode)
    }
    return obj.visible
  }

  // ─── アクション実行 ───────────────────────────────────────────────────
  function executeActions(actions: Action[]) {
    for (const action of actions) {
      switch (action.type) {
        case 'message':
          message.value = action.text
          break
        case 'addItem':
          if (!inventory.value.includes(action.itemId)) {
            inventory.value.push(action.itemId)
          }
          break
        case 'removeItem':
          inventory.value = inventory.value.filter(id => id !== action.itemId)
          break
        case 'changeScene':
          currentSceneId.value = action.sceneId
          message.value = null
          selectedInventoryItemId.value = null
          // シーン入室イベント
          const scene = game.value?.scenes[action.sceneId]
          if (scene?.onEnter?.length) executeActions(scene.onEnter)
          break
        case 'showObject':
          objectVisibilityOverrides.value[action.objectId] = true
          break
        case 'hideObject':
          objectVisibilityOverrides.value[action.objectId] = false
          break
        case 'openPuzzle':
          activePuzzleId.value = action.puzzleId
          break
        case 'setVariable':
          variables.value[action.name] = action.value
          break
        case 'gameComplete':
          isGameComplete.value = true
          endMessage.value = action.message ?? 'ゲームクリア！'
          clearSave(game.value?.meta.id ?? '')
          break
        case 'gameOver':
          isGameOver.value = true
          endMessage.value = action.message ?? 'ゲームオーバー'
          break
      }
    }
    save()
  }

  function executeConditionalActions(conditionals: ConditionalAction[]) {
    for (const ca of conditionals) {
      if (evalConditions(ca.conditions, ca.conditionMode)) {
        executeActions(ca.actions)
        return  // 最初に合致したものだけ実行
      }
    }
  }

  // ─── クリック処理 ─────────────────────────────────────────────────────
  function clickObject(objectId: string) {
    if (!currentScene.value) return
    const obj = currentScene.value.objects.find(o => o.id === objectId)
    if (!obj) return

    // アイテム選択中ならアイテム使用
    if (selectedInventoryItemId.value) {
      useItemOnObject(selectedInventoryItemId.value, objectId)
      return
    }

    executeConditionalActions(obj.onClick)
  }

  // ─── アイテム使用 ─────────────────────────────────────────────────────
  function selectInventoryItem(itemId: string) {
    selectedInventoryItemId.value = selectedInventoryItemId.value === itemId ? null : itemId
  }

  function useItemOnObject(itemId: string, objectId: string) {
    const item = game.value?.items[itemId]
    if (!item) return
    const actions = item.onUseWith[objectId]
    if (actions) {
      executeActions(actions)
    } else {
      message.value = '使えなかった。'
    }
    selectedInventoryItemId.value = null
  }

  // ─── パズル解答 ───────────────────────────────────────────────────────
  function submitPuzzle(puzzleId: string, correct: boolean) {
    const puzzle = game.value?.puzzles[puzzleId]
    if (!puzzle) return
    if (correct) {
      if (!solvedPuzzles.value.includes(puzzleId)) {
        solvedPuzzles.value.push(puzzleId)
      }
      activePuzzleId.value = null
      executeActions(puzzle.onSuccess)
    } else {
      executeActions(puzzle.onFailure)
    }
  }

  function closePuzzle() {
    activePuzzleId.value = null
  }

  function closeMessage() {
    message.value = null
  }

  return {
    game, currentSceneId, inventory, variables, solvedPuzzles,
    message, activePuzzleId, selectedInventoryItemId,
    isGameComplete, isGameOver, endMessage,
    currentScene, visibleObjects,
    startGame, restartGame, hasSave,
    clickObject, selectInventoryItem, useItemOnObject,
    submitPuzzle, closePuzzle, closeMessage,
    evalConditions,
  }
})
