<!-- src/views/JobDetailView.vue -->
<template>
  <v-card>
    <v-card-title>Job #{{ jobId }}</v-card-title>
    <v-divider/>
    <v-card-text>
      <div class="mb-2">Status: <b>{{ job.status }}</b></div>
      <v-progress-linear v-if="loading" indeterminate />
      <v-row>
        <v-col v-for="t in tasks" :key="t.id" cols="12" sm="6" md="4">
          <v-card>
            <v-card-title class="text-subtitle-2">Task #{{ t.id }} - {{ t.status }}</v-card-title>
            <v-card-text style="min-height:120px">
              <div v-if="t.errorMessage" class="text-error">{{ t.errorMessage }}</div>
              <div v-else>Character: {{ t.characterName ?? t.characterId }}</div>
            </v-card-text>
            <v-card-actions>
              <v-btn v-if="t.status==='FAILED'" size="small" @click="retry(t.id)">Retry</v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, reactive, ref } from 'vue';
import api from '@/plugins/axios';
import { useRoute } from 'vue-router';

const route = useRoute();
const jobId = Number(route.params.jobId);
const job = reactive<any>({ status: 'QUEUED' });
const tasks = ref<any[]>([]);
const loading = ref(true);
let es: EventSource | null = null;

async function fetchInitial() {
  const res = await api.get(`/generations/${jobId}`);
  Object.assign(job, res.data);
  tasks.value = res.data.tasks ?? [];
  loading.value = false;
}

function connectSSE() {
  es = new EventSource(`/api/generations/${jobId}/stream`);
  es.onmessage = (ev) => {
    const data = JSON.parse(ev.data);
    if (data.type === 'task') {
      const idx = tasks.value.findIndex((t: any) => t.id === data.payload.id);
      if (idx >= 0) tasks.value[idx] = data.payload; else tasks.value.unshift(data.payload);
    } else if (data.type === 'job') {
      job.status = data.payload.status;
    }
  };
  es.onerror = () => { es?.close(); setTimeout(connectSSE, 1000); };
}

async function retry(taskId: number) {
  await api.post(`/generations/${jobId}/tasks/${taskId}/retry`);
}

onMounted(async () => { await fetchInitial(); connectSSE(); });
onBeforeUnmount(() => { es?.close(); });
</script>
