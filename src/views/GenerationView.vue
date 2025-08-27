<!-- src/views/GenerationView.vue -->
<template>
  <v-card>
    <v-card-title>New Generation</v-card-title>
    <v-card-text>
      <div class="mb-2">1) Select Characters</div>
      <v-autocomplete
          v-model="selectedCharacterIds"
          :items="characters"
          item-title="name"
          item-value="id"
          label="Characters"
          chips multiple clearable
          :loading="loadingChars"
      />

      <div class="mt-6 mb-2">2) Lines (one per row)</div>
      <v-textarea v-model="linesText" rows="6" placeholder="한 줄에 한 대사를 입력하세요."/>

      <div class="mt-6 mb-2">3) Options</div>
      <v-text-field v-model="options.size" label="Size (e.g., 1024x1024)" placeholder="1024x1024"/>
      <v-text-field v-model="options.n" label="Images per task" type="number" />
      <v-text-field v-model="options.seed" label="Seed (optional)" type="number"/>

    </v-card-text>
    <v-card-actions>
      <v-spacer/>
      <v-btn :loading="submitting" @click="start">Start</v-btn>
    </v-card-actions>
  </v-card>

  <v-alert
      v-if="jobId"
      type="info"
      class="mt-4"
      title="Job Created"
      :text="`Job #${jobId} created. Click to see progress.`"
  >
    <template #append>
      <v-btn variant="tonal" :to="`/generations/${jobId}`" size="small">Open</v-btn>
    </template>
  </v-alert>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import api from '@/plugins/axios';
import { useProjectStore } from '@/stores/project.store';

const projectId = computed(() => useProjectStore().selectedProjectId);
const loadingChars = ref(false);
const characters = ref<Array<{ id:number; name:string }>>([]);

onMounted(fetchCharacters);
async function fetchCharacters() {
  if (!projectId.value) { characters.value = []; return; }
  loadingChars.value = true;
  try {
    const res = await api.get(`/characters/by-project/${projectId.value}`);
    characters.value = res.data;
  } finally { loadingChars.value = false; }
}

const selectedCharacterIds = ref<number[]>([]);
const linesText = ref('');
const options = ref({ size: '1024x1024', n: 1 as any, seed: '' });

const submitting = ref(false);
const jobId = ref<number | null>(null);

async function start() {
  if (!projectId.value || !selectedCharacterIds.value.length || !linesText.value.trim()) return;
  submitting.value = true;
  try {
    const lines = linesText.value.split('\n').map(s => s.trim()).filter(Boolean);
    // 백엔드의 생성 API 컨벤션(앞서 잡아둔 스펙)에 맞춰 전송
    const res = await api.post('/generations', {
      projectId: projectId.value,
      characterIds: selectedCharacterIds.value,
      lines,
      options: options.value,
    });
    jobId.value = res.data.jobId ?? res.data.id ?? null;
  } finally { submitting.value = false; }
}
</script>
