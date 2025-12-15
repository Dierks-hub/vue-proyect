<script setup>
import { institucionesStore } from '@/stores/instituciones';
import { ref, onMounted, computed, defineAsyncComponent } from 'vue';
import { storeToRefs } from 'pinia';
import { useConfirm } from "primevue/useconfirm";
import { useToast } from 'primevue/usetoast';
const toast = useToast();
const confirm = useConfirm();

import { getEstadoUi } from '@/composables/useEstados';

import { usePermissions } from '@/composables/usePermissions';
import { PERM } from '@/permission/permissionKeys';

const { can } = usePermissions();
import EstadoInstitucion from './EstadoInstitucion.vue';
import EditarInstitucion from './EditarInstitucion.vue';

const institucionStore = institucionesStore()
const { instituciones } = storeToRefs(institucionStore);

const agregar = computed(() => can(PERM.TABLA_INSTITUCIONES_AGREGAR))
const AgregarInstitucion = defineAsyncComponent(() => import('@/views/instituciones/AgregarInstitucion.vue'))

const acciones = computed(() => can(PERM.TABLA_INSTITUCIONES_ACCIONES));

const dt = ref(null)
const filters = ref(null)
const visible = ref(false)
const editarModal = ref(false)
const registroSeleccionado = ref(null)

onMounted(async () => {
    await institucionStore.getInstituciones();
})

const cambiarEstado = (data) => {
    console.log(data)
    const esActivo = data.ESTADO_ID === '1';
    const nuevoEstado = esActivo ? 'INACTIVO' : 'ACTIVO';
    const icon = esActivo ? 'pi pi-ban' : 'pi pi-check';
    const message = `¿Estás seguro de que quieres cambiar el estado de "${data.NOMBRE_INSTITUCION}" a ${nuevoEstado}?`;

    confirm.require({
        group: 'cambiar-estado',
        message,
        header: esActivo ? 'Desactivar institución' : 'Activar institución',
        icon,
        accept: async () => {
            try {
                const json = {
                    institucion: data.INSTITUCION_ID,
                    estado: data.ESTADO_ID === '1' ? 2 : 1
                }
                const response = await institucionStore.updateEstadoInstitucion(json)
                if (response.status === 200) {
                    institucionStore.getInstituciones()
                    toast.add({
                        severity: 'success',
                        summary: 'Cambio de estado exitoso',
                        detail: `${response.data.message} / ${data.NOMBRE_INSTITUCION}`,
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
const editar = (data) => {
    registroSeleccionado.value = data
    editarModal.value = true
}
</script>

<template>
    <Card class="">
        <template #content>
            <DataTable ref="dt" :value="instituciones" :paginator="true" :rows="9" :filters="filters"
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
                        <p class="text-lg">No hay instituciones registradas</p>
                        <p class="text-sm">
                            Crea una nueva <b>institución</b> o solicita que la registren en el sistema.
                        </p>
                    </div>
                </template>
                <template #header>
                    <div class="flex items-center justify-end gap-2">
                        <Button v-show="agregar" v-tooltip.top="'Agregar Institución'" severity="secondary"
                            label="Nueva" icon="pi pi-plus" @click="visible = true"></Button>
                        <IconField>
                            <InputIcon>
                                <i class="pi pi-search"></i>
                            </InputIcon>
                            <InputText placeholder="Buscar..." />
                        </IconField>
                    </div>
                </template>
                <Column field="COLOR" header="Color" sortable>
                    <template #body="{ data }">
                        <i class="pi pi-circle" :style="{ color: data.COLOR, fontSize: '1.25rem' }"></i>
                    </template>
                </Column>
                <Column field="NOMBRE_INSTITUCION" header="Institución" sortable></Column>
                <Column field="RBD" header="RBD" sortable></Column>
                <Column field="DIRECCION_INSTITUCION" header="Dirección" sortable></Column>
                <Column field="TELEFONO" header="Télefono" sortable></Column>
                <Column field="CORREO" header="Correo" sortable></Column>
                <Column field="COMUNA" header="Comuna" sortable></Column>
                <Column field="ESTADO" header="Estado" sortable>
                    <template #body="{ data }">
                        <Tag :value="data.ESTADO" v-bind="getEstadoUi(data.ESTADO_ID)" />
                    </template>
                </Column>
                <Column v-if="acciones" header="Acciones" sortable>
                    <template #body="{ data }">
                        <!-- @click="editRow(data)" -->
                        <Button v-tooltip.top="'Editar'" icon="pi pi-pencil"
                            class="p-button-rounded p-button-text p-button-secondary" @click="editar(data)" />
                        <Button v-tooltip.top="'Cambiar estado'" icon="pi pi-ban"
                            class="p-button-rounded p-button-text p-button-danger" @click="cambiarEstado(data)" />
                    </template>
                </Column>
            </DataTable>
        </template>
    </Card>
    <AgregarInstitucion v-if="agregar" v-model="visible"></AgregarInstitucion>
    <EditarInstitucion v-model="editarModal" :value="registroSeleccionado"></EditarInstitucion>
    <EstadoInstitucion></EstadoInstitucion>
</template>