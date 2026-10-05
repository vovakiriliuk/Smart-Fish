<script setup>
import Navbar from './Navbar.vue';
</script>

<template>
    <header class="bg-bg-secondary opacity-60 h-[100px] flex items-center justify-between">
       <router-link to="/" class="flex items-center gap-2">
            <img class="rounded-[50%] h-20 w-20" src="../assets/logo-fish.jpg" alt="Logo" />
            <p class="text-text-accent text-2xl"><font color="#22c55e">Smart</font>Fish</p>
       </router-link>

       <Navbar class="pr-10"/>
    </header>
</template>