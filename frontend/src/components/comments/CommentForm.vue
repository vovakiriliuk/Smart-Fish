<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { NButton } from 'naive-ui';
import { routes } from '../../routes/routes';

const MAX_CHAR_COUNT = 1000;

const props = withDefaults(
  defineProps<{
    postId?: string;
    parentId?: string | null;
    initialText?: string;
    placeholder?: string;
    submitButtonText?: string;
    showCancel?: boolean;
    autoFocus?: boolean;
    loading?: boolean;
  }>(),
  {
    parentId: null,
    initialText: '',
    placeholder: 'Напишіть коментар...',
    submitButtonText: 'Надіслати',
    showCancel: false,
    autoFocus: false,
    loading: false,
  }
);

const emit = defineEmits<{
  (e: 'submit', text: string): void;
  (e: 'cancel'): void;
}>();

const router = useRouter();
const route = useRoute();

const text = ref(props.initialText);
const localLoading = ref(false);
const errorMessage = ref<string | null>(null);
const textareaRef = ref<HTMLTextAreaElement | null>(null);

const charCount = computed(() => text.value.length);
const isOverLimit = computed(() => charCount.value > MAX_CHAR_COUNT);
const isLoading = computed(() => props.loading || localLoading.value);

const checkAuth = (): boolean => {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  if (!token || token === 'null' || token === 'undefined') {
    const loginPath = routes.LOGIN || '/login';
    router.push({
      path: loginPath,
      query: { redirect: route.fullPath },
    });
    return false;
  }
  return true;
};

const handleFocus = () => {
  if (!checkAuth()) {
    textareaRef.value?.blur();
  }
};

const handleInput = () => {
  if (errorMessage.value) {
    errorMessage.value = null;
  }
};

const handleSubmit = async () => {
  if (!checkAuth()) return;

  const trimmed = text.value.trim();

  if (!trimmed) {
    errorMessage.value = 'Коментар не може бути порожнім';
    return;
  }

  if (trimmed.length > MAX_CHAR_COUNT) {
    errorMessage.value = `Максимальна довжина ${MAX_CHAR_COUNT} символів`;
    return;
  }

  errorMessage.value = null;
  localLoading.value = true;

  try {
    emit('submit', trimmed);
    if (!props.initialText) {
      text.value = '';
    }
  } catch (err: any) {
    errorMessage.value = err.response?.data?.message || 'Не вдалося надіслати коментар';
  } finally {
    localLoading.value = false;
  }
};

const handleCancel = () => {
  text.value = props.initialText;
  errorMessage.value = null;
  emit('cancel');
};

onMounted(() => {
  if (props.autoFocus) {
    nextTick(() => {
      textareaRef.value?.focus();
    });
  }
});
</script>

<template>
  <form @submit.prevent="handleSubmit" class="w-full">
    <div
      class="border rounded-xl transition-all duration-200 bg-bg-tertiary"
      :class="[
        errorMessage
          ? 'border-red-500/80 focus-within:border-red-500'
          : 'border-border focus-within:border-accent/80 focus-within:ring-1 focus-within:ring-accent/40',
        isLoading ? 'opacity-60 pointer-events-none' : ''
      ]"
    >
      <div class="p-3.5">
        <textarea
          ref="textareaRef"
          v-model="text"
          :placeholder="placeholder"
          :disabled="isLoading"
          :maxlength="MAX_CHAR_COUNT"
          rows="3"
          @focus="handleFocus"
          @input="handleInput"
          class="w-full bg-transparent text-text-primary text-[15px] placeholder-text-muted focus:outline-none resize-y min-h-[70px] max-h-[300px] leading-relaxed"
        ></textarea>
      </div>

      <div class="flex items-center justify-between px-3.5 py-2.5 border-t border-border/50 bg-bg-secondary/40 rounded-b-xl gap-2">
        <div class="flex items-center gap-2">
          <span
            class="text-xs font-mono font-medium"
            :class="[
              isOverLimit
                ? 'text-red-500 font-bold'
                : charCount > 900
                  ? 'text-yellow-500'
                  : 'text-text-muted'
            ]"
          >
            {{ charCount }} / {{ MAX_CHAR_COUNT }}
          </span>
          <span v-if="errorMessage" class="text-xs text-red-400 font-medium ml-2">
            {{ errorMessage }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <n-button
            v-if="showCancel"
            size="small"
            quaternary
            type="default"
            :disabled="isLoading"
            @click="handleCancel"
          >
            Скасувати
          </n-button>

          <n-button
            type="primary"
            size="small"
            attr-type="submit"
            :loading="isLoading"
            :disabled="isLoading || text.trim().length === 0 || isOverLimit"
            class="font-medium px-4"
          >
            {{ submitButtonText }}
          </n-button>
        </div>
      </div>
    </div>
  </form>
</template>
