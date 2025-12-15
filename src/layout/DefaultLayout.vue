<script setup>
import { RouterView } from 'vue-router';
import Toast from 'primevue/toast';

import Sidebar from '@/components/Sidebar.vue';
</script>

<template>
    <Toast />
    <div class="flex  bg-[#f1f1f1] dark:bg-[#16213a] font-geist">
        <Sidebar></Sidebar>
        <main class="transition-all grow p-4 pt-4 py-22 shadow-sm">
            <RouterView></RouterView>
        </main>
    </div>
</template>