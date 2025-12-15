<script setup>
import { ref, computed } from 'vue'
import { zodResolver } from '@primevue/forms/resolvers/zod'

import schema from '@/form/contacto.registro';
import { usuariosStore } from '@/stores/usuarios';

import SelectGeneralidades from '@/components/SelectGeneralidades.vue';

const usuarioStore = usuariosStore()

import { useToast } from 'primevue/usetoast';
const toast = useToast();

const props = defineProps({ modelValue: Boolean, value: { type: Object }, usuario: { type: String } })
const emit = defineEmits(['update:modelValue'])
const internalVisible = computed({ get: () => props.modelValue, set: (value) => { emit('update:modelValue', value) } })

const resolver = zodResolver(schema)

const initialValues = computed(() => ({
    tipo_contacto: props.value.TIPO_ID, contacto: props.value.VALOR
}))

const onSubmit = async ({ valid, values }) => {
    if (!valid) return
    try {
        const json = [{
            ...values, usuario: parseInt(props.usuario), idcontacto: parseInt(props.value.CONTACTO_ID)
        }]
        const response = await usuarioStore.updateDatosContacto(json)
        if (response.status === 200) {
            await usuarioStore.getDatosContactos(parseInt(props.usuario))
            internalVisible.value = false
            toast.add({ severity: 'success', summary: 'Modificado con éxito.', detail: response.data?.message, life: 4000 })
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })
    }

    console.log(values)
}

</script>

<template>
    <Dialog v-model:visible="internalVisible" modal :draggable="false" header="Modificar Contacto"
        style="width: 35rem;">
        <Form ref="formContacto" v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="onSubmit">
            <div class="grid grid-cols-1 gap-4">
                <div class="flex flex-col gap-2">
                    <span>Tipos de contactos</span>
                    <SelectGeneralidades type="contactos" name="tipo_contacto"></SelectGeneralidades>
                    <Message v-if="$form.tipo_contacto?.invalid" severity="error" size="small" variant="simple">
                        {{ $form.tipo_contacto.error?.message }}
                    </Message>
                </div>
                <div class="flex flex-col gap-2">
                    <span>Valor contacto</span>
                    <InputText variant="filled" name="contacto"></InputText>
                    <Message v-if="$form.contacto?.invalid" severity="error" size="small" variant="simple">
                        {{ $form.contacto.error?.message }}
                    </Message>
                </div>
            </div>
            <div class="flex justify-end mt-4">
                <Button type="submit" severity="success" label="Modificar contacto" icon="pi pi-pencil"></Button>
            </div>
        </Form>
    </Dialog>
</template>