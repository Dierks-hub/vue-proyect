<script setup>
import { ref, watch } from 'vue';
import { storeToRefs } from 'pinia';

import instance from '@/api';
import ReporteErrores from './ReporteErrores.vue';

import { useToast } from 'primevue/usetoast';
const toast = useToast();

import SelectGeneralidades from '@/components/SelectGeneralidades.vue';

import { cursosStore } from '@/stores/cursos';
const cursoStore = cursosStore()
const { cursos } = storeToRefs(cursoStore)

const env = import.meta.env.VITE_SERVER

const institucionSelected = ref(null)
const cursoSelected = ref(null)
const upload = ref(null)
const mensajeError = ref("")
const mensajeServidor = ref("")
const btnSubir = ref(false)
const fileLimit = ref(1)
const errores = ref(null)
const error = ref(null)

const handleUpload = (uploadFn) => {
    if (!institucionSelected.value) {
        mensajeError.value = 'Debe seleccionar una institución antes de subir el archivo.'
        return
    }
    if (!cursoSelected.value) {
        mensajeError.value = 'Debe seleccionar un curso antes de subir el archivo.';
        return;
    }

    if (!upload.value?.files?.length) {
        mensajeServidor.value = 'Debe seleccionar un archivo antes de subir.'
        return
    }
    if (upload.value?.files?.length > 1) {
        mensajeServidor.value = 'No se admite más de un archivo.'
        return
    }

    errores.value = null;
    uploadFn()
    upload.value.files = [];
}

const beforeUpload = (event) => {
    error.value = false
    errores.value = null
    if (!institucionSelected.value) {
        event.xhr.abort();
        mensajeError.value = 'Debe seleccionar una institución antes de subir el archivo.';
        return;
    }
    if (!cursoSelected.value) {
        event.xhr.abort();
        mensajeError.value = 'Debe seleccionar un curso antes de subir el archivo.';
        return;
    }
    mensajeError.value = ''
    event.formData.append('curso', parseInt(cursoSelected.value))
    event.formData.append('institucion', parseInt(institucionSelected.value));

    mensajeServidor.value = '';
    mensajeError.value = '';
};

const onUpload = async (event) => {
    try {
        await useUsuarios.cargarUsuarios(true)

        let response = null
        try {
            response = event.xhr.response
            console.log(response)
        } catch (e) {
            response = event.xhr.response
        }

        toast.add({ severity: 'success', summary: 'Carga éxitosa', detail: "El archivo se procesó correctamente.", life: 4000 })

        setInterval(upload.value?.clear(), 800);
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })
    }
}

const onError = (event) => {
    error.value = true
    errores.value = null
    let text = 'Hubo un error en la carga del archivo.'
    if (event?.xhr?.response) {
        try {
            errores.value = JSON.parse(event.xhr.response)
            text = errores?.message || text
        } catch (e) {
            text = event.xhr.response
        }
    }
    toast.add({ severity: 'error', summary: 'Error al subir', detail: `${text}`, life: 4000 })
}

watch(institucionSelected, async (newValue) => {
    if (newValue) {
        await cursoStore.getCurso(newValue)
    }
});

const getPlantilla = async () => {
    try {
        const response = await instance('Usuarios/Plantilla', { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]))
        const link = document.createElement('a')
        link.href = url

        link.setAttribute('download', 'plantilla.xlsx')
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.URL.revokeObjectURL(url)

    } catch (error) {
        console.error('Error descargando archivo:', error)
    }
};

</script>

<template>
    <FileUpload ref="upload" name="file" :url="env + `/bitapace/api/v1/Usuarios/RegistroMasivo/`" mode="advanced"
        :fileLimit="fileLimit" :maxFileSize="5000000" :withCredentials="false" @before-upload="beforeUpload"
        @upload="onUpload" @error="onError" accept=".xlsx"
        invalidFileSizeMessage="El archivo es demasiado grande. El tamaño máximo permitido es {1}">
        <template #header="slotProps">
            <div class="flex flex-col justify-between w-full gap-2">
                <div class="flex flex-col w-full gap-2">
                    <div class="flex flex-wrap items-center w-full gap-3">
                        <div class="flex gap-2">
                            <Button severity="secondary" @click="slotProps.chooseCallback" label="Seleccionar"
                                icon="pi pi-plus" :disabled="btnSubir" />

                            <Button severity="success" @click="handleUpload(slotProps.uploadCallback)" label="Subir"
                                icon="pi pi-upload" :disabled="!institucionSelected" />
                        </div>

                        <div class="flex flex-1 gap-3">
                            <SelectGeneralidades v-model="institucionSelected" type="instituciones" class="flex-1" />
                            <Select v-model="cursoSelected" :options="cursos" variant="filled" optionLabel="DESCRIPCION"
                                optionValue="CURSO_ID" placeholder="Seleccione el curso"
                                :disabled="!institucionSelected" class="flex-1">
                            </Select>
                        </div>
                        <Button severity="secondary" label="Plantilla" icon="pi pi-file" @click="getPlantilla" />
                    </div>
                </div>
                <Transition name="fade">
                    <Message v-if="mensajeError" severity="warn" variant="simple" :closable="false"
                        class="w-full text-center mt-1! p-1! text-sm!">
                        {{ mensajeError }}
                    </Message>
                </Transition>
            </div>
        </template>
        <template #empty>
            <div
                class="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 dark:bg-gray-800">
                <i class="pi pi-upload text-4xl text-gray-500 dark:text-gray-300 mb-3"></i>

                <p class="text-gray-600 font-medium dark:text-gray-300">
                    Arrastra y suelta tus archivos aquí
                </p>
                <p class="text-sm text-gray-400">
                    Formatos permitidos(.xlsx)
                </p>
            </div>
        </template>
    </FileUpload>

    <ReporteErrores v-if="error" :errores="errores"></ReporteErrores>
</template>

<style scoped>
:deep(.p-fileupload-file-thumbnail) {
    display: none;
}
</style>
