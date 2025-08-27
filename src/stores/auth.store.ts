// src/stores/auth.store.ts
import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', {
    state: () => ({ token: '' as string, me: null as null | { email: string; displayName?: string } }),
    actions: {
        setToken(t: string) { this.token = t; },
        logout() { this.token = ''; this.me = null; },
    },
    persist: true,
});
