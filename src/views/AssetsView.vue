<!-- src/views/AssetsView.vue -->
<template>
  <v-card>
    <v-card-title>Assets</v-card-title>
    <v-card-text>
      <v-text-field v-model="characterId" label="Filter by Character ID" type="number" class="max-w-300"/>
      <v-btn class="ml-2" @click="fetchList" :loading="loading">Search</v-btn>
    </v-card-text>
    <v-divider/>
    <v-container fluid>
      <v-row>
        <v-col v-for="img in images" :key="img.id" cols="12" sm="6" md="4" lg="3">
          <v-img :src="resolve(img.storageUri)" aspect-ratio="1" cover />
          <div class="text-caption mt-1">#{{ img.id }} • {{ img.format }} • {{ img.width }}×{{ img.height }}</div>
        </v-col>
      </v-row>
    </v-container>
  </v-card>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import api from '@/plugins/axios';

const loading = ref(false);
const images = ref<any[]>([]);
const characterId = ref<number | null>(null);

function resolve(uri: string) {
  // storage_uri가 S3 프리사인 URL 또는 프록시 URL일 수 있음
  return uri;
}

async function fetchList() {
  loading.value = true;
  try {
    const res = await api.get('/assets', { params: { characterId: characterId.value ?? undefined, size: 40 } });
    images.value = res.data.content ?? res.data;
  } finally { loading.value = false; }
}

// 초기 로드
fetchList();
</script>
