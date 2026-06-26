import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import EditorView from '@/views/EditorView.vue'
import PlayerView from '@/views/PlayerView.vue'

const router = createRouter({
  // GitHub Pages では hash モードが安定
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: HomeView },
    { path: '/editor', component: EditorView },
    { path: '/editor/:gameId', component: EditorView },
    { path: '/play/:gameId', component: PlayerView },
  ],
})

export default router
