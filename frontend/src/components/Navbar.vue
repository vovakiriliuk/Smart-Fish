<script setup>
import { useWindowSize } from '@vueuse/core'
import { NButton, NIcon, NDrawer, NDrawerContent, NMenu } from 'naive-ui'
import { MenuOutline } from '@vicons/ionicons5'
import { ref } from 'vue'
import { menuOptions } from '../constants/menuOptions'
import { useAuthStore } from '../stores/auth'

const { width } = useWindowSize();

const isActive = ref(false);
const authStore = useAuthStore();

const burgerLinks = menuOptions.slice(0, 4);

const handleMenuSelect = (key) => {
  console.log(`Selected menu item: ${key}`);
  isActive.value = false; 
};

</script>

<template>
    <nav>
        <div v-if="width > 768" class="flex items-center gap-10">
            <ul class="flex gap-4"> 
                <li 
                    v-for="option in menuOptions.slice(0, 3)" 
                    :key="option.key" 
                    class="hover:text-text-accent transition-colors duration-400 cursor-pointer text-[16px]"
                >
                    <router-link :to="option.key">{{ option.label }}</router-link>
                </li>
                <li
                    v-if="authStore.user?.role === 'admin'"
                    class="hover:text-text-accent transition-colors duration-400 cursor-pointer text-[16px]"
                >
                    <router-link to="/admin">Admin</router-link>
                </li>
            </ul>
            <router-link to='/login' 
                class="bg-bg-accent text-text-primary hover:bg-bg-primary hover:text-text-accent 
                       transition-colors duration-400 py-2 px-4 rounded-md cursor-pointer text-[16px]"
            >
                Login
            </router-link>
        </div>

        <div v-else>
            <n-button quirks type="text" @click="isActive = true" class="burger-btn">
                <template #icon>
                    <n-icon size="24">
                        <menu-outline />
                    </n-icon>
                </template>
            </n-button>

            <n-drawer v-model:show="isActive" :width="280" placement="right">
              <n-drawer-content closable>
                <n-menu 
                  :options="burgerLinks" 
                  @update:value="handleMenuSelect"
                />
              </n-drawer-content>
            </n-drawer>
        </div>
    </nav>
</template>
