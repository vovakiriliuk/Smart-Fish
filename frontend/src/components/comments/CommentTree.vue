<script setup lang="ts">
import type { CommentItemType } from '../../types/comment';
import CommentItem from './CommentItem.vue';

withDefaults(
  defineProps<{
    comments: CommentItemType[];
    depth?: number;
  }>(),
  {
    depth: 0,
  }
);
</script>

<template>
  <div class="space-y-4">
    <CommentItem
      v-for="comment in comments"
      :key="comment._id"
      :comment="comment"
      :depth="depth"
    />
  </div>
</template>
