<!-- src/views/LoginView.vue -->
<template>
  <v-card class="mx-auto" max-width="420">
    <v-card-title>Login (Demo)</v-card-title>
    <v-card-text>
      <v-text-field v-model="email" label="Email"/>
      <v-text-field v-model="password" label="Password" type="password"/>
    </v-card-text>
    <v-card-actions>
      <v-spacer/>
      <v-btn :loading="loading" @click="login">Login</v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import api from '@/plugins/axios';
import { useAuthStore } from '@/stores/auth.store';
import { useRouter } from 'vue-router';

const email = ref('demo@example.com');
const password = ref('password');
const loading = ref(false);
const auth = useAuthStore();
const router = useRouter();

async function login() {
  loading.value = true;
  try {
    const res = await api.post('/auth/login', { email: email.value, password: password.value });
    auth.setToken(res.data.token);
    router.push('/');
  } catch {
    // 데모: 백엔드 미구현 시 토큰 수동 세팅
    auth.setToken('DEMO_TOKEN');
    router.push('/');
  } finally {
    loading.value = false;
  }
}
</script>
