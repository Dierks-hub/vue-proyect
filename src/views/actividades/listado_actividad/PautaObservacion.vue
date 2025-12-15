<script setup>
import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';

import { useGeneralidadesStore } from '@/stores/generalidades';
import { actividadesStore } from '@/stores/actividades';

import { useToast } from 'primevue/usetoast';
const toast = useToast();

const props = defineProps({ detalle: { type: Object } })

const actividadStore = actividadesStore()
const useGeneralidad = useGeneralidadesStore()

const { indicadores } = storeToRefs(useGeneralidad)
const { indicadoresAct } = storeToRefs(actividadStore)

watch(() => props.detalle, async (newValue) => {
    if (newValue) {
        // Si tiene habilidades se carga los indicadores para las habilidades
        if (newValue.HABILIDAD_ID) await useGeneralidad.indicadoresGeneralidades(parseInt(newValue.HABILIDAD_ID))
        await actividadStore.getIndicadores(newValue.ACTIVIDAD_ID)
    }
}, { immediate: true })

const indicadoresConValor = computed(() => {
    if (!indicadores.value?.length) return []

    return indicadores.value.map((ind) => {
        const act = indicadoresAct.value?.find(
            (a) => a.INDICADOR_ID === ind.INDICADOR_ID,
        )

        return {
            ...ind,
            FRECUENCIA: act ? Number(act.FRECUENCIA) : 0,
            INDICADORES_ACTIVIDAD_ID: act ? act.INDICADORES_ACTIVIDAD_ID : null,
        }
    })
})

const registrarIndicador = async ({ values }) => {
    try {
        const aInsertar = []
        const aActualizar = []

        for (const [indicadorId, rawValue] of Object.entries(values)) {
            const frecuencia = Number(rawValue)

            if (!frecuencia) continue

            // Buscar info completa del indicador (incluye INDICADORES_ACTIVIDAD_ID)
            const indicadorInfo = indicadoresConValor.value.find(
                (i) => String(i.INDICADOR_ID) === String(indicadorId),
            )

            if (indicadorInfo && indicadorInfo.INDICADORES_ACTIVIDAD_ID) {
                /** 
                 * !Sacar gestionador desde aca para que sea gestionado desde el backend
                  */
                aActualizar.push({
                    actividad: props.detalle.ACTIVIDAD_ID,
                    indicador_actividad: Number(indicadorInfo.INDICADORES_ACTIVIDAD_ID),
                    frecuencia,
                    gestionador: '1',
                })
            } else {

                aInsertar.push({
                    actividad: Number(props.detalle.ACTIVIDAD_ID),
                    indicador: Number(indicadorId),
                    frecuencia,
                    gestionador: '1',
                })
            }
        }
        if (aInsertar.length) {

            const response = await actividadStore.insertIndicadores(aInsertar)
            if (response.status === 200) {
                toast.add({ severity: 'success', summary: 'Agregado con éxito.', detail: `${response.data?.message}`, life: 4000 })
            }
        }
        if (aActualizar.length) {
            const response = await actividadStore.updateIndicadores(aActualizar)
            if (response.status === 200) {
                toast.add({ severity: 'success', summary: `Indicador modificado con éxito.`, detail: `${response.data?.message}`, life: 4000 })
            }
        }


        await actividadStore.getIndicadores(props.detalle.ACTIVIDAD_ID)

    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })
    }
}

</script>

<template>
    <Card>
        <template #title>
            <i class="pi pi-clipboard me-2"></i>
            <span>Pauta de observaciones</span>
        </template>
        <template #content>
            <Form @submit="registrarIndicador" v-if="indicadoresConValor.length">
                <div class="flex flex-col justify-between gap-2 h-80 overflow-y-auto my-5 ">
                    <template v-for="indicador in indicadoresConValor" :key="indicador.INDICADOR_ID">
                        <div class="grid grid-cols-[5rem_1fr] items-center gap-2">
                            <FormField :key="`${indicador.INDICADOR_ID}-${indicador.FRECUENCIA}`"
                                :initialValue="indicador.FRECUENCIA || 0">
                                <InputNumber variant="filled" :name="indicador.INDICADOR_ID" class="me-2" mode="decimal"
                                    showButtons :min="0" :max="5" fluid />
                            </FormField>

                            <span class="text-sm xl:text-sm">{{ indicador.INDICADOR }}</span>
                        </div>
                        <hr class="text-gray-200" />
                    </template>
                </div>
                <div class="flex items-center justify-end">
                    <Button type="submit" severity="success" label="Registrar" icon="pi pi-upload" />
                </div>
            </Form>
        </template>
    </Card>
</template>