<script setup>
import { ref, watch } from 'vue';
import { storeToRefs } from 'pinia';

import { cursosStore } from '@/stores/cursos';
import { actividadesStore } from '@/stores/actividades';
import { getEstadoUi } from '@/composables/useEstados';

import { useToast } from 'primevue/usetoast';
const toast = useToast();

const props = defineProps({ detalle: { type: Object } })

const actividadStore = actividadesStore()

const cursoStore = cursosStore()
const { integrantes } = storeToRefs(cursoStore)

const dt = ref(null)
const selectEstudiantes = ref([])
const alumnos = ref([])
const filters = ref(null)
const buttonDisable = ref(true)

watch(() => props.detalle, async (newValue) => {
    if (newValue) {
        await cursoStore.getIntegrantes(newValue.CURSO_ID)
        if (integrantes.value) {
            alumnos.value = integrantes.value.Alumnos || []
        }
    }
}, { immediate: true })

const limpiarCheckbox = () => {
    selectEstudiantes.value = []
}

const marcarAsistenciaGlobal = async () => {
    try {
        const presentesIds = new Set(
            selectEstudiantes.value.map((est) => Number(est.USUARIO_ID))
        )
        const integrantes = alumnos.value.map((est) => ({
            usuario: Number(est.USUARIO_ID),
            presente: presentesIds.has(Number(est.USUARIO_ID)),
        }))

        const json = {
            actividad: props.detalle.ACTIVIDAD_ID,
            integrantes,
        }
        const response = await actividadStore.insertAttendance(json)
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Agregado con éxito.', detail: `${response.data?.message}`, life: 4000 })
            selectEstudiantes.value = []
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })
    }
}

watch(selectEstudiantes, (newValue) => {
    buttonDisable.value = newValue.length === 0
})



</script>

<template>

    <Card class="col-span-2">
        <template #title>
            <i class="pi pi-graduation-cap me-2"></i>
            <span>Integrantes</span>
        </template>
        <template #content>
            <DataTable v-if="integrantes" ref="dt" v-model:selection="selectEstudiantes" :value="alumnos"
                :paginator="true" :rows="9" :filters="filters"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[9, 25, 50]"
                currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} Instituciones">
                <template #empty>
                    <div class="flex flex-col justify-center items-center text-gray-500 h-30 gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                            class="icon icon-tabler icons-tabler-outline icon-tabler-database">
                            <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                            <path d="M12 6m-8 0a8 3 0 1 0 16 0a8 3 0 1 0 -16 0" />
                            <path d="M4 6v6a8 3 0 0 0 16 0v-6" />
                            <path d="M4 12v6a8 3 0 0 0 16 0v-6" />
                        </svg>
                        <p class="text-lg">No hay integrantes en esta <b>actividad</b>.</p>
                        <p class="text-sm">
                            Agrega integrantes en el apartado de <b>cursos</b> o solicita que los agreguen.
                        </p>
                    </div>
                </template>
                <template #header>
                    <div class="flex justify-between gap-2">
                        <div class="space-x-4">
                            <Button severity="secondary" class="btn-secondary" icon="pi pi-filter-slash"
                                @click="limpiarCheckbox"></Button>
                            <Button severity="secondary" label="Marcar asistencia" icon="pi pi-check-square"
                                @click="marcarAsistenciaGlobal" :disabled="buttonDisable"></Button>
                        </div>
                        <IconField>
                            <InputIcon>
                                <i class="pi pi-search"></i>
                            </InputIcon>
                            <InputText placeholder="Buscar..." />
                        </IconField>
                    </div>
                </template>
                <Column selectionMode="multiple" headerStyle="width: 3rem" class="text-sm"></Column>
                <Column header="Nombre">
                    <template #body="{ data }"> {{ data.NOMBRES }} {{ data.PRIMER_APELLIDO }} </template>
                </Column>
                <Column field="ESTADO" header="Estado" class="text-sm">
                    <template #body="{ data }">
                        <Tag :value="data.ESTADO" v-bind="getEstadoUi(data.ESTADO_ID)" />
                    </template>
                </Column>

            </DataTable>

        </template>
    </Card>

</template>