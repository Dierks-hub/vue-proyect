<script setup>

import EditorComentarioActividad from './EditorComentarioActividad.vue';
import ListadoComentariosActividad from './ListadoComentariosActividad.vue';

const props = defineProps({ actividad: String })


</script>

<template>
    <Card class="col-span-2">
        <template #title>
            <i class="pi pi-comments me-2"></i>
            <span>Comentarios</span>
        </template>
        <template #content>
            <EditorComentarioActividad :actividad="props.actividad"></EditorComentarioActividad>
            <hr class="my-4 text-gray-300 dark:text-gray-600">
            <ListadoComentariosActividad :actividad="props.actividad"></ListadoComentariosActividad>
        </template>
    </Card>
</template>