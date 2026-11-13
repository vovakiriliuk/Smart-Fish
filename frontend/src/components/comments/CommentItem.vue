<script setup lang="ts">
import { ref, computed, inject } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import type { CommentItemType, CommentsContext } from '../../types/comment';
import { COMMENTS_CONTEXT_KEY } from '../../types/comment';
import { formatCommentDate } from '../../utils/date';
import { routes } from '../../routes/routes';
import CommentForm from './CommentForm.vue';
import CommentTree from './CommentTree.vue';

const props = defineProps<{
  comment: CommentItemType;
  depth?: number;
}>();

const router = useRouter();
const route = useRoute();
const context = inject<CommentsContext>(COMMENTS_CONTEXT_KEY);

const isEditing = ref(false);
const isReplying = ref(false);
const isDeleting = ref(false);
const isLiking = ref(false);

const effectiveDepth = computed(() => {
  if (typeof props.comment.depth === 'number') return props.comment.depth;
  if (typeof props.depth === 'number') return props.depth;
  return 0;
});

const canReply = computed(() => effectiveDepth.value < 3);

const authorUsername = computed(() => props.comment.author?.username || 'user');
const authorDisplayName = computed(
  () => props.comment.author?.displayName || props.comment.author?.username || 'Користувач'
);
const authorAvatar = computed(() => props.comment.author?.avatarUrl || null);
const authorInitial = computed(() => (authorDisplayName.value[0] || 'U').toUpperCase());

const formattedDate = computed(() => formatCommentDate(props.comment.createdAt));
const isEdited = computed(() => {
  if (!props.comment.updatedAt || !props.comment.createdAt) return false;
  return new Date(props.comment.updatedAt).getTime() - new Date(props.comment.createdAt).getTime() > 1000;
});

const canUserEdit = computed(() => context?.canEdit?.(props.comment) ?? false);
const canUserDelete = computed(() => context?.canDelete?.(props.comment) ?? false);

const checkAuth = (): boolean => {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token');
  if (!token || token === 'null' || token === 'undefined') {
    router.push({
      path: routes.LOGIN || '/login',
      query: { redirect: route.fullPath },
    });
    return false;
  }
  return true;
};

const handleLike = async () => {
  if (!checkAuth()) return;
  if (isLiking.value) return;

  isLiking.value = true;
  try {
    if (context?.toggleLike) {
      await context.toggleLike(props.comment);
    }
  } catch (err) {
    console.error('Failed to toggle like on comment:', err);
  } finally {
    isLiking.value = false;
  }
};

const toggleReply = () => {
  if (!checkAuth()) return;
  isReplying.value = !isReplying.value;
  if (isReplying.value) {
    isEditing.value = false;
  }
};

const startEdit = () => {
  isEditing.value = true;
  isReplying.value = false;
};

const handleEditSubmit = async (newText: string) => {
  if (!context?.updateComment) return;
  try {
    await context.updateComment(props.comment._id, newText);
    isEditing.value = false;
  } catch (err: any) {
    alert(err.response?.data?.message || 'Не вдалося оновити коментар');
  }
};

const handleReplySubmit = async (replyText: string) => {
  if (!context?.addComment) return;
  try {
    await context.addComment(replyText, props.comment._id);
    isReplying.value = false;
  } catch (err: any) {
    alert(err.response?.data?.message || 'Не вдалося надіслати відповідь');
  }
};

const handleDelete = async () => {
  if (isDeleting.value) return;
  const confirmed = window.confirm(
    'Ви дійсно хочете видалити цей коментар? Усі відповіді також будуть видалені.'
  );
  if (!confirmed) return;

  isDeleting.value = true;
  try {
    if (context?.deleteComment) {
      await context.deleteComment(props.comment._id);
    }
  } catch (err: any) {
    alert(err.response?.data?.message || 'Не вдалося видалити коментар');
  } finally {
    isDeleting.value = false;
  }
};
</script>

<template>
  <div class="comment-node group/comment text-text-primary">
    <div class="flex gap-3 items-start">
      <router-link
        :to="`/profile/${authorUsername}`"
        class="shrink-0 transition-opacity hover:opacity-80"
      >
        <img
          v-if="authorAvatar"
          :src="authorAvatar"
          :alt="authorDisplayName"
          class="w-9 h-9 rounded-full object-cover border border-border"
        />
        <div
          v-else
          class="w-9 h-9 rounded-full bg-linear-to-br from-accent to-accent-2 flex items-center justify-center font-bold text-bg-primary text-sm shadow-sm"
        >
          {{ authorInitial }}
        </div>
      </router-link>

      <div class="flex-1 min-w-0">
        <div class="bg-bg-tertiary/60 border border-border/80 rounded-2xl p-3.5 shadow-sm">
          <div class="flex items-center justify-between gap-2 mb-1">
            <div class="flex items-center gap-2 flex-wrap min-w-0">
              <router-link
                :to="`/profile/${authorUsername}`"
                class="font-semibold text-sm hover:text-accent transition truncate"
              >
                {{ authorDisplayName }}
              </router-link>
              <span class="text-xs text-text-muted truncate">@{{ authorUsername }}</span>
              <span v-if="formattedDate" class="text-xs text-text-muted">
                • {{ formattedDate }}
              </span>
              <span v-if="isEdited" class="text-[11px] text-text-muted italic">
                (відредаговано)
              </span>
            </div>

            <div v-if="canUserEdit || canUserDelete" class="flex items-center gap-1 shrink-0">
              <button
                v-if="canUserEdit && !isEditing"
                type="button"
                @click="startEdit"
                class="p-1 text-xs text-text-muted hover:text-accent transition cursor-pointer"
                title="Редагувати"
              >
                <i class="fa-solid fa-pen text-xs"></i>
              </button>
              <button
                v-if="canUserDelete"
                type="button"
                @click="handleDelete"
                :disabled="isDeleting"
                class="p-1 text-xs text-text-muted hover:text-red-400 transition cursor-pointer disabled:opacity-50"
                title="Видалити"
              >
                <i class="fa-solid fa-trash text-xs"></i>
              </button>
            </div>
          </div>

          <div v-if="isEditing" class="mt-2">
            <CommentForm
              :initialText="comment.text"
              placeholder="Редагувати коментар..."
              submitButtonText="Зберегти"
              :showCancel="true"
              :autoFocus="true"
              @submit="handleEditSubmit"
              @cancel="isEditing = false"
            />
          </div>

          <p
            v-else
            class="text-[14px] leading-relaxed whitespace-pre-wrap break-words text-text-primary"
          >
            {{ comment.text }}
          </p>
        </div>

        <div class="flex items-center gap-4 mt-1.5 ml-2 text-xs text-text-muted">
          <button
            type="button"
            @click="handleLike"
            :disabled="isLiking"
            class="flex items-center gap-1.5 py-1 px-1.5 rounded transition cursor-pointer hover:text-red-400 disabled:opacity-50"
            :class="comment.likedByMe ? 'text-red-500 font-semibold' : 'text-text-muted'"
            title="Подобається"
          >
            <i :class="comment.likedByMe ? 'fa-solid fa-heart' : 'fa-regular fa-heart'"></i>
            <span>{{ comment.likesCount || 0 }}</span>
          </button>

          <button
            v-if="canReply"
            type="button"
            @click="toggleReply"
            class="flex items-center gap-1.5 py-1 px-1.5 rounded transition cursor-pointer hover:text-accent"
          >
            <i class="fa-solid fa-reply text-[11px]"></i>
            <span>{{ isReplying ? 'Скасувати відповідь' : 'Відповісти' }}</span>
          </button>
        </div>

        <div v-if="isReplying && canReply" class="mt-3 pl-1">
          <CommentForm
            :parentId="comment._id"
            :placeholder="`Відповісти @${authorUsername}...`"
            submitButtonText="Відповісти"
            :showCancel="true"
            :autoFocus="true"
            @submit="handleReplySubmit"
            @cancel="isReplying = false"
          />
        </div>

        <div
          v-if="comment.replies && comment.replies.length > 0"
          class="mt-3 pl-3 sm:pl-5 border-l-2 border-border/60 space-y-3"
        >
          <CommentTree :comments="comment.replies" :depth="effectiveDepth + 1" />
        </div>
      </div>
    </div>
  </div>
</template>
