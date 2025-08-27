// src/stores/project.store.ts
import { defineStore } from 'pinia';

export const useProjectStore = defineStore('project', {
    state: () => ({
        projects: [] as Array<{ id: number; name: string }>,
        selectedProjectId: null as number | null,
    }),
    actions: {
        setProjects(list: Array<{ id: number; name: string }>) { this.projects = list; },
        setSelected(id: number | null) { this.selectedProjectId = id; },
    },
    persist: true,
});
