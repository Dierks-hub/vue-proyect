<script setup>
import { ref, watch } from 'vue';

import { storeToRefs } from 'pinia';
import { actividadesStore } from '@/stores/actividades';
import { getIconFile } from '@/composables/useIconFile';

import { useToast } from 'primevue/usetoast';
import { useConfirm } from "primevue/useconfirm";

const confirm = useConfirm();
const toast = useToast();


const actividadStore = actividadesStore()
const { archivos } = storeToRefs(actividadStore)

const filters = ref(null)
const props = defineProps({ actividad: String })


watch(() => props.actividad, async (newValue) => {
    if (newValue) {
        await actividadStore.getActivityFiles(parseInt(props.actividad))
    }
}, { immediate: true })

const onDowloadFile = async (data) => {
    try {
        const response = await actividadStore.downloadFile(parseInt(data.ARCHIVO_ID))
        if (response.status === 200) {
            toast.add({
                severity: 'success',
                summary: 'Archivo descargado',
                detail: 'El archivo se descargó correctamente.',
                life: 4000
            });
        }
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Error al descargar',
            detail: 'Ocurrió un error al descargar el archivo.',
            life: 4000
        });
    }
}

const onDeleteArchivo = (data) => {
    confirm.require({
        group: 'modificar-asistencia',
        message: `Al eliminar el archivo "${data.NOMBRE}", este dejará de estar disponible para su descarga.`,
        header: '¿Eliminar archivo?',
        accept: async () => {
            try {
                // aquí iría la llamada a la API para eliminar realmente el archivo
                const response = await actividadStore.deleteFile(parseInt(data.ARCHIVO_ID))
                if (response.status === 200) {
                    toast.add({
                        severity: 'success',
                        summary: 'Archivo eliminado',
                        detail: `El archivo "${data.NOMBRE}" fue eliminado correctamente.`,
                        life: 4000
                    });
                    await actividadStore.getActivityFiles(parseInt(props.actividad))
                }

            } catch (error) {
                toast.add({
                    severity: 'error',
                    summary: 'Error al eliminar',
                    detail: error.response?.data?.message || 'No se pudo eliminar el archivo.',
                    life: 4000
                });
            }
        },
    });
}

</script>

<template>
    <section class="border rounded-lg border-gray-200 dark:border-gray-700 col-span-1 ">
        <DataTable ref="dt" :value="archivos" :paginator="true" :rows="9" :filters="filters"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            :rowsPerPageOptions="[9, 25, 50]"
            currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} Instituciones">
            <template #empty>
                <div class="flex flex-col justify-center items-center text-gray-500 h-30 gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                        class="icon icon-tabler icons-tabler-outline icon-tabler-folder-search">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                        <path d="M11 19h-6a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2h4l3 3h7a2 2 0 0 1 2 2v2.5" />
                        <path d="M18 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" />
                        <path d="M20.2 20.2l1.8 1.8" />
                    </svg>
                    <p class="text-lg">No hay archivos cargados para esta <b>actividad</b>.</p>
                    <p class="text-sm">
                        Sube un archivo desde el botón <b>"Agregar archivo"</b> o solicita que lo adjunten.
                    </p>
                </div>
            </template>
            <Column>
                <template #body="{ data }">
                    <i v-tooltip.top="data.EXTENSION" v-bind="getIconFile(data.EXTENSION)"></i>
                </template>
            </Column>
            <Column header="Nombre" field="NOMBRE"></Column>
            <Column header="Fecha de registro" field="FECHA_REGISTRO"></Column>
            <Column header="Acciones">
                <template #body="{ data }">
                    <Button v-tooltip.top="'Descargar archivo'"
                        class="p-button-rounded p-button-text p-button-secondary p-button-outline" icon="pi pi-download"
                        @click="onDowloadFile(data)"></Button>
                    <Button v-tooltip.top="'Eliminar archivo'"
                        class="p-button-rounded p-button-text p-button-danger p-button-outline" icon="pi pi-trash"
                        @click="onDeleteArchivo(data)"></Button>
                </template>
            </Column>
        </DataTable>
    </section>
</template>