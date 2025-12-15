<script setup>
import { ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { zodResolver } from '@primevue/forms/resolvers/zod'

import { useConfirm } from "primevue/useconfirm";
import { useToast } from 'primevue/usetoast';

import EditarComentario from './EditarComentario.vue';
import EliminarComentario from './EliminarComentario.vue';

import schema from '@/form/comentario.agregar.validador'

import { actividadesStore } from '@/stores/actividades';
import { useAuthStore } from '@/stores/auth';

const confirm = useConfirm();
const toast = useToast();

const authStore = useAuthStore()
const { usuario } = storeToRefs(authStore)

const actividadStore = actividadesStore()
const { feedbacks } = storeToRefs(actividadStore)

const props = defineProps({ actividad: String })
const editingId = ref(null)

const resolver = zodResolver(schema)

watch(() => props.actividad, async (newValue) => {
    if (newValue) {
        await actividadStore.getActivityFeedback(parseInt(newValue))
    }
}, { immediate: true })

const startEditing = (idFeedback) => {
    editingId.value = idFeedback
}

const cancelEditing = () => {
    editingId.value = null
}

const eliminarComentario = (idFeedback) => {
    confirm.require({
        group: 'eliminar-comentario',
        message: 'Al eliminar el comentario dejara de ser visible por los demás usuarios.',
        header: '¿Realmente deseas eliminar',
        accept: async () => {
            try {
                const response = await actividadStore.deleteActivityFeedback(idFeedback)
                if (response.status === 200) {
                    await actividadStore.getActivityFeedback(parseInt(props.actividad))
                    toast.add({
                        severity: 'success',
                        summary: 'Eliminado con éxito.',
                        detail: `${response.data?.message}`,
                        life: 4000
                    });
                    editingId.value = null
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
    editingId.value = null
}

const editarComentario = (idFeedback, { valid, values }) => {
    if (!valid) return
    confirm.require({
        group: 'editar-comentario',
        message: '¿Deseas guardar los cambios en el comentario?',
        header: 'Confirmar edición',
        accept: async () => {
            try {
                const formData = {
                    feedback_id: parseInt(idFeedback),
                    feedback: values.content
                }
                const response = await actividadStore.updateActivityFeedback(formData)
                if (response.status === 200) {
                    await actividadStore.getActivityFeedback(parseInt(props.actividad))
                    toast.add({
                        severity: 'success',
                        summary: 'Modificado con éxito.',
                        detail: `${response.data?.message}`,
                        life: 4000
                    });
                    editingId.value = null
                }
            } catch (error) {
                toast.add({
                    severity: 'error',
                    summary: 'Error al modificar',
                    detail: error.response?.data?.message || 'No se pudo modificar el archivo.',
                    life: 4000
                });
            }
        },
    });
}





</script>
<template>
    <ScrollPanel>
        <section v-if="feedbacks || feedbacks.length > 0" class="space-y-4">
            <div v-for="feedback in feedbacks" :key="feedback.FEEDBACK_ID"
                class="shadow p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <div class="flex justify-between items-center text-gray-500">
                    <span class="text-gray-800 font-bold dark:text-gray-100 text-sm">Comentario realizado por: {{
                        feedback.NOMBRES }}
                        {{ feedback.PRIMER_APELLIDO }}
                        {{ feedback.SEGUNDO_APELLIDO }}</span>
                    <div class="flex items-center gap-4">
                        <div v-if="usuario.usuario === feedback.GESTIONADOR">
                            <Button v-if="editingId !== feedback.FEEDBACK_ID"
                                class="p-button-text p-button-rounded p-button-secondary" icon="pi pi-pencil"
                                @click="startEditing(feedback.FEEDBACK_ID)"></Button>
                            <Button v-if="!editingId" class="p-button-text p-button-rounded p-button-danger"
                                icon="pi pi-trash" @click="eliminarComentario(feedback.FEEDBACK_ID)"></Button>
                        </div>
                        <Tag severity="secondary" class="text-xs ml-auto">
                            <hr class="text-gray-200 mt-2">
                            <i class="pi pi-calendar mr-1" />
                            {{ feedback.FECHA_REGISTRO }}
                        </Tag>
                    </div>
                </div>
                <div v-if="editingId !== feedback.FEEDBACK_ID" class="comment-content text-sm"
                    v-html="feedback.FEEDBACK">
                </div>
                <Form v-else ref="form" :resolver="resolver" @submit="(e) => editarComentario(feedback.FEEDBACK_ID, e)"
                    :initialValues="{ content: feedback.FEEDBACK }">
                    <div class="flex justify-end mb-2">
                        <Button v-if="editingId" class="p-button-text p-button-rounded p-button-success"
                            icon="pi pi-save" type="submit"></Button>
                        <Button class="p-button-text p-button-rounded p-button-secondary" icon="pi pi-times"
                            type="button" @click="cancelEditing" />
                    </div>
                    <Editor name="content" editorStyle="height:15rem">
                        <template #toolbar>
                            <span class="ql-formats">
                                <button class="ql-list" value="ordered"></button>
                                <button class="ql-list" value="bullet"></button>
                                <button class="ql-indent" value="-1"></button>
                                <button class="ql-indent" value="+1"></button>
                            </span>

                            <span class="ql-formats">
                                <select class="ql-size">
                                    <option value="small"></option>
                                    <option selected></option>
                                    <option value="large"></option>
                                    <option value="huge"></option>
                                </select>
                            </span>

                            <span class="ql-formats">
                                <button class="ql-bold"></button>
                                <button class="ql-italic"></button>
                                <button class="ql-underline"></button>
                            </span>

                            <span class="ql-formats">
                                <select class="ql-color"></select>
                                <select class="ql-background"></select>
                            </span>
                        </template>
                    </Editor>

                </Form>
            </div>

        </section>
    </ScrollPanel>
    <EditarComentario></EditarComentario>
    <EliminarComentario></EliminarComentario>
</template>