<script setup>
import { ref, computed, watch } from 'vue'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { storeToRefs } from 'pinia';

import { useToast } from 'primevue/usetoast';
const toast = useToast();

import { cursosStore } from '@/stores/cursos';
const cursoStore = cursosStore()

import schema from '@/form/curso.editar.validador';

import { useGeneralidadesStore } from '@/stores/generalidades'
import EditarContacto from '../usuarios/ficha_usuario/EditarContacto.vue';

const useGeneralidad = useGeneralidadesStore()
const { especialidades } = storeToRefs(useGeneralidad);

const form = ref(null)
const resolver = ref(null)

const props = defineProps({ modelValue: Boolean, value: { type: Object } })
const emit = defineEmits(['update:modelValue'])
const internalVisible = computed({ get: () => props.modelValue, set: (value) => { emit('update:modelValue', value) } })

const niveles = ref([
    { label: 'TERCERO', value: '3' },
    { label: 'CUARTO', value: '4' },
])

const letras = [
    "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
    "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"
];

const formData = ref({
    numero: '',
    letra: '',
    especialidad: ''
})

const initialValues = computed(() => {
    const curso = props.value || {}
    return {
        numero: curso.NUMERO,
        letra: curso.LETRA,
        especialidad: curso.ESPECIALIDAD
    }
})

const onSubmit = async ({ valid, values }) => {
    if (!valid) return
    try {
        const nivel = niveles.value.find((n) => n.value === values.numero)
        formData.value = { ...values, institucion: parseInt(props.value.INSTITUCION_ID), curso: parseInt(props.value.CURSO_ID), nivel: nivel.label }
        const response = await cursoStore.updateCurso(formData.value)
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Modificado con éxito.', detail: `El curso ${props.value.DESCRIPCION} fue modificado con éxito.`, life: 4000 })
            await cursoStore.getCurso(props.value.INSTITUCION_ID)
            internalVisible.value = false
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })
    }
}

resolver.value = zodResolver(schema)



</script>

<template>
    <Dialog v-model:visible="internalVisible" modal :draggable="false" header="Modificar curso" style="width: 35rem;">
        <Form ref="form" :resolver="resolver" :initialValues="initialValues" @submit="onSubmit">
            <div class="grid grid-cols-3 gap-2">
                <div class="flex flex-col gap-2 col-span-2">
                    <span>Nivel</span>
                    <Select name="numero" :options="niveles" optionLabel="label" optionValue="value"
                        placeholder="Ejemplo: Tercero, Cuarto" variant="filled"></Select>
                </div>
                <div class="flex flex-col gap-2 col-span-1">
                    <span>Letra</span>
                    <Select name="letra" :options="letras" placeholder="A-Z" variant="filled"></Select>
                </div>
                <div class="flex flex-col gap-2 col-span-3">
                    <span>Especialidad</span>
                    <Select name="especialidad" variant="filled" :options="especialidades" optionLabel="ESPECIALIDAD"
                        editable optionValue="ESPECIALIDAD"
                        placeholder="Seleccione una especialidad ejemplo: Electronica"></Select>
                </div>
            </div>
            <div class="flex justify-end mt-2">
                <Button type="submit" severity="success" label="Modificar curso" icon="pi pi-pencil"></Button>
            </div>
        </Form>
    </Dialog>
</template>