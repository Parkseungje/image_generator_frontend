<!-- src/views/StylesView.vue -->
<template>
  <v-card>
    <v-card-title class="d-flex align-center">
      <span>Project Styles</span>
      <v-spacer/>
      <v-btn prepend-icon="mdi-plus" @click="openCreate">New</v-btn>
    </v-card-title>
    <v-divider/>
    <v-data-table :items="items" :headers="headers" :loading="loading">
      <template #item.actions="{ item }">
        <v-btn size="small" icon="mdi-pencil" @click="openEdit(item)"/>
        <v-btn size="small" icon="mdi-delete" color="error" @click="remove(item.id)"/>
      </template>
    </v-data-table>
  </v-card>

  <v-dialog v-model="dialog" max-width="720">
    <v-card>
      <v-card-title>{{ editId ? 'Edit Style' : 'New Style' }}</v-card-title>
      <v-card-text>
        <v-text-field v-model="form.styleName" label="Style Name" />
        <v-textarea v-model="form.promptText" label="Prompt Text" rows="6"/>
        <v-textarea v-model="form.paramsJson" label="Params JSON (optional)" rows="4" />
      </v-card-text>
      <v-card-actions>
        <v-spacer/>
        <v-btn variant="text" @click="dialog=false">Cancel</v-btn>
        <v-btn @click="save" :loading="submitting">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue';
import api from '@/plugins/axios';
import { useProjectStore } from '@/stores/project.store';

const projectId = computed(() => useProjectStore().selectedProjectId);
const loading = ref(false);
const items = ref<any[]>([]);
const headers = [
  { title: 'ID', key: 'id', width: 80 },
  { title: 'Name', key: 'styleName' },
  { title: 'Updated', key: 'updatedAt' },
  { title: 'Actions', key: 'actions', width: 140 },
];

async function fetchList() {
  if (!projectId.value) { items.value = []; return; }
  loading.value = true;
  try {
    const res = await api.get(`/project-styles/by-project/${projectId.value}`);
    items.value = res.data;
  } finally { loading.value = false; }
}

watchEffect(fetchList);

// dialog form
const dialog = ref(false);
const editId = ref<number | null>(null);
const form = ref({ styleName: '', promptText: '', paramsJson: '' });
const submitting = ref(false);

function openCreate() {
  editId.value = null;
  form.value = { styleName: '', promptText: '', paramsJson: '' };
  dialog.value = true;
}
function openEdit(row: any) {
  editId.value = row.id;
  form.value = { styleName: row.styleName, promptText: row.promptText, paramsJson: row.paramsJson ?? '' };
  dialog.value = true;
}
async function save() {
  if (!projectId.value) return;
  submitting.value = true;
  try {
    if (editId.value) {
      await api.put(`/project-styles/${editId.value}`, form.value);
    } else {
      await api.post(`/project-styles`, { ...form.value, projectId: projectId.value });
    }
    dialog.value = false;
    await fetchList();
  } finally { submitting.value = false; }
}
async function remove(id: number) {
  await api.delete(`/project-styles/${id}`);
  await fetchList();
}
</script>
