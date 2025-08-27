<!-- src/components/ProjectSelector.vue -->
<template>
  <v-select
      class="min-w-[260px]"
      density="compact"
      label="Project"
      :items="store.projects"
      item-title="name"
      item-value="id"
      :model-value="store.selectedProjectId"
      @update:model-value="store.setSelected($event)"
      :loading="loading"
      clearable
  />
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import api from '@/plugins/axios';
import { useProjectStore } from '@/stores/project.store';

const store = useProjectStore();
const loading = ref(false);

onMounted(async () => {
  if (store.projects.length) return;
  loading.value = true;
  try {
    const res = await api.get('/projects', { params: { size: 100 } }); // Page<Project>
    const items = (res.data.content ?? res.data) as Array<{ id: number; name: string }>;
    store.setProjects(items);
    if (!store.selectedProjectId && items.length) store.setSelected(items[0].id);
  } finally {
    loading.value = false;
  }
});
</script>
