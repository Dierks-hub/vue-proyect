<script setup>
import { ref, computed, watch, defineAsyncComponent } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';

import { usePermissions } from '@/composables/usePermissions';
import { PERM } from '@/permission/permissionKeys';

import InformacionActividad from './InformacionActividad.vue';
import TablaAsistenciaActividad from './TablaAsistenciaActividad.vue';
import ArchivosActividad from './ArchivosActividad.vue';
import ComentariosActividades from './ComentariosActividades.vue';

import { actividadesStore } from '@/stores/actividades';
const actividadStore = actividadesStore()
const { actividadDetalle, asistencia } = storeToRefs(actividadStore)

const router = useRouter()
const { can } = usePermissions()

const asistenciaCargada = ref(false)

const volverAtras = () => {
    router.back()
}

const props = defineProps({
    idActividad: {
        type: String,
        required: true
    }
})

watch(() => props.idActividad, async (newId) => {
    if (newId) {
        asistenciaCargada.value = false
        await actividadStore.getActivity(newId)
        await actividadStore.getActivityAttendance(newId)

        asistenciaCargada.value = true
    }
}, { immediate: true })

const hayAsistencia = computed(() => {
    const data = asistencia.value
    if (Array.isArray(data)) {
        return data.length > 0
    }
    return !!data
})

const TablaIntegrantesActividad = defineAsyncComponent(() => import('@/views/actividades/listado_actividad/TablaIntegrantesActividad.vue'))
const tienePautaObservacion = computed(() => {
    return can(PERM.PAUTA_OBVSERVACIONES_VER) && !!actividadDetalle.value?.HABILIDAD_ID
})
const PautaObservacion = defineAsyncComponent(() => import('@/views/actividades/listado_actividad/PautaObservacion.vue'))

</script>

<template>
    <Button severity="help" label="Volver atras" icon="pi pi-arrow-left" @click="volverAtras"></Button>

    <div class="grid grid-cols-2 gap-4 mt-4">
        <InformacionActividad v-if="actividadDetalle" :detalle="actividadDetalle"></InformacionActividad>
        <PautaObservacion v-if="tienePautaObservacion" :detalle="actividadDetalle">
        </PautaObservacion>
        <TablaIntegrantesActividad v-if="asistenciaCargada && !hayAsistencia" :detalle="actividadDetalle">
        </TablaIntegrantesActividad>
        <TablaAsistenciaActividad v-if="asistenciaCargada && hayAsistencia" :asistencia="asistencia"
            :detalle="actividadDetalle">
        </TablaAsistenciaActividad>
        <ArchivosActividad :actividad="props.idActividad"></ArchivosActividad>
        <ComentariosActividades :actividad="props.idActividad"></ComentariosActividades>
    </div>

</template>