<script setup>
defineOptions({
    name: 'ListadoActividades'
})

import { ref, watch } from 'vue';
import SelectGeneralidades from '@/components/SelectGeneralidades.vue';
import { storeToRefs } from 'pinia';
import router from '@/router';

import { cursosStore } from '@/stores/cursos';
import { actividadesStore } from '@/stores/actividades';
import { getEstadoUi } from '@/composables/useEstados';

const actividadStore = actividadesStore()
const { actividades } = storeToRefs(actividadStore)

const cursoStore = cursosStore()
const { cursos } = storeToRefs(cursoStore)

const institucionSelected = ref(null)
const cursoSelected = ref(null)

watch(institucionSelected, async (newValue) => {
    if (newValue) {
        await cursoStore.getCurso(newValue)
    }
})

watch(cursoSelected, async (newValue) => {
    if (newValue) {
        await actividadStore.getCursoActivities(newValue)
    }
});

const verDetalle = (idActividad) => {
    router.push({
        name: 'actividades-detalles',
        params: { idActividad }
    })
}

</script>

<template>
    <section>
        <Card>
            <template #content>
                <div class="flex gap-2">
                    <div class="flex flex-col gap-2">
                        <span>Institución</span>
                        <SelectGeneralidades v-model="institucionSelected" type="instituciones" />
                    </div>
                    <div class="flex flex-col gap-2">
                        <span>Curso</span>
                        <Select v-model="cursoSelected" variant="filled" :options="cursos" optionLabel="DESCRIPCION"
                            optionValue="CURSO_ID" placeholder="Seleccione Curso"
                            :disabled="!institucionSelected"></Select>
                    </div>
                </div>
                <div v-if="actividades.length === 0"
                    class="mt-4 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center py-10 text-gray-500 space-y-2 rounded-xl bg-[#FAFAFA] dark:bg-gray-800">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                        class="icon icon-tabler icons-tabler-outline icon-tabler-database-off">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                        <path
                            d="M12.983 8.978c3.955 -.182 7.017 -1.446 7.017 -2.978c0 -1.657 -3.582 -3 -8 -3c-1.661 0 -3.204 .19 -4.483 .515m-2.783 1.228c-.471 .382 -.734 .808 -.734 1.257c0 1.22 1.944 2.271 4.734 2.74" />
                        <path
                            d="M4 6v6c0 1.657 3.582 3 8 3c.986 0 1.93 -.067 2.802 -.19m3.187 -.82c1.251 -.53 2.011 -1.228 2.011 -1.99v-6" />
                        <path d="M4 12v6c0 1.657 3.582 3 8 3c3.217 0 5.991 -.712 7.261 -1.74m.739 -3.26v-4" />
                        <path d="M3 3l18 18" />
                    </svg>
                    <p class="text-lg">Aún no hay actividades registradas.</p>
                    <p class="text-sm">
                        Cuando agregues una, aparecerá aquí. También puedes pedir que la coordinen por ti.
                    </p>
                </div>
                <div v-else class="grid grid-cols-3 gap-4 mt-4 h-full">
                    <div v-for="(actividad, index) in actividades" :key="index">
                        <Card class="h-full flex flex-col border border-gray-300 dark:border-gray-600">
                            <template #title>
                                <div class="flex items-center justify-between">
                                    <span class="font-bold text-sm xl:text-lg truncate">{{ actividad.TIPO }}</span>
                                    <Button v-tooltip.top="'Ver detalle'" severity="secondary" variant="text"
                                        icon="pi pi-eye" class="p-button-rounded"
                                        @click="verDetalle(actividad.ACTIVIDAD_ID)"></Button>
                                </div>
                                <hr class="text-gray-300 mt-2" />
                            </template>
                            <template #content>
                                <div class="flex flex-1 flex-col gap-2 px-4 mt-4">
                                    <div v-if="actividad.HABILIDAD" class="flex items-center gap-2">
                                        <i class="pi pi-star"></i>
                                        <span class="text-sm font-semibold text-gray-600">Habilidad:</span>
                                        <Tag :value="actividad.HABILIDAD" severity="secondary" class="text-xs"></Tag>
                                    </div>
                                    <div class="flex items-center gap-2">
                                        <i class="pi pi-calendar"></i>
                                        <span class="text-sm font-semibold text-gray-600">Fecha de actividad:</span>
                                        <span class="text-sm">{{ actividad.HORARIO_INICIO.split(' ')[0] }}</span>
                                    </div>
                                    <div class="flex items-center gap-2">
                                        <i class="pi pi-clock"></i>
                                        <span class="text-sm font-semibold text-gray-600">Hora de inicio:</span>
                                        <span class="text-sm">{{ actividad.HORARIO_INICIO.split(' ')[1] }}</span>
                                    </div>
                                    <div class="flex items-center gap-2">
                                        <i class="pi pi-clock"></i>
                                        <span class="text-sm font-semibold text-gray-600">Hora de termino:</span>
                                        <span class="text-sm">{{ actividad.HORARIO_TERMINO.split(' ')[1] }}</span>
                                    </div>
                                </div>
                                <div class="mt-auto flex justify-end items-center px-4 pb-2 self-end">
                                    <Tag :value="actividad.ESTADO" v-bind="getEstadoUi(actividad.ESTADO_ID)" />
                                </div>
                            </template>
                        </Card>
                    </div>
                </div>
            </template>
        </Card>
    </section>
</template>