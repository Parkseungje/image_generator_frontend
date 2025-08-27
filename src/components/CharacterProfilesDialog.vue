<!-- src/components/CharacterProfilesDialog.vue -->
<template>
  <v-dialog v-model="model" max-width="1100">
    <v-card>
      <v-card-title class="d-flex align-center">
        <div class="text-subtitle-1">
          Profiles — <b>{{ characterName }}</b>
        </div>
        <v-spacer />
        <v-btn size="small" prepend-icon="mdi-plus" @click="createNew">New</v-btn>
      </v-card-title>
      <v-divider />

      <v-card-text>
        <v-row>
          <!-- 좌: 프로필 목록 -->
          <v-col cols="12" md="5">
            <v-data-table
                :items="profiles"
                :headers="listHeaders"
                item-key="id"
                :loading="loading"
                density="comfortable"
                @click:row="selectRow"
                class="cursor-pointer"
            >
              <template #item.actions="{ item }">
                <v-btn icon="mdi-pencil" size="small" @click.stop="edit(item)" />
                <v-btn icon="mdi-delete" size="small" color="error" @click.stop="remove(item.id)" />
              </template>
            </v-data-table>
          </v-col>

          <!-- 우: 탭 편집기 -->
          <v-col cols="12" md="7">
            <v-alert v-if="!current" type="info" variant="tonal" title="Select a profile or create a new one." />
            <template v-else>
              <v-text-field v-model="form.profileName" label="Profile Name" class="mb-3" />
              <v-tabs v-model="activeTab" grow>
                <v-tab value="expr">표정/감정</v-tab>
                <v-tab value="pose">행동/포즈</v-tab>
                <v-tab value="bg">배경</v-tab>
                <v-tab value="outfit">복장</v-tab>
                <v-tab value="extras">옵션(JSON)</v-tab>
              </v-tabs>
              <v-window v-model="activeTab" class="mt-2">
                <v-window-item value="expr">
                  <v-textarea v-model="form.exprText" label="표정/감정 프롬프트" rows="5" />
                </v-window-item>
                <v-window-item value="pose">
                  <v-textarea v-model="form.poseText" label="행동/포즈 프롬프트" rows="5" />
                </v-window-item>
                <v-window-item value="bg">
                  <v-textarea v-model="form.bgText" label="배경 프롬프트" rows="5" />
                </v-window-item>
                <v-window-item value="outfit">
                  <v-textarea v-model="form.outfitText" label="복장 프롬프트" rows="5" />
                </v-window-item>
                <v-window-item value="extras">
                  <v-textarea v-model="form.extrasJson" label='추가 옵션(JSON: steps/cfg/seed/size 등)' rows="7" />
                  <div class="text-caption mt-1" :class="jsonValid ? 'text-success' : 'text-error'">
                    {{ jsonValid ? 'Valid JSON' : 'Invalid JSON' }}
                  </div>
                </v-window-item>
              </v-window>

              <div class="d-flex mt-3">
                <v-spacer/>
                <v-btn variant="text" @click="cancelEdit">Cancel</v-btn>
                <v-btn :loading="saving" @click="save">Save</v-btn>
              </div>
            </template>
          </v-col>
        </v-row>
      </v-card-text>

      <v-card-actions>
        <v-spacer/>
        <v-btn variant="text" @click="close">Close</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import api from '@/plugins/axios';

type Profile = {
  id: number;
  characterId: number;
  profileName: string;
  exprText?: string | null;
  poseText?: string | null;
  bgText?: string | null;
  outfitText?: string | null;
  extrasJson?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

const props = defineProps<{
  modelValue: boolean;
  characterId: number | null;
  characterName: string;
}>();
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'changed'): void;
}>();

const model = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
});

const profiles = ref<Profile[]>([]);
const loading = ref(false);

const listHeaders = [
  { title: 'ID', key: 'id', width: 80 },
  { title: 'Name', key: 'profileName' },
  { title: 'Updated', key: 'updatedAt', width: 150 },
  { title: 'Actions', key: 'actions', width: 110 },
];

async function fetchList() {
  if (!props.characterId) { profiles.value = []; return; }
  loading.value = true;
  try {
    const res = await api.get(`/character-profiles/by-character/${props.characterId}`);
    profiles.value = res.data;
  } finally {
    loading.value = false;
  }
}

watch(() => props.characterId, fetchList);
onMounted(fetchList);

// 편집 상태
const current = ref<Profile | null>(null);
const form = reactive<{
  id: number | null;
  profileName: string;
  exprText: string;
  poseText: string;
  bgText: string;
  outfitText: string;
  extrasJson: string;
}>({
  id: null, profileName: '', exprText: '', poseText: '', bgText: '', outfitText: '', extrasJson: ''
});
const activeTab = ref<'expr' | 'pose' | 'bg' | 'outfit' | 'extras'>('expr');
const saving = ref(false);

function selectRow(_: any, { item }: any) { edit(item); }
function edit(p: Profile) {
  current.value = p;
  form.id = p.id;
  form.profileName = p.profileName ?? '';
  form.exprText = p.exprText ?? '';
  form.poseText = p.poseText ?? '';
  form.bgText = p.bgText ?? '';
  form.outfitText = p.outfitText ?? '';
  form.extrasJson = p.extrasJson ?? '';
  activeTab.value = 'expr';
}

function createNew() {
  current.value = { id: 0, characterId: props.characterId!, profileName: '' } as Profile;
  form.id = null;
  form.profileName = '';
  form.exprText = '';
  form.poseText = '';
  form.bgText = '';
  form.outfitText = '';
  form.extrasJson = '';
  activeTab.value = 'expr';
}

function cancelEdit() { current.value = null; }

const jsonValid = computed(() => {
  if (!form.extrasJson?.trim()) return true;
  try { JSON.parse(form.extrasJson); return true; } catch { return false; }
});

async function save() {
  if (!props.characterId) return;
  if (!form.profileName.trim()) return;
  if (!jsonValid.value) return;

  saving.value = true;
  try {
    const payload = {
      characterId: props.characterId,
      profileName: form.profileName,
      exprText: form.exprText || null,
      poseText: form.poseText || null,
      bgText: form.bgText || null,
      outfitText: form.outfitText || null,
      extrasJson: form.extrasJson || null,
    };
    if (form.id) {
      await api.put(`/character-profiles/${form.id}`, payload);
    } else {
      await api.post(`/character-profiles`, payload);
    }
    await fetchList();
    emit('changed');
    // 방금 저장한 항목 다시 선택
    const saved = profiles.value.find(p => p.profileName === payload.profileName);
    if (saved) edit(saved);
  } finally {
    saving.value = false;
  }
}

async function remove(id: number) {
  await api.delete(`/character-profiles/${id}`);
  await fetchList();
  emit('changed');
  if (current.value?.id === id) current.value = null;
}

function close() { model.value = false; }
</script>
