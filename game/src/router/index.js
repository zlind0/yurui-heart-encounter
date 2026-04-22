import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import GachaView from '../views/GachaView.vue'
import CollectionView from '../views/CollectionView.vue'
import InteractionView from '../views/InteractionView.vue'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: HomeView },
    { path: '/gacha', component: GachaView },
    { path: '/collection', component: CollectionView },
    { path: '/interact/:id', component: InteractionView },
  ],
})
