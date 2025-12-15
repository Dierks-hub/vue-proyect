<script setup>
import { ref, watch } from 'vue';
import { getEstadoUi } from '@/composables/useEstados';

import { actividadesStore } from '@/stores/actividades';

import ModificarAsistencia from './ModificarAsistencia.vue';

import { useToast } from 'primevue/usetoast';
import { useConfirm } from "primevue/useconfirm";

const actividadStore = actividadesStore()

const props = defineProps({ asistencia: { type: Object }, detalle: { type: Object } })
const toast = useToast();
const confirm = useConfirm();


const filters = ref(null)
const modoEditAsistencia = ref(false)
const selectEstudiantes = ref(null)


watch(() => props.detalle, async (newValue) => {
    if (newValue) {

    }
}, { immediate: true })

const updateAsistencia = () => {
    modoEditAsistencia.value = true
    selectEstudiantes.value = props.asistencia.filter(a => a.ESTADO_ID === '7')
}

const actualizarAsistencia = () => {

    const presentesIds = new Set(selectEstudiantes.value.map(a => a.USUARIO_ID))
    const nuevaAsistencia = props.asistencia.map(a => ({
        actividad: parseInt(a.ACTIVIDAD_ID),
        asistencia_id: parseInt(a.ASISTENCIA_ID),
        usuario: parseInt(a.USUARIO_ID),
        presente: presentesIds.has(a.USUARIO_ID),
    }))
    if (!presentesIds && nuevaAsistencia) return
    confirm.require({
        group: 'modificar-asistencia',
        message: `¿Estás seguro de que quieres guardar los cambios de asistencia?, esto afectara los datos estadísticos del sistema`,
        header: '¿Confirmar cambios?',
        accept: async () => {
            try {
                const response = await actividadStore.updateAttendance(nuevaAsistencia)
                if (response.status === 200) {
                    toast.add({ severity: 'success', summary: 'Agregado con éxito.', detail: `${response.data?.message}`, life: 4000 })
                    await actividadStore.getActivityAttendance(props.detalle.ACTIVIDAD_ID)
                    modoEditAsistencia.value = false
                }
            } catch (error) {
                toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })
            }
        },
    });

}

</script>

<template>
    <Card class="col-span-2">
        <template #title>
            <i class="pi pi-graduation-cap me-2"></i>
            <span>Integrantes</span>
        </template>
        <template #content>
            <DataTable v-if="props.asistencia" ref="dt" v-model:selection="selectEstudiantes" :value="props.asistencia"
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
                            <Button v-if="!modoEditAsistencia" severity="secondary" label="Modificar asistencia"
                                icon="pi pi-pencil" @click="updateAsistencia" />

                            <div v-else class="flex items-center gap-2">
                                <Button severity="secondary" label="Cancelar" @click="modoEditAsistencia = false" />
                                <Button severity="success" label="Guardar" icon="pi pi-save"
                                    @click="actualizarAsistencia" />
                            </div>
                        </div>
                        <IconField>
                            <InputIcon>
                                <i class="pi pi-search"></i>
                            </InputIcon>
                            <InputText placeholder="Buscar..." />
                        </IconField>
                    </div>
                </template>
                <Column v-if="modoEditAsistencia" selectionMode="multiple" headerStyle="width: 3rem" class="text-sm">
                </Column>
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
    <ModificarAsistencia></ModificarAsistencia>
</template>