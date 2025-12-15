<script setup>
import { ref, watch, defineAsyncComponent, computed } from 'vue';

import { usePermissions } from '@/composables/usePermissions';
import { PERM } from '@/permission/permissionKeys';

const { can } = usePermissions()

const props = defineProps({ actividad: { type: String } })

const verSubidaArchivos = computed(() => can(PERM.SUBIDA_ARCHIVOS_VER))
const SubidaArchivosActividad = defineAsyncComponent(() => import('@/views/actividades/listado_actividad/SubidaArchivosActividad.vue'))

const verTablaArchivosSubidos = computed(() => can(PERM.TABLA_ARCHIVOS_SUBIDOS_VER))
const TablaArchivosSubidos = defineAsyncComponent(() => import('@/views/actividades/listado_actividad/TablaArchivosSubidos.vue'))

</script>

<template>
    <Card class="col-span-2">
        <template #title>
            <i class="pi pi-folder-open me-2"></i>
            <span>Archivos de la actividad</span>
        </template>
        <template #content>
            <div class="grid grid-cols-2 gap-4">
                <SubidaArchivosActividad v-if="verSubidaArchivos" :actividad="props.actividad">
                </SubidaArchivosActividad>
                <TablaArchivosSubidos v-if="verTablaArchivosSubidos" :actividad="props.actividad">
                </TablaArchivosSubidos>
            </div>
        </template>
    </Card>
</template>