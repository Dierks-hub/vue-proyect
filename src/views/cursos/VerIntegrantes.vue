<script setup>
import { ref, computed, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { getEstadoUi } from '@/composables/useEstados';

import EliminarIntegrante from './EliminarIntegrante.vue';

import { cursosStore } from '@/stores/cursos';

const cursoStore = cursosStore()
const { integrantes } = storeToRefs(cursoStore)

import { useToast } from 'primevue/usetoast';
const toast = useToast();

import { useConfirm } from "primevue/useconfirm";
const confirm = useConfirm();

const props = defineProps({ modelValue: Boolean, value: { type: Object } })
const emit = defineEmits(['update:modelValue'])
const internalVisible = computed({ get: () => props.modelValue, set: (value) => { emit('update:modelValue', value) } })
const integrantesArray = computed(() => {
    const docentes = integrantes.value?.Docentes || []
    const alumnos = integrantes.value?.Alumnos || []
    return [...docentes, ...alumnos]
})
const dt = ref(null)
const filters = ref(null)

watch(() => props.value, async (newValue) => {
    if (!newValue?.CURSO_ID) return
    await cursoStore.getIntegrantes(newValue.CURSO_ID)
}, { immediate: true })

const removerIntegrante = async (data) => {
    console.log(data)
    confirm.require({
        group: 'eliminar-integrante',
        message: `Si eliminas a ${data.NOMBRES} ${data.PRIMER_APELLIDO} ${data.SEGUNDO_APELLIDO} , ya no formará parte del curso ni aparecerá en los reportes o estadísticas, aunque su registro general se mantendrá en el sistema.`,
        header: '¿Eliminar integrante?',
        accept: async () => {
            try {
                const response = await cursoStore.deleteIntegrante(data.INTEGRANTE_ID)
                console.log(response)
                if (response.status === 200) {
                    toast.add({ severity: 'success', summary: 'Integrante eliminado con éxito.', detail: `El integrante ${data.NOMBRES} ${data.PRIMER_APELLIDO} ${data.SEGUNDO_APELLIDO} fue eliminado con éxito`, life: 4000 })
                    await cursoStore.getIntegrantes(props.value.CURSO_ID)
                }
            } catch (error) {
                toast.add({
                    severity: 'error',
                    summary: 'Ocurrio un error.',
                    detail: 'Intente nuevamente más tarde',
                    life: 3000
                });
            }
        },
    });
}

</script>

<template>
    <Dialog v-model:visible="internalVisible" :draggable="false" modal header="Integrantes de un curso">
        <DataTable ref="dt" :value="integrantesArray" :paginator="true" :rows="9" :filters="filters"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            :rowsPerPageOptions="[9, 25, 50]"
            currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} Instituciones">
            <template #empty>
                <div class="flex flex-col justify-center items-center text-gray-500 h-30 gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                        class="icon icon-tabler icons-tabler-outline icon-tabler-user-question">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                        <path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" />
                        <path d="M6 21v-2a4 4 0 0 1 4 -4h3.5" />
                        <path d="M19 22v.01" />
                        <path d="M19 19a2.003 2.003 0 0 0 .914 -3.782a1.98 1.98 0 0 0 -2.414 .483" />
                    </svg>
                    <p class="text-lg">No hay <b>integrantes</b> registrados</p>
                    <p class="text-sm">Agrega un nuevo <b>integrante</b> o solicita que lo
                        registren en el sistema.
                    </p>
                </div>
            </template>
            <template #header>
                <div class="flex items-center justify-between gap-2">
                    <Message severity="secondary">
                        <div class="flex items-center gap-2">
                            <p class="text-sm"><i class="pi pi-graduation-cap me-2"></i>
                                {{ props.value.NUMERO }}
                                {{ props.value.LETRA }}
                                {{ props.value.NIVEL }} /
                            </p>
                            <p class="text-sm"><i class="pi pi-star-fill me-2"></i>Especialidad:
                                {{ props.value.ESPECIALIDAD }} /
                            </p>
                            <p class="text-sm"><i class="pi pi-calendar me-2"></i>Año curricular:
                                {{ props.value.ANIO }}
                            </p>
                        </div>
                    </Message>

                    <IconField>
                        <InputIcon>
                            <i class="pi pi-search"></i>
                        </InputIcon>
                        <InputText placeholder="Buscar..." />
                    </IconField>
                </div>
            </template>
            <Column field="NOMBRES" header="Nombres" sortable></Column>
            <Column field="PRIMER_APELLIDO" header="Primer apellido" sortable></Column>
            <Column field="SEGUNDO_APELLIDO" header="Segundo apellido" sortable></Column>
            <Column field="FECHA_REGISTRO" header="Fecha de ingreso" sortable></Column>
            <Column field="NOMBRE_ROL" header="Perfil" sortable></Column>
            <Column field="ESTADO" header="Estado" sortable>
                <template #body="{ data }">
                    <Tag :value="data.ESTADO" v-bind="getEstadoUi(data.ESTADO_ID)" />
                </template>
            </Column>
            <Column header="Acciones">
                <template #body="{ data }">
                    <Button v-tooltip.top="'Eliminar'" icon="pi pi-trash"
                        class="p-button-rounded p-button-text p-button-danger" @click="removerIntegrante(data)" />
                </template>
            </Column>
        </DataTable>
    </Dialog>

    <EliminarIntegrante></EliminarIntegrante>
</template>