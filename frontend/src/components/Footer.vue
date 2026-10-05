<script setup>
    import { NLayoutFooter } from 'naive-ui'
    import { menuOptions } from '../constants/menuOptions'
</script>

<template>
    <n-layout-footer>
        <div class="flex flex-col-reverse gap-4 justify-between items-center p-4 md:flex-row-reverse">
            <p class="text-[14px] text-text-secondary">© 2026 Smart Fish. All rights reserved.</p>
            <ul class="grid grid-cols-2 gap-4 md:grid-cols-3" >
                <li 
                    v-for="option in menuOptions" 
                    :key="option.key" 
                    class="hover:text-text-accent transition-colors duration-400 cursor-pointer text-[14px]"
                >
                    <router-link :to="option.key">{{ option.label }}</router-link>
                </li>
            </ul>
        </div>
    </n-layout-footer>
</template>