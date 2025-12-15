<script setup>
import { ref, watch } from 'vue';
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { storeToRefs } from 'pinia';

import schema from '@/form/contacto.registro';

import { useConfirm } from "primevue/useconfirm";
const confirm = useConfirm();

import SelectGeneralidades from '@/components/SelectGeneralidades.vue';
import EliminarContacto from './EliminarContacto.vue';
import EditarContacto from './EditarContacto.vue';
import { usuariosStore } from '@/stores/usuarios';

import { useToast } from 'primevue/usetoast';
const toast = useToast();

const usuarioStore = usuariosStore()
const { dataContacto } = storeToRefs(usuarioStore)

const props = defineProps({ usuarioId: { type: String, required: true } })

const formContacto = ref(null)
const showError = ref('')
const visibleEditarContacto = ref(false)
const contactoEditar = ref(null)

const contactoSelected = ref(null)
const resolverContacto = zodResolver(schema)

const agregarContacto = async ({ valid, values }) => {
    if (!valid) return
    try {
        const json = [{ ...values, usuario: parseInt(props.usuarioId) }]
        const response = await usuarioStore.insertDatosContacto(json)
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Agregado con éxito', detail: `${response.data?.message}`, life: 4000 })
            await usuarioStore.getDatosContactos(parseInt(props.usuarioId))
            contactoSelected.value = null
            formContacto.value.reset()

        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.data?.message}`, life: 4000 })
    }

}

const eliminarContacto = async (data) => {
    console.log(data)
    confirm.require({
        group: 'eliminar-contacto',
        message: `¿Estás seguro de que quieres eliminar el ${data.DESCRIPCION} ${data.VALOR} ?`,
        header: '¿Eliminar Contacto?',
        accept: async () => {
            try {
                const response = await usuarioStore.deleteDatosContacto(parseInt(data.CONTACTO_ID))
                if (response.status === 200) {
                    await usuarioStore.getDatosContactos(parseInt(props.usuarioId))
                    toast.add({
                        severity: 'success',
                        summary: 'Eliminado con éxito',
                        detail: `${response.data?.message}`,
                        life: 3000
                    });
                }
            } catch (error) {
                toast.add({
                    severity: 'error',
                    summary: 'Ocurrió un error.',
                    detail: 'Intente nuevamente más tarde',
                    life: 3000
                });
            }
        },
    });
}

const editarcontacto = (data) => {
    contactoEditar.value = data
    visibleEditarContacto.value = true
}


watch(() => props.usuarioId, async (newValue) => {
    if (newValue) {
        await usuarioStore.getDatosContactos(newValue)
    }
}, { immediate: true })


</script>

<template>
    <section class="grid grid-cols-2 gap-4">
        <Card v-if="dataContacto && dataContacto.length > 0"
            class="border border-gray-200 dark:border-gray-600 col-span-1 max-h-100">
            <template #title>
                <i class="pi pi-address-book me-2"></i>
                <span>Contactos Registrados</span>
            </template>
            <template #content>
                <div class="max-h-75 overflow-y-auto">
                    <div v-for="(contacto, index) in dataContacto" :key="index" class="mb-2">
                        <InputGroup>
                            <InputGroupAddon>
                                <i :class="`pi ${contacto.ICONO_CONTACTO}`"></i>
                            </InputGroupAddon>
                            <InputText :modelValue="contacto.VALOR" placeholder="Keyword" variant="filled" disabled />
                            <Button icon="pi pi-pencil" severity="secondary" @click="editarcontacto(contacto)"></Button>
                            <Button icon="pi pi-times" severity="danger" @click="eliminarContacto(contacto)"></Button>
                        </InputGroup>
                    </div>
                </div>
            </template>
        </Card>
        <div v-else
            class="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col justify-center items-center text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                class="icon icon-tabler icons-tabler-outline icon-tabler-address-book-off">
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M8 4h10a2 2 0 0 1 2 2v10m-.57 3.399c-.363 .37 -.87 .601 -1.43 .601h-10a2 2 0 0 1 -2 -2v-12" />
                <path d="M10 16h6" />
                <path d="M11 11a2 2 0 0 0 2 2m2 -2a2 2 0 0 0 -2 -2" />
                <path d="M4 8h3" />
                <path d="M4 12h3" />
                <path d="M4 16h3" />
                <path d="M3 3l18 18" />
            </svg>
            <p class="text-lg">Aún no hay contactos para este usuario.</p>
            <p class="text-sm text-center">
                Agrega uno o más <b>contactos</b> para visualizarlos en esta sección.
            </p>
        </div>
        <Card class="border border-gray-200 dark:border-gray-600 col-span-1 self-start">
            <template #content>
                <Form ref="formContacto" v-slot="$form" :resolver="resolverContacto" @submit="agregarContacto">
                    <div class="grid grid-cols-1 gap-4">
                        <div class="flex flex-col gap-2">
                            <span>Tipos de contactos</span>
                            <SelectGeneralidades v-model="contactoSelected" name="tipo_contacto" type="contactos">
                            </SelectGeneralidades>
                            <Message v-if="$form.tipo_contacto?.invalid" severity="error" size="small" variant="simple">
                                {{ $form.tipo_contacto.error?.message }}
                            </Message>
                        </div>
                        <div class="flex flex-col gap-2">
                            <span>Valor contacto</span>
                            <InputText name="contacto" variant="filled" placeholder="Valor nuevo contacto"
                                class="w-full" />
                            <Message v-if="$form.contacto?.invalid" severity="error" size="small" variant="simple">
                                {{ $form.contacto.error?.message }}
                            </Message>
                            <Message v-if="showError" severity="warn" size="small" variant="simple">
                                {{ showError }}
                            </Message>
                        </div>
                    </div>
                    <Button type="submit" class="mt-4 w-full" severity="secondary" label="Añadir contacto"></Button>
                </Form>
            </template>
        </Card>

    </section>
    <EditarContacto v-if="contactoEditar" v-model="visibleEditarContacto" :value="contactoEditar"
        :usuario="props.usuarioId"></EditarContacto>
    <EliminarContacto></EliminarContacto>

</template>