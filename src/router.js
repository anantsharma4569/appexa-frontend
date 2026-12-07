import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'home', component: () => import('@/pages/Home.vue') },
  { path: '/products', name: 'products', component: () => import('@/pages/Products.vue') },
  { path: '/products/:brand', name: 'product', component: () => import('@/pages/ProductDetail.vue') },
  { path: '/team', name: 'team', component: () => import('@/pages/Team.vue') },
  { path: '/careers', name: 'careers', component: () => import('@/pages/Careers.vue') },
  { path: '/contact', name: 'contact', component: () => import('@/pages/Contact.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

// Set at build time: '/site/' when Frappe serves the app, '/' standalone.
const base = typeof __ROUTER_BASE__ === 'string' ? __ROUTER_BASE__ : '/'

export default createRouter({
  history: createWebHistory(base),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    // The sticky header covers the top of an anchored section, so leave room.
    if (to.hash) return { el: to.hash, top: 112, behavior: 'smooth' }
    return { top: 0 }
  },
})
