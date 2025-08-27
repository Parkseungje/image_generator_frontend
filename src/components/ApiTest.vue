<template>
  <div class="pa-4">
    <v-btn color="primary" @click="callApi">백엔드 호출</v-btn>
    <p v-if="message" class="mt-2">응답: {{ message }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import axios from 'axios'

const message = ref<string | null>(null)

const callApi = async () => {
  try {
    // vite.config.ts에서 proxy 설정된 /api 사용
    const res = await axios.get('/api/hello')
    message.value = res.data
  } catch (err) {
    console.error(err)
    message.value = '에러 발생'
  }
}
</script>
