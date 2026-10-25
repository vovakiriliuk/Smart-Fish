<script setup lang="ts">
import { onMounted } from 'vue'
import { NButton } from 'naive-ui'
import { useRouter } from 'vue-router'
import { routes } from '../routes/routes'
import { useFeed } from '../composables/useFeed'
import PostCard from '../components/PostCard.vue'

const router = useRouter()
const { posts, loading, error, nextCursor, fetchFeed } = useFeed()

onMounted(async () => {
  await fetchFeed()
  
  if (posts.value.length === 0) {
    posts.value.push({
      id: 'mock-123',
      authorId: 'test-user',
      authorName: 'Іван Рибалка',
      title: 'Трофейна щука',
      description: 'Тестуємо відображення лайків.',
      locationName: 'Озеро Світязь',
      isLocationHidden: false,
      likesCount: 10,
      likedByMe: false,
      commentsCount: 3,
      tags: ['тест'],
      images: [],
      createdAt: new Date().toISOString()
    } as any)
  }
})

const navigateToLogin = () => {
  router.push(routes.LOGIN)
}

const navigateToRegister = () => {
  router.push(routes.REGISTER)
}

const handlePostUpdate = (index: number, updatedPost: any) => {
  posts.value[index] = updatedPost
}
</script>

<template>
  <main class="relative min-h-screen overflow-hidden bg-bg-primary text-text-primary">
    <div class="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-accent/20 blur-[120px]"></div>
    <div class="pointer-events-none absolute top-1/3 -right-20 h-96 w-96 rounded-full bg-accent-2/15 blur-[100px]"></div>

    <section class="relative mx-auto max-w-4xl px-6 pt-16 pb-16 text-center lg:pt-24 lg:pb-20">
      <div class="mb-3 flex items-center justify-center gap-3 sm:gap-5">
        <i class="fa-solid fa-fish-fins text-5xl sm:text-7xl lg:text-8xl bg-gradient-to-r from-accent via-accent-2 to-teal-300 bg-clip-text text-transparent drop-shadow-lg leading-none"></i>
        <h1 class="text-5xl font-extrabold bg-gradient-to-r from-accent via-accent-2 to-teal-300 bg-clip-text text-transparent sm:text-7xl lg:text-8xl leading-none">
          Smartfish
        </h1>
      </div>

      <p class="mb-6 text-xl font-semibold text-text-primary sm:text-2xl lg:text-3xl">
        Ласкаво просимо!
      </p>

      <p class="mx-auto mb-10 max-w-2xl text-base leading-relaxed tracking-wide text-text-secondary sm:text-xl" style="font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 400;">
        Соціальна платформа для любителів рибалки. Діліться уловами, відмічайте секретні місця на карті та спілкуйтеся з рибалками по всій Україні.
      </p>

      <div class="mb-14 flex flex-wrap justify-center gap-4">
        <n-button type="primary" size="large" class="px-8 font-semibold" @click="navigateToRegister">
          Приєднатися
        </n-button>
        <n-button size="large" class="px-8 font-semibold" @click="navigateToLogin">
          Увійти
        </n-button>
      </div>

      <div class="mx-auto grid max-w-2xl grid-cols-1 gap-4 rounded-2xl border border-border bg-bg-secondary/60 p-6 backdrop-blur-sm sm:grid-cols-3 sm:gap-6">
        <div class="flex flex-col items-center justify-center">
          <div class="mb-1 flex items-center gap-2 text-accent">
            <i class="fa-solid fa-users text-sm"></i>
            <span class="text-2xl font-extrabold text-text-primary sm:text-3xl">1,200+</span>
          </div>
          <p class="text-xs text-text-secondary" style="font-family: 'Plus Jakarta Sans', sans-serif;">Активних рибалок</p>
        </div>

        <div class="flex flex-col items-center justify-center border-t border-border/60 pt-4 sm:border-t-0 sm:border-x sm:border-border/60 sm:px-4 sm:pt-0">
          <div class="mb-1 flex items-center gap-2 text-accent-2">
            <i class="fa-solid fa-map-location-dot text-sm"></i>
            <span class="text-2xl font-extrabold text-text-primary sm:text-3xl">4,500+</span>
          </div>
          <p class="text-xs text-text-secondary" style="font-family: 'Plus Jakarta Sans', sans-serif;">Точок на карті</p>
        </div>

        <div class="flex flex-col items-center justify-center border-t border-border/60 pt-4 sm:border-t-0 sm:pt-0">
          <div class="mb-1 flex items-center gap-2 text-teal-400">
            <i class="fa-solid fa-fish text-sm"></i>
            <span class="text-2xl font-extrabold text-text-primary sm:text-3xl">12,800+</span>
          </div>
          <p class="text-xs text-text-secondary" style="font-family: 'Plus Jakarta Sans', sans-serif;">Зафіксованих уловів</p>
        </div>
      </div>
    </section>

    <section class="relative mx-auto max-w-6xl px-6 pb-24">
      <div class="mb-14 text-center">
        <h2 class="text-3xl font-bold sm:text-4xl">Можливості платформи</h2>
        <p class="mt-3 text-text-secondary" style="font-family: 'Plus Jakarta Sans', sans-serif;">Усі необхідні інструменти в одному місці</p>
      </div>

      <div class="grid gap-8 md:grid-cols-3">
        <div class="rounded-2xl border border-border bg-bg-secondary p-8 transition hover:-translate-y-1 hover:border-accent/60">
          <div class="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
            <i class="fa-solid fa-trophy text-2xl"></i>
          </div>
          <h3 class="mb-3 text-xl font-bold">Діліться уловами</h3>
          <p class="text-sm leading-relaxed text-text-secondary" style="font-family: 'Plus Jakarta Sans', sans-serif;">Публікуйте фотографії, вагу, наживку та деталі ваших успішних виловів у загальній спільноті.</p>
        </div>

        <div class="rounded-2xl border border-border bg-bg-secondary p-8 transition hover:-translate-y-1 hover:border-accent/60">
          <div class="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
            <i class="fa-solid fa-map-location-dot text-2xl"></i>
          </div>
          <h3 class="mb-3 text-xl font-bold">Інтерактивна карта</h3>
          <p class="text-sm leading-relaxed text-text-secondary" style="font-family: 'Plus Jakarta Sans', sans-serif;">Відмічайте локації вилову на карті. Залишайте точки публічними або приховуйте свої приватні місця.</p>
        </div>

        <div class="rounded-2xl border border-border bg-bg-secondary p-8 transition hover:-translate-y-1 hover:border-accent/60">
          <div class="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
            <i class="fa-solid fa-users text-2xl"></i>
          </div>
          <h3 class="mb-3 text-xl font-bold">Спільнота рибалок</h3>
          <p class="text-sm leading-relaxed text-text-secondary" style="font-family: 'Plus Jakarta Sans', sans-serif;">Обговорюйте снасті, залишайте коментарі, ставте вподобайки та підписуйтесь на інших рибалок.</p>
        </div>
      </div>
    </section>

    <section class="relative mx-auto max-w-2xl px-6 pb-24">
      <div class="mb-10 text-center">
        <h2 class="text-3xl font-bold sm:text-4xl">Популярні улови</h2>
      </div>

      <div v-if="error" class="mb-6 rounded-xl bg-red-500/10 p-4 text-center text-red-500">
        {{ error }}
      </div>

      <div class="flex flex-col gap-6">
        <PostCard 
          v-for="(post, index) in posts" 
          :key="post.id" 
          :post="post" 
          @update:post="handlePostUpdate(index, $event)"
        />
      </div>

      <div v-if="loading" class="mt-8 flex justify-center text-text-secondary">
        Завантаження уловів...
      </div>

      <div v-else-if="nextCursor" class="mt-8 flex justify-center">
        <n-button @click="fetchFeed(nextCursor)">Завантажити ще</n-button>
      </div>
      
      <div v-else-if="posts.length === 0 && !loading" class="mt-8 text-center text-text-secondary">
        Поки що немає уловів.
      </div>
    </section>
  </main>
</template>