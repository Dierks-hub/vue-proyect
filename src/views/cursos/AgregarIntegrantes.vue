<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { zodResolver } from '@primevue/forms/resolvers/zod'

import schema from '@/form/integrante.validador'

import { cursosStore } from '@/stores/cursos'

import { useToast } from 'primevue/usetoast';
const toast = useToast();

const cursoStore = cursosStore()
const { integrantesAgregables } = storeToRefs(cursoStore);

const form = ref(null)
const showError = ref('')
const integrantesAgregados = ref([])
const props = defineProps({ modelValue: Boolean, value: { type: Object } })
const emit = defineEmits(['update:modelValue'])
const internalVisible = computed({ get: () => props.modelValue, set: (value) => { emit('update:modelValue', value) } })
const resolver = ref(null)
const initialValues = ref({
    integrante: ''
})

const integranteSelected = ref(null)

watch(() => props.value, async (newValue) => {
    if (newValue) {
        await cursoStore.getUsuariosAgregables(newValue.CURSO_ID, newValue.INSTITUCION_ID)
    }
})

const onSubmit = ({ valid, values }) => {
    if (!valid) return
    if (integrantesAgregados.value.some((u) => u.USUARIO_ID === values.integrante.USUARIO_ID)) {
        showError.value = 'No puedes agregar el mismo integrantes dos veces.'
        return
    }
    showError.value = ''
    integrantesAgregados.value.push(values.integrante)
    form.value.reset()
}

const removerIntegrante = (index) => {
    integrantesAgregados.value.splice(index, 1)
}

const agregarIntegrantes = async () => {
    try {
        const json = integrantesAgregados.value.map((int) => ({
            curso: parseInt(props.value.CURSO_ID),
            usuario: parseInt(int.USUARIO_ID)
        }))
        const response = await cursoStore.insertIntegrante(json)
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: `${integrantesAgregados.value.length > 1 ? 'Integrantes agregados con éxito' : 'Integrante agregado con éxito'}`, detail: `${integrantesAgregados.value.length > 1 ? `Se agregaron ${integrantesAgregados.value.lengh} integrantes nuevos al curso` : `Se agregó un nuevo integrante al curso`}`, life: 4000 })
            integrantesAgregados.value = []
            internalVisible.value = false
            await cursoStore.getIntegrantes(props.value.CURSO_ID)
        }
        console.log(json)
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })
    }
}

onMounted(() => {
    resolver.value = zodResolver(schema)
})


</script>

<template>
    <Dialog v-model:visible="internalVisible" modal :draggable="false" position="center" header="Agregar integrantes"
        style="width: 35rem;">
        <Message severity="success" class="mt-2 mb-4"> Puede agregar más de un <b>integrante</b> a la vez.</Message>
        <Form ref="form" v-slot="$form" @submit="onSubmit" :resolver="resolver" :initialValues="initialValues">
            <div class="flex gap-2">
                <Select variant="filled" name="integrante" :options="integrantesAgregables" filter optionLabel="NOMBRES"
                    placeholder="Seleccione un usuario" class="w-full flex-1">
                    <template #value="slotProps">
                        <div v-if="slotProps.value" class="flex items-center">
                            <div>{{ slotProps.value.NOMBRES }} {{ slotProps.value.APELLIDOS }}</div>
                        </div>
                        <span v-else>{{ slotProps.placeholder }}</span>
                    </template>
                    <template #option="slotProps">
                        <div class="flex items-center gap-2">
                            <div class="font-semibold">
                                {{ slotProps.option.NOMBRES }}
                                {{ slotProps.option.PRIMER_APELLIDO }}
                                {{ slotProps.option.SEGUNDO_APELLIDO }}
                            </div>
                            <Tag class="w-auto self-start" severity="secondary" :value="slotProps.option.NOMBRE_ROL">
                            </Tag>
                        </div>
                    </template>
                </Select>
                <Button type="submit" severity="secondary" class="shrink-0 self-start" icon="pi pi-plus"></Button>
            </div>
            <div class="my-2">
                <Message v-if="$form.integrante?.invalid" severity="error" variant="simple">
                    {{ $form.integrante?.error.message }}
                </Message>
                <Message v-if="showError" severity="warn" variant="simple">
                    <i class="pi pi-info-circle me-2"></i>
                    {{ showError }}
                </Message>
            </div>
        </Form>
        <div v-for="(integrante, index) in integrantesAgregados" :key="index">
            <div class="flex items-center gap-2 p-2 px-4 border rounded-lg border-gray-200 dark:border-gray-600 shadow">
                <!-- <Avatar size="small" shape="circle" :label="(integrante.NOMBRES
                    ? integrante.NOMBRES.trim().charAt(0).toUpperCase()
                    : ''
                ) +
                    (integrante.PRIMER_APELLIDO
                        ? integrante.PRIMER_APELLIDO.trim().charAt(0).toUpperCase()
                        : ''
                    )
                    " /> -->
                <div class="flex flex-col">
                    <span class="text-gray-600 dark:text-gray-300">{{ integrante.NOMBRES }} {{
                        integrante.PRIMER_APELLIDO }}
                        {{
                            integrante.SEGUNDO_APELLIDO }}</span>
                    <Tag class="w-auto self-start" severity="secondary" :value="integrante.NOMBRE_ROL"></Tag>
                </div>
                <Button class="ml-auto" severity="danger" variant="text" icon="pi pi-times"
                    @click="removerIntegrante(index)"></Button>
            </div>
        </div>
        <div class="flex justify-end mt-2">
            <Button severity="success"
                :label="integrantesAgregados.length > 1 ? 'Añadir integrantes' : 'Añadir integrante'" icon="pi pi-plus"
                :disabled="!integrantesAgregados.length" @click="agregarIntegrantes"></Button>
        </div>
    </Dialog>
</template>