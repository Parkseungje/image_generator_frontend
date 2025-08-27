<!-- src/views/CharactersView.vue -->
<template>
  <v-card>
    <v-card-title class="d-flex align-center">
      <span>Characters</span>
      <v-spacer />
      <v-btn prepend-icon="mdi-plus" @click="openCreate">New</v-btn>
    </v-card-title>
    <v-divider/>
    <v-data-table :headers="headers" :items="items" :loading="loading">
      <template #item.actions="{ item }">
        <v-btn size="small" icon="mdi-account-edit" @click="openProfiles(item)" :title="`Profiles of ${item.name}`" />
      </template>
    </v-data-table>
  </v-card>

  <v-dialog v-model="dialog" max-width="720">
    <v-card>
      <v-card-title>{{ editId ? 'Edit Character' : 'New Character' }}</v-card-title>
      <v-card-text>
        <v-select :items="types" v-model="form.type" label="Type" />
        <v-text-field v-model="form.name" label="Name" />
        <v-textarea v-model="form.profilePrompt" label="Profile Prompt (optional)" rows="4" />
      </v-card-text>
      <v-card-actions>
        <v-spacer/>
        <v-btn variant="text" @click="dialog=false">Cancel</v-btn>
        <v-btn :loading="submitting" @click="save">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- ✅ 프로필 다이얼로그 -->
  <CharacterProfilesDialog
      v-model="profilesDialog"
      :character-id="selectedChar?.id || null"
      :character-name="selectedChar?.name || ''"
      @changed="fetchList" />
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue';
import api from '@/plugins/axios';
import { useProjectStore } from '@/stores/project.store';
import CharacterProfilesDialog from '@/components/CharacterProfilesDialog.vue';

const projectId = computed(() => useProjectStore().selectedProjectId);
const headers = [
  { title: 'ID', key: 'id', width: 80 },
  { title: 'Name', key: 'name' },
  { title: 'Type', key: 'type' },
  { title: 'Created', key: 'createdAt' },
  { title: 'Actions', key: 'actions', width: 120 },
];
const types = ['FEMALE', 'MALE', 'ANIMAL', 'PLANT', 'OBJECT'];

const loading = ref(false);
const items = ref<any[]>([]);
async function fetchList() {
  if (!projectId.value) { items.value = []; return; }
  loading.value = true;
  try {
    const res = await api.get(`/characters/by-project/${projectId.value}`);
    items.value = res.data;
  } finally { loading.value = false; }
}
watchEffect(fetchList);

// ✅ 프로필 다이얼로그 상태
const profilesDialog = ref(true);
const selectedChar = ref<any | null>(null);
function openProfiles(row: any) {
  selectedChar.value = row;
  profilesDialog.value = true;
}

// create/edit dialog
const dialog = ref(false);
const editId = ref<number | null>(null);
const form = ref({ type: 'FEMALE', name: '', profilePrompt: '' });
const submitting = ref(false);

function openCreate() {
  editId.value = null;
  form.value = { type: 'FEMALE', name: '', profilePrompt: '' };
  dialog.value = true;
}

async function save() {
  if (!projectId.value) return;
  submitting.value = true;
  try {
    if (editId.value) {
      await api.put(`/characters/${editId.value}`, form.value);
    } else {
      await api.post(`/characters`, { ...form.value, projectId: projectId.value });
    }
    dialog.value = false;
    await fetchList();
  } finally { submitting.value = false; }
}
</script>
