<!-- src/views/DashboardView.vue -->
<template>
  <v-container>
    <v-row>
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Recent Jobs</v-card-title>
          <v-divider />
          <v-list density="compact">
            <v-list-item
                v-for="job in jobs"
                :key="job.id"
                :title="`#${job.id} - ${job.status}`"
                :subtitle="job.createdAt"
                :to="`/generations/${job.id}`"
            />
          </v-list>
          <v-card-actions>
            <v-btn to="/generation" variant="tonal">New Generation</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Active Project</v-card-title>
          <v-divider />
          <v-card-text>
            <div>Project ID: {{ projectId ?? 'None' }}</div>
            <div v-if="!projectId" class="text-error mt-2">프로젝트를 먼저 선택하세요.</div>
          </v-card-text>
          <v-card-actions>
            <v-btn to="/styles" variant="tonal">Edit Styles</v-btn>
            <v-btn to="/characters" variant="tonal">Manage Characters</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import api from '@/plugins/axios';
import { useProjectStore } from '@/stores/project.store';

const projectId = computed(() => useProjectStore().selectedProjectId);
const jobs = ref<Array<{ id: number; status: string; createdAt: string }>>([]);

onMounted(async () => {
  const res = await api.get('/generations', { params: { size: 10 } }).catch(() => ({ data: { content: [] }}));
  jobs.value = res.data.content ?? [];
});
</script>
