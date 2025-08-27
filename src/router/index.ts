// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router';

const DashboardView = () => import('@/views/DashboardView.vue');
const StylesView = () => import('@/views/StylesView.vue');
const CharactersView = () => import('@/views/CharactersView.vue');
const GenerationView = () => import('@/views/GenerationView.vue');
const AssetsView = () => import('@/views/AssetsView.vue');
const LoginView = () => import('@/views/LoginView.vue');
const JobDetailView = () => import('@/views/JobDetailView.vue');

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', component: DashboardView },
        { path: '/styles', component: StylesView },
        { path: '/characters', component: CharactersView },
        { path: '/generation', component: GenerationView },
        { path: '/assets', component: AssetsView },
        { path: '/login', component: LoginView },
        { path: '/generations/:jobId', component: JobDetailView, props: true },
    ],
});

export default router;
