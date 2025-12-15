<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { storeToRefs } from 'pinia';

import { useGeneralidadesStore } from '@/stores/generalidades'
import { cursosStore } from '@/stores/cursos';
import { institucionesStore } from '@/stores/instituciones';

const institucionStore = institucionesStore()
const cursoStore = cursosStore()

import { useToast } from 'primevue/usetoast';
const toast = useToast();

const useGeneralidad = useGeneralidadesStore()
const { especialidadesGeneralidades } = useGeneralidad;
const { especialidades } = storeToRefs(useGeneralidad);

import schema from '@/form/curso.validador';
import SelectGeneralidades from '@/components/SelectGeneralidades.vue';


const niveles = ref([
    { label: 'TERCERO', value: '3' },
    { label: 'CUARTO', value: '4' },
])
const letras = [
    "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
    "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"
];

const listaCursos = ref([])
const showError = ref('')
const institucionSelected = ref(null)
const form = ref(null)

const props = defineProps({ modelValue: Boolean, institucion: { type: String, default: null } })
const emit = defineEmits(['update:modelValue'])
const internalVisible = computed({ get: () => props.modelValue, set: (value) => { emit('update:modelValue', value) } })

const dataInstitucion = ref(null)

const resolver = ref(null)
onMounted(() => {
    resolver.value = zodResolver(schema)
})

const onSubmit = ({ valid, values }) => {
    if (!valid) return
    console.log(values)
    const espeExiste = especialidades.value.find((e) => e.ESPECIALIDAD === values.especialidad.trim().toLowerCase().replace(/\s+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()))
    const nivel = niveles.value.find((n) => n.value === values.numero)
    const existe = listaCursos.value.some((curso) =>
        curso.anio === values.anio &&
        curso.letra === values.letra &&
        curso.numero === values.numero &&
        curso.especialidad === values.especialidad.toUpperCase()
    )
    if (existe) {
        showError.value = "Este curso ya existe"
        return
    }
    if (!espeExiste) {
        especialidades.value.push({ ESPECIALIDAD: values.especialidad.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) })
    }
    listaCursos.value.push({ ...values, nivel: nivel.label, institucion: props.institucion })
    showError.value = ''
    form.value?.reset()
}

const removerCurso = (index) => {
    listaCursos.value.splice(index, 1)
}

const agregarCursos = async () => {
    if (listaCursos.value.length === 0) {
        showError.value = ''
        return
    }
    try {
        const json = { ...listaCursos.value }
        const response = await cursoStore.insertCurso(json)
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Agregado con éxito', detail: `${listaCursos.value.length > 1 ? 'Cursos agregados correctamente' : 'Curso agregado correctamente'}`, life: 4000 })
            internalVisible.value = false
            await cursoStore.getCurso(props.institucion)
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })

    }
}

watch(internalVisible, async (visible) => {
    if (!visible) {
        listaCursos.value = []
        showError.value = ''
        institucionSelected.value = null
    } else {
        const response = await institucionStore.getInstitucionDetail(props.institucion)
        dataInstitucion.value = response.data?.message || []
    }
})

</script>

<template>
    <Dialog v-model:visible="internalVisible" modal :draggable="false" position="center" header="Nuevos cursos"
        style="width: 35rem;">
        <Message severity="success" class="mt-2 mb-4"> Puedes vincular más de un <b>curso</b> a la misma
            institución.
        </Message>
        <Form v-slot="$form" ref="form" :resolver="resolver" @submit="onSubmit">
            <div class="grid grid-cols-3 gap-2">

                <div v-if="dataInstitucion && dataInstitucion.length > 0" class="flex flex-col gap-2 col-span-3">
                    <span>Seleccionar institución</span>
                    <InputText v-model="dataInstitucion[0].NOMBRE_INSTITUCION" :disabled="true"></InputText>
                </div>
                <div class="flex flex-col gap-2 col-span-2">
                    <span>Nivel</span>
                    <Select name="numero" :options="niveles" optionLabel="label" optionValue="value"
                        placeholder="Ejemplo: Tercero, Cuarto" variant="filled"></Select>
                    <Message v-if="$form.numero?.invalid" severity="error" size="small" variant="simple">{{
                        $form.numero.error?.message }}</Message>
                </div>
                <div class="flex flex-col gap-2 col-span-1">
                    <span>Letra</span>
                    <Select name="letra" :options="letras" placeholder="A-Z" variant="filled"></Select>
                    <Message v-if="$form.letra?.invalid" severity="error" size="small" variant="simple">{{
                        $form.letra.error?.message }}</Message>
                </div>
                <div class="flex flex-col gap-2 xl:col-span-3">
                    <span>Especialidad</span>
                    <Select name="especialidad" variant="filled" :options="especialidades" optionLabel="ESPECIALIDAD"
                        editable optionValue="ESPECIALIDAD"
                        placeholder="Seleccione una especialidad ejemplo: Electronica"></Select>
                    <Message v-if="$form.especialidad?.invalid" severity="error" size="small" variant="simple">{{
                        $form.especialidad.error?.message }}</Message>
                </div>
                <div class="flex flex-col gap-2 col-span-3">
                    <span>Año curricular</span>
                    <DatePicker inputClass="w-full" variant="filled" name="anio" dateFormat="yy" view="year" showIcon
                        updateModelType="string" placeholder="Año desde donde partira en vigencia"
                        :minDate="new Date(new Date().getFullYear(), 0, 1)" :manualInput="false" />
                    <Message v-if="$form.anio?.invalid" severity="error" size="small" variant="simple">{{
                        $form.anio.error?.message }}</Message>
                </div>
            </div>
            <div class="flex justify-end my-2">
                <Button type="submit" severity="secondary" label="Añadir a la lista"></Button>
            </div>
            <Message v-if="showError" severity="error" variant="simple">
                <i class="pi pi-info-circle me-2"></i>
                {{ showError }}
            </Message>
        </Form>

        <div v-if="listaCursos.length > 0" class="space-y-2">
            <template v-for="(curso, index) in listaCursos" :key="index">
                <div
                    class="flex justify-between items-center p-2 px-8 border rounded-lg border-gray-200 dark:border-gray-600 shadow">
                    <div class="space-x-2">
                        <span class="text-gray-600 dark:text-gray-300">Nivel de curso: {{ curso.numero }}{{
                            curso.letra }} {{ curso.nivel }}</span>
                        <div class="text-gray-400">
                            <span v-if="curso.especialidad.length > 0"><i class="pi pi-star me-2"></i>Especialidad:
                                <Tag severity="secondary">{{ curso.especialidad }}</Tag>
                            </span>
                            /
                            <span><i class="pi pi-calendar me-2"></i> Año curricular: {{ curso.anio }}</span>
                        </div>
                    </div>
                    <div>
                        <Button icon="pi pi-times" class="p-button-rounded" variant="text" severity="danger"
                            @click="removerCurso(index)" />
                    </div>
                </div>
            </template>
        </div>
        <div v-else
            class="flex flex-col items-center justify-center border rounded-lg p-8 border-gray-300 dark:border-gray-500">
            <i class="pi pi-plus-circle text-gray-500" style="font-size: 2rem"></i>
            <p class="font-medium text-gray-600 dark:text-gray-300">No has añadido ningun curso aun para agregar
            </p>
        </div>

        <div class="flex justify-end mt-2">
            <Button severity="success" label="Registrar nuevos cursos" icon="pi pi-plus"
                :disabled="!listaCursos.length > 0" @click="agregarCursos"></Button>
        </div>
    </Dialog>
</template>