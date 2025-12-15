<script setup>
// Globales
import { useRoute } from 'vue-router';
// Componentes
import TablaInstituciones from './instituciones/TablaInstituciones.vue';
const route = useRoute()
</script>

<template>
    <section class="">
        <p class="text-2xl text-gray-500 mb-4">{{ route.meta.label }}</p>
        <TablaInstituciones></TablaInstituciones>
    </section>
</template>