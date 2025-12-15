<script setup>
import { computed, ref, watch } from 'vue';
import { cursosStore } from '@/stores/cursos';
import { storeToRefs } from 'pinia';
import { getEstadoUi } from '@/composables/useEstados';

import { usePermissions } from '@/composables/usePermissions';
import { PERM } from '@/permission/permissionKeys';

import { useConfirm } from "primevue/useconfirm";
const confirm = useConfirm();

import { useToast } from 'primevue/usetoast';
const toast = useToast();

import EliminarCurso from './EliminarCurso.vue';

import SelectGeneralidades from '@/components/SelectGeneralidades.vue';
import VerIntegrantes from './VerIntegrantes.vue'
import AgregarCursos from './AgregarCursos.vue';
import AgregarIntegrantes from './AgregarIntegrantes.vue';
import EditarCursos from './EditarCursos.vue';

const cursoStore = cursosStore()
const { cursos } = storeToRefs(cursoStore)

const { can } = usePermissions()
const agregar = computed(() => can(PERM.TABLA_CURSOS_AGREGAR))
const acciones = computed(() => can(PERM.TABLA_CURSOS_ACCIONES))

const visibleAgregar = ref(false)
const visibleIntegrantes = ref(false)
const visibleAgregarIntegrantes = ref(false)
const visibleEditar = ref(false)
const institucionSelected = ref(null)
const cursoSeleccionado = ref(null)

watch(institucionSelected, async (newValue) => {
    if (newValue) {
        await cursoStore.getCurso(newValue);
    }
})

const eliminar = (data) => {
    confirm.require({
        group: 'eliminar-curso',
        message: `¿Estás seguro de que quieres eliminar ${data.DESCRIPCION}?`,
        header: '¿Eliminar Curso?',
        accept: async () => {
            try {
                const response = await cursoStore.deleteCurso(data.CURSO_ID)
                await cursoStore.getCurso(data.INSTITUCION_ID)
                if (response.status === 200) {
                    toast.add({
                        severity: 'success',
                        summary: 'Cambio de estado exitoso',
                        detail: `${response.data.message} / ${data.DESCRIPCION}`,
                        life: 3000
                    });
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

const integrantes = (data) => {
    cursoSeleccionado.value = data
    visibleIntegrantes.value = true
}

const editar = (data) => {
    cursoSeleccionado.value = data
    console.log(cursoSeleccionado.value)
    visibleEditar.value = true
}

const addIntegrantes = (data) => {
    cursoSeleccionado.value = data
    visibleAgregarIntegrantes.value = true
}

const filters = ref(null)
</script>


<template>
    <Card>
        <template #content>
            <DataTable ref="dt" :value="cursos" :paginator="true" :rows="9" :filters="filters"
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
                        <p class="text-lg">No hay cursos registrados</p>
                        <p class="text-sm">
                            Crea un nuevo <b>Curso</b> asociado a esta institucion o
                            solicita que la registren
                            en el sistema.
                        </p>
                    </div>
                </template>
                <template #header>
                    <div class="flex items-center justify-between gap-2">
                        <div class="min-w-40 max-w-100">
                            <span>Institución</span>
                            <SelectGeneralidades v-model="institucionSelected" type="instituciones">
                            </SelectGeneralidades>
                        </div>
                        <div class="self-end flex gap-2">
                            <Button v-show="agregar" v-tooltip.top="'Nuevo curso'" severity="secondary" label="Nuevo"
                                icon="pi pi-plus" @click="visibleAgregar = true"
                                :disabled="!institucionSelected"></Button>
                            <IconField>
                                <InputIcon>
                                    <i class="pi pi-search"></i>
                                </InputIcon>
                                <InputText placeholder="Buscar..." />
                            </IconField>
                        </div>

                    </div>
                </template>
                <Column field="NIVEL" header="Nivel" sortable></Column>
                <Column field="LETRA" header="Letra" sortable></Column>
                <Column field="ESPECIALIDAD" header="Especialidad" sortable></Column>
                <Column field="ANIO" header="Año curricular" sortable></Column>
                <Column field="FECHA_REGISTRO" header="Fecha registro" sortable></Column>
                <Column field="ULTIMA_MODIFICACION" header="Ultima modificación" sortable></Column>
                <Column field="ESTADO" header="Estado" sortable>
                    <template #body="{ data }">
                        <Tag :value="data.ESTADO" v-bind="getEstadoUi(data.ESTADO_ID)" />
                    </template>
                </Column>
                <Column v-if="acciones" header="Acciones" sortable>
                    <template #body="{ data }">
                        <Button v-tooltip.top="'Editar'" icon="pi pi-pencil"
                            class="p-button-rounded p-button-text p-button-secondary" @click="editar(data)" />
                        <Button v-tooltip.top="'Ver integrantes'" icon="pi pi-eye"
                            class="p-button-rounded p-button-text p-button-secondary" @click="integrantes(data)" />
                        <Button v-tooltip.top="'Agregar integrantes'" icon="pi pi-plus"
                            class="p-button-rounded p-button-text p-button-secondary" @click="addIntegrantes(data)" />
                        <Button v-tooltip.top="'Eliminar'" icon=" pi pi-trash"
                            class="p-button-rounded p-button-text p-button-danger" @click="eliminar(data)" />
                    </template>
                </Column>
            </DataTable>
        </template>
    </Card>
    <EliminarCurso></EliminarCurso>
    <AgregarCursos v-model="visibleAgregar" :institucion="institucionSelected"></AgregarCursos>
    <VerIntegrantes v-model="visibleIntegrantes" :value="cursoSeleccionado"></VerIntegrantes>
    <AgregarIntegrantes v-model="visibleAgregarIntegrantes" :value="cursoSeleccionado"></AgregarIntegrantes>
    <EditarCursos v-model="visibleEditar" :value="cursoSeleccionado"></EditarCursos>
</template>