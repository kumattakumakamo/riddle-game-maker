// ─── 条件 ──────────────────────────────────────────────────────────────────

export type Condition =
  | { type: 'hasItem'; itemId: string }
  | { type: 'notHasItem'; itemId: string }
  | { type: 'variable'; name: string; op: '==' | '!=' | '>' | '<'; value: string | number | boolean }
  | { type: 'puzzleSolved'; puzzleId: string }
  | { type: 'objectVisible'; sceneId: string; objectId: string }

// ─── アクション ────────────────────────────────────────────────────────────

export type Action =
  | { type: 'message'; text: string }
  | { type: 'addItem'; itemId: string }
  | { type: 'removeItem'; itemId: string }
  | { type: 'changeScene'; sceneId: string }
  | { type: 'showObject'; objectId: string }
  | { type: 'hideObject'; objectId: string }
  | { type: 'openPuzzle'; puzzleId: string }
  | { type: 'setVariable'; name: string; value: string | number | boolean }
  | { type: 'gameComplete'; message?: string }
  | { type: 'gameOver'; message?: string }

// 条件付きアクション（条件が全て満たされたときだけ実行される actions のまとまり）
export interface ConditionalAction {
  id: string
  conditions: Condition[]
  conditionMode: 'AND' | 'OR'
  actions: Action[]
}

// ─── シーンオブジェクト ────────────────────────────────────────────────────

export interface SceneObject {
  id: string
  label: string
  // 位置・サイズはシーンに対する % (0–100)
  x: number
  y: number
  width: number
  height: number
  image: string   // URL（空文字なら透明な当たり判定のみ）
  visible: boolean
  zIndex: number
  // 表示条件（空なら常に visible の値に従う）
  displayConditions: Condition[]
  displayConditionMode: 'AND' | 'OR'
  // クリック時のアクション（上から順に条件を評価し、最初に合致したものを実行）
  onClick: ConditionalAction[]
}

// ─── シーン ────────────────────────────────────────────────────────────────

export interface Scene {
  id: string
  name: string
  background: string        // 背景画像 URL
  backgroundColor: string   // 背景色（画像がない場合 or 画像の背景）
  objects: SceneObject[]
  onEnter: Action[]         // シーン入室時に自動実行されるアクション
}

// ─── アイテム ──────────────────────────────────────────────────────────────

export interface Item {
  id: string
  name: string
  description: string
  image: string             // URL
  // インベントリ上でクリック（単体使用）
  onUse: ConditionalAction[]
  // 特定のオブジェクトに使ったとき（objectId → アクション）
  onUseWith: Record<string, Action[]>
}

// ─── パズル ────────────────────────────────────────────────────────────────

interface BasePuzzle {
  id: string
  title: string
  description: string
  hint: string
  onSuccess: Action[]
  onFailure: Action[]
}

export interface NumberPuzzle extends BasePuzzle {
  type: 'number'
  digits: number    // 桁数（例: 4）
  answer: string    // 正解（例: "1234"）
}

export interface TextPuzzle extends BasePuzzle {
  type: 'text'
  answer: string
  caseSensitive: boolean
}

export interface OrderPuzzle extends BasePuzzle {
  type: 'order'
  items: Array<{ id: string; label: string; image: string }>
  answer: string[]  // 正解の並び順（id の配列）
}

export interface ChoicePuzzle extends BasePuzzle {
  type: 'choice'
  question: string
  choices: Array<{ id: string; label: string }>
  answer: string    // 正解の choice id
}

export type Puzzle = NumberPuzzle | TextPuzzle | OrderPuzzle | ChoicePuzzle

// ─── ゲームメタ情報 ────────────────────────────────────────────────────────

export interface GameMeta {
  id: string
  title: string
  description: string
  thumbnail: string   // URL
  version: string
  createdAt: string   // ISO 8601
  updatedAt: string
}

// ─── ゲーム全体（JSONのルート） ────────────────────────────────────────────

export interface Game {
  meta: GameMeta
  startScene: string
  scenes: Record<string, Scene>
  items: Record<string, Item>
  puzzles: Record<string, Puzzle>
  variables: Record<string, string | number | boolean>
}

// ─── セーブデータ（LocalStorage に保存） ──────────────────────────────────

export interface SaveData {
  gameId: string
  sceneId: string
  inventory: string[]                               // アイテム id の配列
  variables: Record<string, string | number | boolean>
  solvedPuzzles: string[]                           // クリア済みパズル id
  // initial の visible を上書きする（true/false）
  objectVisibilityOverrides: Record<string, boolean>
  savedAt: string
}
