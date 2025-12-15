<script setup>
import { watch, computed, ref } from 'vue';
import { storeToRefs } from 'pinia';

import { useToast } from 'primevue/usetoast';

import { actividadesStore } from '@/stores/actividades'
import { cursosStore } from '@/stores/cursos'

import { zodResolver } from '@primevue/forms/resolvers/zod'
import schema from '@/form/actividad.agregar'

const cursoStore = cursosStore()
const { cursos } = storeToRefs(cursoStore)

const actividadStore = actividadesStore()
const { hitos, tipos, categorias, habilidades } = storeToRefs(actividadStore)

const emit = defineEmits(['update:modelValue'])
const props = defineProps({ modelValue: Boolean, })
const internalVisible = computed({ get: () => props.modelValue, set: (value) => emit('update:modelValue', value), })

const toast = useToast();

const institucionSelected = ref(null)
const resolver = zodResolver(schema)

const today = new (Date)

const form = ref(null)

const hitoSelected = ref(null)
const tipoSelected = ref(null)
const categoriaSelected = ref(null)
const habilidadSelected = ref(null)

const categoriaError = ref('')
const habilidadError = ref('')

const formatHour = (date) => {
    if (!date) return ''
    const d = new Date(date)
    const hours = String(d.getHours()).padStart(2, '0')
    const minutes = String(d.getMinutes()).padStart(2, '0')
    return `${hours}:${minutes}`
}

watch(institucionSelected, async (newValue) => {
    if (newValue) {
        await cursoStore.getCurso(newValue)
        await actividadStore.getHitos()
    }
});

watch(hitoSelected, async (newValue) => {
    tipoSelected.value = null
    categoriaSelected.value = null
    habilidadSelected.value = null

    form.values?.setValue('tipo_actividad', null)
    form.values?.setValue('categoria', null)
    form.values?.setValue('habilidad', null)

    tipos.value = []
    categorias.value = []
    habilidades.value = []

    if (!newValue) return
    await actividadStore.getTypes(newValue)
})

watch(tipoSelected, async (newValue) => {
    categoriaSelected.value = null
    habilidadSelected.value = null

    form.values?.setValue('categoria', null)
    form.values?.setValue('habilidad', null)

    categorias.value = []
    habilidades.value = []

    if (!newValue) return
    await actividadStore.getCategories(newValue)
})

watch(categoriaSelected, async (newValue) => {
    categoriaError.value = ''

    habilidadSelected.value = null
    habilidades.value = []

    if (!newValue) return
    await actividadStore.getAbilities(newValue)
})

watch(habilidadSelected, async (newValue) => {
    habilidadError.value = ''
})

watch(internalVisible, (newValue) => {
    if (!newValue) {
        institucionSelected.value = null
        hitoSelected.value = null
        tipoSelected.value = null
        categoriaSelected.value = null
        habilidadSelected.value = null

        hitos.value = []
        tipos.value = []
        categorias.value = []
        habilidades.value = []
    }
})

const addActividad = async ({ valid, values }) => {
    categoriaError.value = ''
    habilidadError.value = ''

    const requiereCategoria = categorias.value.length > 0
    const requiereHabilidad = habilidades.value.length > 0

    const categoriaId = categoriaSelected.value
    const habilidadId = habilidadSelected.value

    if (requiereCategoria && !categoriaId) {
        categoriaError.value = 'Seleccione una categoría'
        return
    }

    if (requiereHabilidad && !habilidadId) {
        habilidadError.value = 'Seleccione una habilidad'
        return
    }
    if (!valid) return


    const formData = {
        ...values,
        categoria: categoriaId ?? null,
        habilidad: habilidadId ?? null,
        hora_inicio: formatHour(values.hora_inicio),
        hora_termino: formatHour(values.hora_termino)
    }

    if (!requiereCategoria) {
        delete formData.categoria
        delete formData.habilidad
    } else if (!requiereHabilidad) {
        delete formData.habilidad
    }

    console.log(formData)
    try {
        const response = await actividadStore.insertActivity(formData)
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Registrada con éxito', detail: `${response.data?.message}`, life: 4000 })
            internalVisible.value = false
            await actividadStore.getActivities()
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })
    }
}

const initialValues = {
    curso: '',
    hito: '',
    tipo_actividad: '',
    categoria: null,
    habilidad: null,
    fecha_inicio: '',
    hora_inicio: '',
    hora_termino: '',
    descripcion: '',
    link_encuesta: '',
}


</script>

<template>
    <Dialog v-model:visible="internalVisible" :draggable="false" modal header="Crear Actividad"
        :style="{ width: '35rem' }">
        <div class="flex flex-col gap-2">
            <span class="font-semibold">Seleccionar institución</span>
            <SelectGeneralidades v-model="institucionSelected" type="instituciones"></SelectGeneralidades>
        </div>
        <Form ref="form" v-slot="$form" v-if="institucionSelected" :resolver="resolver" @submit="addActividad"
            :initialValues="initialValues">
            <div class="grid grid-cols-2 mt-2 gap-3">

                <div class="flex flex-col gap-2 col-span-2">
                    <span>Curso</span>
                    <Select :options="cursos" variant="filled" name="curso" optionLabel="DESCRIPCION"
                        optionValue="CURSO_ID" placeholder="Seleccione el curso">
                    </Select>
                    <Message v-if="$form.curso?.invalid" severity="error" size="small" variant="simple">
                        {{ $form.curso.error?.message }}
                    </Message>
                </div>

                <div class="flex flex-col gap-2 col-span-1">
                    <span>Hito</span>
                    <Select v-model="hitoSelected" name="hito" :options="hitos" optionLabel="DESCRIPCION"
                        optionValue="HITO_ID" variant="filled" placeholder="Ejemplo: Difusión"></Select>
                    <Message v-if="$form.hito?.invalid" severity="error" size="small" variant="simple">
                        {{ $form.hito.error?.message }}
                    </Message>
                </div>

                <div v-if="hitoSelected && tipos && tipos.length > 0" class="flex flex-col gap-2 col-span-1">
                    <span>Tipo</span>
                    <Select v-model="tipoSelected" name="tipo_actividad" :options="tipos" optionLabel="DESCRIPCION"
                        optionValue="TIPO_ACTIVIDAD_ID" variant="filled" placeholder="Ejemplo: Olimpiadas"></Select>
                    <Message v-if="$form.tipo_actividad?.invalid" severity="error" size="small" variant="simple">
                        {{ $form.tipo_actividad.error?.message }}
                    </Message>
                </div>

                <div v-if="tipoSelected && categorias && categorias.length > 0" class="flex flex-col gap-2 col-span-1">
                    <span>Categoria</span>
                    <Select v-model="categoriaSelected" name="categoria" :options="categorias" optionLabel="DESCRIPCION"
                        optionValue="CATEGORIA_ID" variant="filled"
                        placeholder="Seleccione una categoria, ejemplo: Maneras de pensar"></Select>
                    <Message v-if="$form.categoria?.invalid" severity="error" size="small" variant="simple">
                        {{ $form.categoria.error?.message }}
                    </Message>
                    <Message v-if="categoriaError" severity="error" size="small" variant="simple">
                        {{ categoriaError }}
                    </Message>
                </div>

                <div v-if="categoriaSelected && habilidades && habilidades.length > 0"
                    class="flex flex-col gap-2 col-span-1">
                    <span>Habilidad</span>
                    <Select v-model="habilidadSelected" name="habilidad" :options="habilidades"
                        optionLabel="DESCRIPCION" optionValue="HABILIDAD_ID" variant="filled"
                        placeholder="Seleccione una habilidad, ejemplo: Metacognición"></Select>
                    <Message v-if="$form.habilidad?.invalid" severity="error" size="small" variant="simple">
                        {{ $form.habilidad.error?.message }}
                    </Message>
                    <Message v-if="habilidadError" severity="error" size="small" variant="simple">
                        {{ habilidadError }}
                    </Message>

                </div>

                <div class="flex flex-col col-span-2 gap-2">
                    <span>Fecha de actividad</span>
                    <DatePicker variant="filled" name="fecha_inicio" updateModelType="string" :manualInput="false"
                        showIcon fluid :minDate="today" dateFormat="dd/mm/yy" placeholder="Fecha y hora de inicio" />
                    <Message v-if="$form.fecha_inicio?.invalid" severity="error" size="small" variant="simple">
                        {{ $form.fecha_inicio.error?.message }}
                    </Message>
                </div>

                <div class="flex flex-col col-span-2 gap-2 xl:col-span-1">
                    <span>Hora de inicio</span>
                    <DatePicker variant="filled" name="hora_inicio" showIcon fluid iconDisplay="input" timeOnly
                        placeholder="Hasta qué hora dura">
                        <template #inputicon="slotProps">
                            <i class="pi pi-clock" @click="slotProps.clickCallback" />
                        </template>
                    </DatePicker>
                    <Message v-if="$form.hora_inicio?.invalid" severity="error" size="small" variant="simple">
                        {{ $form.hora_inicio.error?.message }}
                    </Message>
                </div>

                <div class="flex flex-col col-span-2 gap-2 xl:col-span-1">
                    <span>Hora de término</span>
                    <DatePicker variant="filled" name="hora_termino" showIcon fluid iconDisplay="input" timeOnly
                        placeholder="Hasta qué hora dura">
                        <template #inputicon="slotProps">
                            <i class="pi pi-clock" @click="slotProps.clickCallback" />
                        </template>
                    </DatePicker>
                    <Message v-if="$form.hora_termino?.invalid" severity="error" size="small" variant="simple">
                        {{ $form.hora_termino.error?.message }}
                    </Message>
                </div>

                <div class="flex flex-col col-span-2 gap-2 xl:col-span-2">
                    <span>Encuesta</span>
                    <InputText name="link_encuesta" type="url" variant="filled" placeholder="Link de la encuesta" />
                    <Message v-if="$form.link_encuesta?.invalid" severity="error" size="small" variant="simple">
                        {{ $form.link_encuesta.error?.message }}
                    </Message>
                </div>

                <div class="flex flex-col col-span-2 gap-2 xl:col-span-2">
                    <FloatLabel variant="on">
                        <Textarea name="descripcion" id="on_label" rows="5" cols="30" style="resize: none"
                            class="w-full" />
                        <label for="on_label">Descripción</label>
                    </FloatLabel>
                    <Message v-if="$form.descripcion?.invalid" severity="error" size="small" variant="simple">
                        {{ $form.descripcion.error?.message }}
                    </Message>
                </div>

            </div>
            <div class="flex mt-4 justify-end">
                <Button type="submit" severity="success" icon="pi pi-plus" label="Generar actividad"></Button>
            </div>
        </Form>
    </Dialog>
</template>