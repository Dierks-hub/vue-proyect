<script setup>
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { zodResolver } from '@primevue/forms/resolvers/zod'

import { useToast } from 'primevue/usetoast';
const toast = useToast();


import { actividadesStore } from '@/stores/actividades';
/**
 * !Sacar este import de auth para identificar la sesión
 * 
 */
import { useAuthStore } from '@/stores/auth';
const useAuth = useAuthStore()
const { usuario } = storeToRefs(useAuth)

const actividadStore = actividadesStore()


import schema from '@/form/comentario.agregar.validador'

const props = defineProps({ actividad: String })

const editor = ref(null)
const resolver = zodResolver(schema)

const AgregarComentario = async ({ valid, values }) => {
    if (!valid) return
    /**
     * !Cambiar cuando el gestionador deje de ser requerido por parte del backend y tome el usuario de la sesión
     * 
     */
    try {
        if (usuario.value) {
            const formData = {
                actividad: parseInt(props.actividad),
                gestionador: parseInt(usuario.value.usuario),
                feedback: values.content
            }
            const response = await actividadStore.insertFeedback(formData)
            await actividadStore.getActivityFeedback(parseInt(props.actividad))
            if (response.status === 200) {
                toast.add({
                    severity: 'success',
                    summary: 'Archivo descargado',
                    detail: `${response?.data.message}`,
                    life: 4000
                });
            }
        }
    } catch (error) {
        console.log(error)
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: `${error.response.data?.message}`,
            life: 4000
        });
    }
}

</script>

<template>
    <Form ref="editor" v-slot="$form" @submit="AgregarComentario" :resolver="resolver">
        <div class="flex flex-col gap-2 mb-4">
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
            <Message v-if="$form.content?.invalid" severity="error" size="small" variant="simple">{{
                $form.content.error?.message }}</Message>

            <Button type="submit" severity="secondary" label="Subir comentario" icon="pi pi-comment" class="ml-auto" />
        </div>
    </Form>
</template>