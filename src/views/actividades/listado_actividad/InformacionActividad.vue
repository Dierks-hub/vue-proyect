<script setup>
import { storeToRefs } from 'pinia';
import { actividadesStore } from '@/stores/actividades';

import FinalizarActividad from './FinalizarActividad.vue';

import { useToast } from 'primevue/usetoast';
const toast = useToast();

import { useConfirm } from "primevue/useconfirm";
const confirm = useConfirm();

const actividadStore = actividadesStore()
const { asistencia } = storeToRefs(actividadStore)

const props = defineProps({ detalle: { type: Object } })

const finalizarActividad = () => {
    if (asistencia.value.length === 0) {
        toast.add({
            severity: 'warn',
            summary: 'Asistencia pendiente',
            detail: 'Debes registrar la asistencia antes de poder finalizar la actividad.',
            life: 4000
        })
        return
    }
    confirm.require({
        group: 'finalizar-actividad',
        message: 'Al cerrar la actividad, esta se registrará como finalizada. ¿Confirma que desea finalizar la actividad?',
        header: 'Finalizar actividad',
        accept: async () => {
            try {
                const response = await actividadStore.closeActivity(props.detalle.ACTIVIDAD_ID)
                if (response.status === 200) {
                    await actividadStore.getActivity(props.detalle.ACTIVIDAD_ID)
                    toast.add({
                        severity: 'success',
                        summary: 'Finalizada con éxito.',
                        detail: `${response.data?.message}`,
                        life: 4000
                    });
                }
            } catch (error) {
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: error.response?.data?.message || 'No se pudo finalizar la actividad.',
                    life: 4000
                });
            }
        },
    });
}

</script>

<template>
    <Card :class="props.detalle.HABILIDAD_ID ? 'col-span-1' : 'col-span-2'">
        <template #title>
            <div class="flex flex-col items-center xl:flex-row xl:justify-between">
                <div class="flex flex-col items-center xl:items-start">
                    <div class="flex items-center xl:items-start gap-2">
                        <span class="text-lg xl:text-xl">{{ detalle.TIPO }}</span>
                        <Tag :value="detalle.ESTADO" class="text-xs xl:text-sm">
                        </Tag>
                    </div>
                    <span class="text-sm xl:text-sm">
                        <i class="pi pi-calendar-times"></i>
                        Registro de actividad: {{ detalle.FECHA_REGISTRO }}
                    </span>
                </div>
                <div v-if="detalle.LINK_ENCUESTA" class="flex flex-col justify-center">
                    <Button as="a" :href="detalle.LINK_ENCUESTA" target="_blank" severity="secondary" label="Encuesta"
                        icon="pi pi-address-book">
                    </Button>
                </div>
            </div>
        </template>
        <template #content>
            <div class="grid grid-cols-1 items-start gap-2 mt-6 mb-4">
                <div :class="[detalle.INDICADORES ? 'flex flex-col' : 'grid-cols-2', 'xl:grid :xlgrid-cols-2 gap-2']">
                    <div v-if="detalle.HABILIDAD" class="flex items-center gap-2">
                        <i class="pi pi-star"></i>
                        <span class="font-semibold text-gray-600">Habilidad:</span>
                        <Tag :value="detalle.HABILIDAD" severity="secondary" class="text-sm"></Tag>
                    </div>

                    <div class="flex items-center gap-2">
                        <i class="pi pi-calendar"></i>
                        <span class="font-semibold text-gray-600">Fecha de actividad:</span>
                        <span class="">{{ detalle.HORARIO_INICIO?.split?.(' ')?.[0] ?? '-' }}</span>
                    </div>

                    <div class="flex items-center gap-2">
                        <i class="pi pi-clock"></i>
                        <span class="font-semibold text-gray-600">Hora de inicio:</span>
                        <span class="">{{ detalle.HORARIO_INICIO?.split?.(' ')?.[1] ?? '-' }}</span>
                    </div>

                    <div class="flex items-center gap-2">
                        <i class="pi pi-clock"></i>
                        <span class="font-semibold text-gray-600">Hora de termino:</span>
                        <span class="">{{ detalle.HORARIO_TERMINO?.split?.(' ')?.[1] ?? '-' }}</span>
                    </div>

                    <div class="flex items-center gap-2">
                        <i class="pi pi-hourglass"></i>
                        <span class="font-semibold text-gray-600">Hrs. pedagogicas:</span>
                        <span class="">{{ detalle.HORAS_PEDAGOGICAS }}</span>
                    </div>
                </div>
            </div>
            <hr class="text-gray-200 my-2" />
            <div class="grid grid-cols-1 gap-4">
                <div class="flex flex-col">
                    <span class="font-bold">
                        <i class="pi pi-book"></i>
                        Descripción</span>
                    <Textarea disabled variant="filled" v-model="detalle.DESCRIPCION" rows="8"
                        class="w-full max-h-40 text-sm xl:text-lg" style="resize: none" readonly />
                </div>
            </div>
        </template>
        <template v-if="props.detalle.ESTADO_ID === '1'" #footer>
            <div class="flex justify-end mt-2">
                <Button severity="danger" label="Finalizar Actividad" icon="pi pi-lock"
                    @click="finalizarActividad"></Button>
            </div>
        </template>
    </Card>
    <FinalizarActividad></FinalizarActividad>
</template>