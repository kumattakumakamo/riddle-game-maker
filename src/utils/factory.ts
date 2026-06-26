import type { Game, Scene, Item, Puzzle } from '@/types/game'

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

export function createEmptyScene(): Scene {
  return {
    id: generateId('scene'),
    name: '新しいシーン',
    background: '',
    backgroundColor: '#1a1a2e',
    objects: [],
    onEnter: [],
  }
}

export function createEmptyGame(): Game {
  const scene = createEmptyScene()
  scene.name = 'スタートシーン'
  return {
    meta: {
      id: generateId('game'),
      title: '新しいゲーム',
      description: '',
      thumbnail: '',
      version: '1.0.0',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    startScene: scene.id,
    scenes: { [scene.id]: scene },
    items: {},
    puzzles: {},
    variables: {},
  }
}

export function createNumberPuzzle(): Puzzle {
  return {
    id: generateId('puzzle'),
    type: 'number',
    title: '数字パズル',
    description: '',
    hint: '',
    digits: 4,
    answer: '0000',
    onSuccess: [{ type: 'message', text: '正解！' }],
    onFailure: [{ type: 'message', text: '違う...' }],
  }
}

export function createTextPuzzle(): Puzzle {
  return {
    id: generateId('puzzle'),
    type: 'text',
    title: '文字パズル',
    description: '',
    hint: '',
    answer: '',
    caseSensitive: false,
    onSuccess: [{ type: 'message', text: '正解！' }],
    onFailure: [{ type: 'message', text: '違う...' }],
  }
}

export function createChoicePuzzle(): Puzzle {
  return {
    id: generateId('puzzle'),
    type: 'choice',
    title: '選択パズル',
    description: '',
    hint: '',
    question: '選んでください',
    choices: [
      { id: generateId('c'), label: '選択肢A' },
      { id: generateId('c'), label: '選択肢B' },
    ],
    answer: '',
    onSuccess: [{ type: 'message', text: '正解！' }],
    onFailure: [{ type: 'message', text: '違う...' }],
  }
}

export function createOrderPuzzle(): Puzzle {
  return {
    id: generateId('puzzle'),
    type: 'order',
    title: '並べ替えパズル',
    description: '',
    hint: '',
    items: [
      { id: generateId('oi'), label: 'A', image: '' },
      { id: generateId('oi'), label: 'B', image: '' },
      { id: generateId('oi'), label: 'C', image: '' },
    ],
    answer: [],
    onSuccess: [{ type: 'message', text: '正解！' }],
    onFailure: [{ type: 'message', text: '違う...' }],
  }
}

export function createEmptyItem(): Item {
  return {
    id: generateId('item'),
    name: '新しいアイテム',
    description: '',
    image: '',
    onUse: [],
    onUseWith: {},
  }
}
