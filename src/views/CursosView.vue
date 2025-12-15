<script setup>
import { useRoute } from 'vue-router';
import { usePermissions } from '@/composables/usePermissions';
import TablaCursos from './cursos/TablaCursos.vue';

const route = useRoute()
</script>

<template>
    <section>
        <p class="text-2xl mb-4 text-gray-500">{{ route.meta.label }}</p>
        <TablaCursos></TablaCursos>
    </section>
</template>