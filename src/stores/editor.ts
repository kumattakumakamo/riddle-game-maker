import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Game, Scene, SceneObject, Item, Puzzle, GameMeta } from '@/types/game'
import { createEmptyGame, createEmptyScene, generateId } from '@/utils/factory'

const STORAGE_KEY = 'rgm_games'

export const useEditorStore = defineStore('editor', () => {
  // ─── 状態 ─────────────────────────────────────────────────────────────
  const game = ref<Game | null>(null)
  const selectedSceneId = ref<string | null>(null)
  const selectedObjectId = ref<string | null>(null)
  const isDirty = ref(false)

  // ─── 算出プロパティ ────────────────────────────────────────────────────
  const currentScene = computed<Scene | null>(() => {
    if (!game.value || !selectedSceneId.value) return null
    return game.value.scenes[selectedSceneId.value] ?? null
  })

  const selectedObject = computed<SceneObject | null>(() => {
    if (!currentScene.value || !selectedObjectId.value) return null
    return currentScene.value.objects.find(o => o.id === selectedObjectId.value) ?? null
  })

  const sceneList = computed<Scene[]>(() => {
    if (!game.value) return []
    return Object.values(game.value.scenes)
  })

  // ─── ゲーム管理 ───────────────────────────────────────────────────────
  function newGame() {
    game.value = createEmptyGame()
    const firstSceneId = Object.keys(game.value.scenes)[0]
    selectedSceneId.value = firstSceneId
    selectedObjectId.value = null
    isDirty.value = false
  }

  function loadGame(g: Game) {
    game.value = g
    selectedSceneId.value = g.startScene ?? Object.keys(g.scenes)[0] ?? null
    selectedObjectId.value = null
    isDirty.value = false
  }

  function saveToLocalStorage() {
    if (!game.value) return
    const all = getAllGames()
    all[game.value.meta.id] = game.value
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
    isDirty.value = false
  }

  function getAllGames(): Record<string, Game> {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    try { return JSON.parse(raw) } catch { return {} }
  }

  function deleteGame(id: string) {
    const all = getAllGames()
    delete all[id]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  }

  function exportJson(): string {
    if (!game.value) return '{}'
    return JSON.stringify(game.value, null, 2)
  }

  function importJson(json: string) {
    const g = JSON.parse(json) as Game
    loadGame(g)
  }

  // ─── メタ編集 ──────────────────────────────────────────────────────────
  function updateMeta(meta: Partial<GameMeta>) {
    if (!game.value) return
    Object.assign(game.value.meta, meta)
    game.value.meta.updatedAt = new Date().toISOString()
    isDirty.value = true
  }

  // ─── シーン操作 ───────────────────────────────────────────────────────
  function addScene() {
    if (!game.value) return
    const scene = createEmptyScene()
    game.value.scenes[scene.id] = scene
    selectedSceneId.value = scene.id
    isDirty.value = true
  }

  function deleteScene(id: string) {
    if (!game.value) return
    delete game.value.scenes[id]
    if (selectedSceneId.value === id) {
      selectedSceneId.value = Object.keys(game.value.scenes)[0] ?? null
    }
    isDirty.value = true
  }

  function updateScene(id: string, patch: Partial<Scene>) {
    if (!game.value) return
    Object.assign(game.value.scenes[id], patch)
    isDirty.value = true
  }

  function selectScene(id: string) {
    selectedSceneId.value = id
    selectedObjectId.value = null
  }

  // ─── オブジェクト操作 ─────────────────────────────────────────────────
  function addObject() {
    if (!game.value || !selectedSceneId.value) return
    const obj: SceneObject = {
      id: generateId('obj'),
      label: '新しいオブジェクト',
      x: 10, y: 10, width: 20, height: 20,
      image: '',
      visible: true,
      zIndex: currentScene.value?.objects.length ?? 0,
      displayConditions: [],
      displayConditionMode: 'AND',
      onClick: [],
    }
    game.value.scenes[selectedSceneId.value].objects.push(obj)
    selectedObjectId.value = obj.id
    isDirty.value = true
  }

  function deleteObject(id: string) {
    if (!game.value || !selectedSceneId.value) return
    const scene = game.value.scenes[selectedSceneId.value]
    scene.objects = scene.objects.filter(o => o.id !== id)
    if (selectedObjectId.value === id) selectedObjectId.value = null
    isDirty.value = true
  }

  function updateObject(id: string, patch: Partial<SceneObject>) {
    if (!game.value || !selectedSceneId.value) return
    const scene = game.value.scenes[selectedSceneId.value]
    const idx = scene.objects.findIndex(o => o.id === id)
    if (idx !== -1) Object.assign(scene.objects[idx], patch)
    isDirty.value = true
  }

  function selectObject(id: string | null) {
    selectedObjectId.value = id
  }

  // ─── アイテム操作 ─────────────────────────────────────────────────────
  function addItem(): Item {
    if (!game.value) throw new Error('no game')
    const item: Item = {
      id: generateId('item'),
      name: '新しいアイテム',
      description: '',
      image: '',
      onUse: [],
      onUseWith: {},
    }
    game.value.items[item.id] = item
    isDirty.value = true
    return item
  }

  function deleteItem(id: string) {
    if (!game.value) return
    delete game.value.items[id]
    isDirty.value = true
  }

  function updateItem(id: string, patch: Partial<Item>) {
    if (!game.value) return
    Object.assign(game.value.items[id], patch)
    isDirty.value = true
  }

  // ─── パズル操作 ───────────────────────────────────────────────────────
  function addPuzzle(puzzle: Puzzle) {
    if (!game.value) return
    game.value.puzzles[puzzle.id] = puzzle
    isDirty.value = true
  }

  function deletePuzzle(id: string) {
    if (!game.value) return
    delete game.value.puzzles[id]
    isDirty.value = true
  }

  function updatePuzzle(id: string, patch: Partial<Puzzle>) {
    if (!game.value) return
    Object.assign(game.value.puzzles[id], patch)
    isDirty.value = true
  }

  return {
    game, selectedSceneId, selectedObjectId, isDirty,
    currentScene, selectedObject, sceneList,
    newGame, loadGame, saveToLocalStorage, getAllGames, deleteGame,
    exportJson, importJson, updateMeta,
    addScene, deleteScene, updateScene, selectScene,
    addObject, deleteObject, updateObject, selectObject,
    addItem, deleteItem, updateItem,
    addPuzzle, deletePuzzle, updatePuzzle,
  }
})
