<script setup>
import { ref, watch } from 'vue';

import { useToast } from 'primevue/usetoast';


const props = defineProps({ actividad: String })
const toast = useToast();


const fileLimit = ref(5)
const env = import.meta.env.VITE_API

import { actividadesStore } from '@/stores/actividades';

const actividadStore = actividadesStore()

watch(() => props.actividad, (newValue) => {
    if (newValue) {

    }
}, { immediate: true })

const handleUpload = (uploadFn) => {
    uploadFn()
}

const onUpload = async (event) => {
    console.log(event)
    let mensajeExito = 'Archivo subido con éxito.'
    const xhr = event?.xhr
    if (xhr) {
        const raw = xhr.responseText || xhr.response
        if (raw) {
            try {
                const data = JSON.parse(raw)
                if (data.message) {
                    mensajeExito = data.message;
                }
            } catch (error) {
                mensajeExito = raw;
            }
        }
    }
    toast.add({ severity: 'success', summary: 'Agregado con éxito.', detail: `${mensajeExito}`, life: 4000 })
    await actividadStore.getActivityFiles(parseInt(props.actividad))
}

// Antes de enviar la petición XHR 
const beforeUpload = (event) => {
    event.formData.append('actividad', parseInt(props.actividad))
}

const onError = (error) => {
    let mensajeError = 'Ocurrió un error al subir el archivo.';
    const xhr = error?.xhr
    if (xhr) {
        const raw = xhr.responseText || xhr.response
        if (raw) {
            try {
                const data = JSON.parse(raw)
                if (data.message) {
                    mensajeError = data.message;
                }
            } catch (error) {
                mensajeError = raw;
            }
        }
    }
    toast.add({
        severity: 'error',
        summary: 'Error al eliminar',
        detail: `${mensajeError}`,
        life: 4000
    });
}


</script>

<template>
    <section class="col-span-1">
        <FileUpload ref="upload" name="files[]" :multiple="true" :url="env + `/Actividades/Archivos/`" mode="advanced"
            :fileLimit="fileLimit" :maxFileSize="5000000" :withCredentials="false" @before-upload="beforeUpload"
            accept=".xlsx, .pdf, .docx, .jpg, .png" @upload="onUpload" @error="onError"
            invalidFileSizeMessage="El archivo es demasiado grande. El tamaño máximo permitido es {1}">
            <template #header="slotProps">
                <div class="flex flex-col gap-2">
                    <div class="flex flex-wrap w-full gap-3">
                        <Button severity="secondary" @click="slotProps.chooseCallback" label="Seleccionar"
                            icon=" pi pi-plus" />
                        <Button severity="success" @click="handleUpload(slotProps.uploadCallback)" label="Subir"
                            icon="pi pi-upload" />
                    </div>
                </div>
            </template>
            <template #empty>
                <div
                    class="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 dark:bg-gray-800">
                    <i class="pi pi-upload text-4xl text-gray-500 dark:text-gray-200 mb-3"></i>
                    <p class="text-gray-600 dark:text-gray-200 font-medium text-sm">
                        Arrastra y suelta tus archivos aquí
                    </p>
                    <p class="text-sm text-gray-400">
                        Formatos permitidos(.xlsx, .pdf, .docx, .jpg, .png)
                    </p>
                </div>
            </template>
        </FileUpload>
    </section>
</template>