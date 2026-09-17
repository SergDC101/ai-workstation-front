<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  NModal, NButton, NSpace, NSelect, NSlider, NUpload, NUploadDragger,
  NIcon, NText, NP, NSpin, NAlert, NScrollbar, NTag, NEmpty, useMessage,
} from 'naive-ui'
import { CloudUploadOutline, DocumentOutline, CloseOutline } from '@vicons/ionicons5'
import type { UploadFileInfo } from 'naive-ui'
import { documentsApi } from '@/api/documents'
import { useDocumentsStore } from '@/stores/documents'
import type { SplitMode } from '@/types/document'

const show = defineModel<boolean>('show', { required: true })

const props = defineProps<{
  sourceUuid: string
}>()

const message = useMessage()
const store = useDocumentsStore()

// ---- Файл ----
const fileList = ref<UploadFileInfo[]>([])
const selectedFile = computed<File | null>(() => fileList.value[0]?.file ?? null)

// ---- Настройки нарезки ----
const splitMode = ref<SplitMode>('none')
const chunkSize = ref(500)
const chunkOverlap = ref(50)

const splitOptions = [
  { label: 'Без нарезки (none)',      value: 'none' },
  { label: 'По страницам (page)',     value: 'page' },
  { label: 'По заголовкам (headers)', value: 'headers' },
  { label: 'По чанкам (chunks)',      value: 'chunks' },
]

// ---- Предпросмотр ----
const previewChunks = ref<string[]>([])
const previewDone = ref(false)     // был успешный check для текущего файла
const previewStale = ref(false)    // настройки изменились после последнего check
const checking = ref(false)
const checkError = ref<string | null>(null)
const saving = ref(false)

// ---- Сброс при открытии ----
watch(show, (val) => {
  if (val) resetAll()
})

function resetAll() {
  fileList.value = []
  splitMode.value = 'none'
  chunkSize.value = 500
  chunkOverlap.value = 50
  previewChunks.value = []
  previewDone.value = false
  previewStale.value = false
  checkError.value = null
}

// При смене настроек — НЕ удаляем превью, а помечаем как устаревшее
watch([splitMode, chunkSize, chunkOverlap], () => {
  if (previewDone.value) previewStale.value = true
})

// ---- Файл ----
function handleFileChange({ fileList: list }: { fileList: UploadFileInfo[] }) {
  fileList.value = list.slice(-1)
  // при смене файла сбрасываем превью полностью — это другой документ
  previewChunks.value = []
  previewDone.value = false
  previewStale.value = false
}

function removeFile() {
  fileList.value = []
  previewChunks.value = []
  previewDone.value = false
  previewStale.value = false
}

// ---- Шаг "Применить" ----
async function handleCheck() {
  if (!selectedFile.value) {
    message.warning('Выберите файл')
    return
  }

  checking.value = true
  checkError.value = null

  try {
    const params = {
      split_mode: splitMode.value,
      ...(splitMode.value === 'chunks' && {
        chunk_size: chunkSize.value,
        chunk_overlap: chunkOverlap.value,
      }),
    }
    previewChunks.value = await documentsApi.checkSplit(selectedFile.value, params)
    previewDone.value = true
    previewStale.value = false
  } catch (e: any) {
    checkError.value = e?.response?.data?.detail ?? 'Не удалось обработать файл'
    previewChunks.value = []
    previewDone.value = false
    previewStale.value = false
  } finally {
    checking.value = false
  }
}

// ---- Шаг "Сохранить" ----
async function handleSave() {
  if (!selectedFile.value) return
  if (!previewDone.value || previewStale.value) {
    message.warning('Обновите предпросмотр перед сохранением')
    return
  }
  saving.value = true
  try {
    const res = await store.upload(props.sourceUuid, selectedFile.value, {
      split_mode: splitMode.value,
      ...(splitMode.value === 'chunks' && {
        chunk_size: chunkSize.value,
        chunk_overlap: chunkOverlap.value,
      }),
    })
    message.success(res.message || 'Документ сохранён')
    show.value = false
  } catch (e: any) {
    message.error(e?.response?.data?.detail ?? 'Не удалось сохранить документ')
  } finally {
    saving.value = false
  }
}

function handleClose() {
  if (saving.value || checking.value) return
  show.value = false
}
</script>

<template>
  <n-modal
    v-model:show="show"
    preset="card"
    title="Создание документа"
    style="max-width: 1100px; width: 95vw;"
    :bordered="false"
    :mask-closable="false"
    :close-on-esc="false"
    @close="handleClose"
  >
    <div class="doc-modal">
      <!-- ==== Верх: загрузка файла ==== -->
      <div class="doc-modal__upload">
        <n-upload
          v-if="fileList.length === 0"
          :file-list="fileList"
          :max="1"
          :default-upload="false"
          accept=".pdf,.docx,.doc,.txt,.md"
          @change="handleFileChange"
        >
          <n-upload-dragger>
            <div class="dragger">
              <n-icon :size="42" color="#6366f1"><CloudUploadOutline /></n-icon>
              <n-text style="margin-top: 8px; font-weight: 600;">
                Перетащите файл сюда или нажмите для выбора
              </n-text>
              <n-p depth="3" style="margin: 6px 0 0; font-size: 12px;">
                PDF, DOCX, TXT, MD — один файл
              </n-p>
            </div>
          </n-upload-dragger>
        </n-upload>

        <!-- Плашка выбранного файла -->
        <div v-else class="file-chip">
          <n-icon :size="20" color="#4f46e5"><DocumentOutline /></n-icon>
          <div class="file-chip__meta">
            <div class="file-chip__name" :title="selectedFile?.name">
              {{ selectedFile?.name }}
            </div>
            <div class="file-chip__size">
              {{ selectedFile ? (selectedFile.size / 1024).toFixed(1) : 0 }} KB
            </div>
          </div>
          <n-button quaternary circle size="small" @click="removeFile">
            <template #icon>
              <n-icon><CloseOutline /></n-icon>
            </template>
          </n-button>
        </div>
      </div>

      <!-- ==== Низ: 2 колонки ==== -->
      <div class="doc-modal__body">
        <!-- Левая: параметры -->
        <div class="doc-modal__params">
          <h4 class="panel-title">Параметры нарезки</h4>

          <div class="field">
            <label class="field-label">Режим нарезки</label>
            <n-select v-model:value="splitMode" :options="splitOptions" />
          </div>

          <template v-if="splitMode === 'chunks'">
            <div class="field">
              <label class="field-label">
                Размер чанка: <b>{{ chunkSize }}</b>
              </label>
              <n-slider v-model:value="chunkSize" :min="100" :max="4000" :step="50" />
            </div>

            <div class="field">
              <label class="field-label">
                Перекрытие: <b>{{ chunkOverlap }}</b>
              </label>
              <n-slider v-model:value="chunkOverlap" :min="0" :max="1000" :step="10" />
            </div>
          </template>

          <n-button
            type="primary"
            block
            :loading="checking"
            :disabled="!selectedFile || checking"
            @click="handleCheck"
          >
            Применить
          </n-button>
        </div>

        <!-- Правая: предпросмотр -->
        <div class="doc-modal__preview">
          <div class="panel-title-row">
            <h4 class="panel-title">Предпросмотр</h4>
            <n-tag v-if="previewDone" type="info" round size="small">
              {{ previewChunks.length }}
              {{ previewChunks.length === 1 ? 'блок' : 'блоков' }}
            </n-tag>
          </div>

          <!-- Предупреждение: настройки изменились -->
          <n-alert
            v-if="previewStale"
            type="warning"
            :bordered="false"
            style="margin-bottom: 8px;"
          >
            Параметры изменились — нажмите «Применить», чтобы обновить предпросмотр
          </n-alert>

          <!-- Ошибка -->
          <n-alert v-if="checkError" type="error" style="margin-bottom: 8px;">
            {{ checkError }}
          </n-alert>

          <!-- Загрузка -->
          <div v-if="checking" class="preview-state">
            <n-spin size="large" />
            <span class="preview-state__text">Обрабатываем файл…</span>
          </div>

          <!-- Пусто -->
          <div v-else-if="!previewDone" class="preview-state">
            <n-empty description="Выберите настройки и нажмите «Применить»">
              <template #icon>
                <n-icon><DocumentOutline /></n-icon>
              </template>
            </n-empty>
          </div>

          <!-- Список блоков -->
          <n-scrollbar v-else style="max-height: 52vh;">
            <div class="chunks" :class="{ 'chunks--stale': previewStale }">
              <div v-for="(chunk, i) in previewChunks" :key="i" class="chunk">
                <div class="chunk__header">
                  <span>Блок #{{ i + 1 }}</span>
                  <span class="chunk__size">{{ chunk.length }} симв.</span>
                </div>
                <div class="chunk__body">{{ chunk }}</div>
              </div>
            </div>
          </n-scrollbar>
        </div>
      </div>
    </div>

    <!-- Футер -->
    <template #footer>
      <n-space justify="end">
        <n-button :disabled="saving || checking" @click="handleClose">
          Отмена
        </n-button>
        <n-button
          type="primary"
          :loading="saving"
          :disabled="!previewDone || previewStale || checking"
          @click="handleSave"
        >
          Сохранить документ
        </n-button>
      </n-space>
    </template>
  </n-modal>
</template>

<style scoped>
.doc-modal {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ==== Загрузка файла ==== */
.doc-modal__upload {
  width: 100%;
}

.dragger {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18px 20px;
}

.file-chip {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #f9fafb;
}

.file-chip__meta {
  flex: 1;
  min-width: 0;
}

.file-chip__name {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-chip__size {
  font-size: 12px;
  color: #6b7280;
}

/* ==== 2 колонки ==== */
.doc-modal__body {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 20px;
  min-height: 360px;
}

.doc-modal__params {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background: #f9fafb;
  border-radius: 12px;
  align-self: start;
}

.doc-modal__preview {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.panel-title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: #111827;
  letter-spacing: -0.01em;
}

.panel-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

/* ==== Предпросмотр ==== */
.preview-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 260px;
  border: 1px dashed #e5e7eb;
  border-radius: 12px;
  background: #fafafa;
}

.preview-state__text {
  font-size: 13px;
  color: #6b7280;
}

.chunks {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-right: 8px;
  transition: opacity 0.15s, filter 0.15s;
}

.chunks--stale {
  opacity: 0.55;
  filter: grayscale(0.15);
  pointer-events: none;
}

.chunk {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
}

.chunk__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  font-size: 12px;
  font-weight: 700;
  color: #374151;
}

.chunk__size {
  font-weight: 400;
  color: #9ca3af;
}

.chunk__body {
  padding: 10px 12px;
  font-size: 13px;
  color: #374151;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 200px;
  overflow-y: auto;
}

/* Адаптив: на узких экранах — в одну колонку */
@media (max-width: 900px) {
  .doc-modal__body {
    grid-template-columns: 1fr;
  }
}
</style>