<script setup>
import { ref, computed, watch } from 'vue';
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { storeToRefs } from 'pinia';

import { useToast } from 'primevue/usetoast';
const toast = useToast();

import { usuariosStore } from '@/stores/usuarios';
const usuarioStore = usuariosStore()

import { rutSchema, ipeSchema } from '@/form/usuario.registro';
import contactoRegistro from '@/form/contacto.registro';

import { cursosStore } from '@/stores/cursos';

const cursoStore = cursosStore()
const { cursos } = storeToRefs(cursoStore)


const today = new Date()
const maxDate = new Date(today.getFullYear() - 15, today.getMonth(), today.getDate())

const resolverContacto = zodResolver(contactoRegistro)
const resolver = computed(() => {
    return activacion.value
        ? zodResolver(ipeSchema)
        : zodResolver(rutSchema);
});

const showError = ref('')

const form = ref(null)
const formContacto = ref(null)

const activacion = ref(false)

const tieneInstitucion = ref(false)
const tieneCurso = ref(false)

const rolSelected = ref(null)
const institucionSelected = ref(null)
const cursoSelected = ref(null)
const contactosAgregados = ref([])
const contactoSelected = ref(null)

const initialValues = ref({
    activation: false, // False valida RUT 
    rut: '',
    ipe: '',
    nombres: '',
    primer_apellido: '',
    segundo_apellido: '',
    fecha_nacimiento: '',
    direccion: '',
    sexo: '',
    genero: '',
    nacionalidad: '',
    rol: '',
    fecha_inicio: '',
    fecha_fin: '',
    institucion: '',
    curso: '',
})

const onSubmit = async ({ valid, values }) => {
    if (contactosAgregados.value.length === 0) {
        showError.value = 'Debes agregar al menos un contacto para poder agregar.'
        return
    }
    if (!valid) {
        return
    }
    try {
        showError.value = ''
        const formData = { ...values, contactos: [...contactosAgregados.value] }

        if (formData.activation) {
            delete formData.rut
        } else {
            delete formData.ipe
        }

        const response = await usuarioStore.insertUsuario(formData)
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Agregado con éxito', detail: `Se inserto el usuario: ${formData.nombres} ${formData.primer_apellido} correctamente`, life: 4000 })

            activacion.value = false
            contactosAgregados.value = []

            institucionSelected.value = null
            cursoSelected.value = null
            cursos.value = []
            tieneInstitucion.value = false

            showError.value = ''

            form.value.reset()
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })
    }
}

const agregarContacto = ({ valid, values }) => {
    if (!valid) return
    if (contactosAgregados.value.find((c) => c.contacto === values.contacto)) {
        toast.add({ severity: 'warn', summary: 'Alerta', detail: 'Ya has añadido este contacto, prueba añadiendo otro distinto.', life: 4000 })
        return
    }
    showError.value = ''
    formContacto.value.reset()
    contactosAgregados.value.push(values)
    console.log(values)


}
const removerContacto = (index) => {
    contactosAgregados.value.splice(index, 1)
}

watch(contactoSelected, (newValue) => {
    if (newValue) {
        formContacto.value.reset?.contacto
    }
})

watch(rolSelected, async (newValue) => {
    // Contraparte , Docente , Alumno
    if (!['3', '4', '5'].includes(newValue)) {
        // No debería de tener institucion
        institucionSelected.value = null
        // No debería de tener curso
        cursoSelected.value = null
        // Vaciar array de cursos
        cursos.value = []
        // Ocultar selector de institución / curso
        tieneInstitucion.value = false
        return
    }
    tieneInstitucion.value = true
    tieneCurso.value = true

    if (['3'].includes(newValue)) {
        tieneCurso.value = false
        cursoSelected.value = null
        cursos.value = []
    }
})

watch(institucionSelected, async (newValue) => {
    if (newValue) {
        cursoSelected.value = null
        cursos.value = []
        if (['4', '5'].includes(newValue) && institucionSelected.value) {
            await cursoStore.getCurso(institucionSelected.value)
        }
    }
})

</script>

<template>
    <Form ref="form" v-slot="$form" @submit="onSubmit" :resolver="resolver" :initialValues="initialValues">
        <section class="grid grid-cols-2 auto-rows-fr gap-4">
            <Card class="row-span-2 border border-gray-200 dark:border-gray-600">
                <template #title>Datos personales</template>
                <template #content>
                    <Message class="my-4">
                        <div class="flex items-center gap-2">
                            <span> Activar el ingreso de IPE.</span>
                            <ToggleSwitch v-model="activacion" name="activation" />
                        </div>
                    </Message>
                    <div class="grid grid-cols-2 gap-4">
                        <div v-if="!activacion" class="flex flex-col gap-2 col-span-1">
                            <span>RUT</span>
                            <InputMask name="rut" variant="filled" placeholder="Ejemplo: 12.345.678-9"
                                mask="99.999.999-*"></InputMask>
                            <Message v-if="$form.rut?.invalid" severity="error" size="small" variant="simple">{{
                                $form.rut.error?.message }}</Message>
                        </div>
                        <div v-if="activacion" class="flex flex-col gap-2 col-span-1">
                            <span>IPE</span>
                            <InputMask name="ipe" variant="filled" placeholder="Ejemplo: 123.456.789-0"
                                mask="999.999.999-*"></InputMask>
                            <Message v-if="$form.ipe?.invalid" severity="error" size="small" variant="simple">{{
                                $form.ipe.error?.message }}</Message>
                        </div>
                        <div class="flex flex-col gap-2 col-span-1">
                            <span>Nombre completo</span>
                            <InputText name="nombres" variant="filled" placeholder="Ejemplo: Juanito Pérez"></InputText>
                            <Message v-if="$form.nombres?.invalid" severity="error" size="small" variant="simple">
                                {{ $form.nombres.error?.message }}
                            </Message>
                        </div>
                        <div class="flex flex-col gap-2 col-span-1">
                            <span>Primer apellido</span>
                            <InputText name="primer_apellido" variant="filled" placeholder="Ejemplo: Rojas, Araya">
                            </InputText>
                            <Message v-if="$form.primer_apellido?.invalid" severity="error" size="small"
                                variant="simple">
                                {{ $form.primer_apellido.error?.message }}
                            </Message>
                        </div>
                        <div class="flex flex-col gap-2 col-span-1">
                            <span>Segundo apellido</span>
                            <InputText name="segundo_apellido" variant="filled" placeholder="Ejemplo: González">
                            </InputText>
                            <Message v-if="$form.segundo_apellido?.invalid" severity="error" size="small"
                                variant="simple">
                                {{ $form.segundo_apellido.error?.message }}
                            </Message>
                        </div>
                        <div class="flex flex-col gap-2 col-span-1">
                            <span>Fecha nacimiento</span>
                            <DatePicker name="fecha_nacimiento" inputClass="w-full" variant="filled" showIcon showClear
                                updateModelType="string" :manualInput="false" :maxDate="maxDate" dateFormat="dd/mm/yy"
                                placeholder="Ejemplo: 20/12/2005" />
                            <Message v-if="$form.fecha_nacimiento?.invalid" severity="error" size="small"
                                variant="simple">
                                {{ $form.fecha_nacimiento.error?.message }}
                            </Message>
                        </div>
                        <div class="flex flex-col gap-2 col-span-1">
                            <span>Dirección</span>
                            <InputText name="direccion" variant="filled"
                                placeholder="Ejemplo: Av Los condores calle 2435"></InputText>
                            <Message v-if="$form.direccion?.invalid" severity="error" size="small" variant="simple">
                                {{ $form.direccion.error?.message }}
                            </Message>
                        </div>
                        <div class="flex flex-col gap-2 col-span-1">
                            <span>Sexo</span>
                            <SelectGeneralidades name="sexo" type="sexos"></SelectGeneralidades>
                            <Message v-if="$form.sexo?.invalid" severity="error" size="small" variant="simple">
                                {{ $form.sexo.error?.message }}
                            </Message>
                        </div>
                        <div class="flex flex-col gap-2 col-span-1">
                            <span>Género</span>
                            <SelectGeneralidades name="genero" type="generos"></SelectGeneralidades>
                            <Message v-if="$form.genero?.invalid" severity="error" size="small" variant="simple">
                                {{ $form.genero.error?.message }}
                            </Message>
                        </div>
                        <div class="flex flex-col gap-2 col-span-1">
                            <span>Pais de origen</span>
                            <SelectGeneralidades name="nacionalidad" type="nacionalidad"></SelectGeneralidades>
                            <Message v-if="$form.nacionalidad?.invalid" severity="error" size="small" variant="simple">
                                {{ $form.nacionalidad.error?.message }}
                            </Message>
                        </div>
                    </div>
                </template>
            </Card>
            <Card class="border border-gray-200 dark:border-gray-600">
                <template #title>Información de Institución</template>
                <template #content>
                    <div class="grid grid-cols-2 gap-4">
                        <div class="flex flex-col gap-2 col-span-2">
                            <span>Seleccionar perfil del usuario</span>
                            <SelectGeneralidades v-model="rolSelected" name="rol" type="perfiles"></SelectGeneralidades>
                            <Message v-if="$form.rol?.invalid" severity="error" size="small" variant="simple">
                                {{ $form.rol.error?.message }}
                            </Message>
                        </div>
                        <div class="flex flex-col gap-2 col-span-1">
                            <span>Inicio de vigencia</span>
                            <DatePicker name="fecha_inicio" updateModelType="string" :manualInput="false"
                                variant="filled" inputClass="w-full" :minDate="today" dateFormat="dd/mm/yy" showIcon
                                showClear placeholder="Seleccione fecha de inicio" />
                            <Message v-if="$form.fecha_inicio?.invalid" severity="error" size="small" variant="simple">
                                {{ $form.fecha_inicio.error?.message }}
                            </Message>
                        </div>
                        <div class="flex flex-col gap-2 col-span-1">
                            <span>Término de vigencia</span>
                            <DatePicker name="fecha_fin" updateModelType="string" :manualInput="false" variant="filled"
                                inputClass="w-full" :minDate="today" dateFormat="dd/mm/yy" showIcon showClear
                                placeholder="Seleccione fecha de término" />
                            <Message v-if="$form.fecha_fin?.invalid" severity="error" size="small" variant="simple">
                                {{ $form.fecha_fin.error?.message }}
                            </Message>
                        </div>
                        <div v-if="tieneInstitucion" class="flex flex-col gap-2 col-span-1">
                            <span>Institución</span>
                            <SelectGeneralidades v-model="institucionSelected" name="institucion" type="instituciones">
                            </SelectGeneralidades>
                            <Message v-if="$form.institucion?.invalid" severity="error" size="small" variant="simple">
                                {{ $form.institucion.error?.message }}
                            </Message>
                        </div>
                        <div v-if="institucionSelected && tieneCurso" class="flex flex-col gap-2 col-span-1">
                            <span>Curso</span>
                            <Select v-model="cursoSelected" name="curso" :options="cursos" variant="filled"
                                optionLabel="DESCRIPCION" optionValue="CURSO_ID" placeholder="Seleccione el curso" />
                            <Message v-if="$form.curso?.invalid" severity="error" size="small" variant="simple">
                                {{ $form.curso.error?.message }}
                            </Message>
                        </div>
                    </div>
                </template>
            </Card>

            <div class="grid grid-cols-2 gap-2">
                <Card class="border border-gray-200 dark:border-gray-600">
                    <template #title>Contactos</template>
                    <template #content>
                        <Form ref="formContacto" v-slot="$form" :resolver="resolverContacto" @submit="agregarContacto">
                            <div class="grid grid-cols-1 gap-4">
                                <div class="flex flex-col gap-2">
                                    <span>Tipos de contactos</span>
                                    <SelectGeneralidades v-model="contactoSelected" name="tipo_contacto"
                                        type="contactos">
                                    </SelectGeneralidades>
                                    <Message v-if="$form.tipo_contacto?.invalid" severity="error" size="small"
                                        variant="simple">
                                        {{ $form.tipo_contacto.error?.message }}
                                    </Message>
                                </div>
                                <div class="flex flex-col gap-2">
                                    <span>Valor contacto</span>
                                    <InputText name="contacto" variant="filled" placeholder="Valor nuevo contacto"
                                        class="w-full" />
                                    <Message v-if="$form.contacto?.invalid" severity="error" size="small"
                                        variant="simple">
                                        {{ $form.contacto.error?.message }}
                                    </Message>
                                    <Message v-if="showError" severity="warn" size="small" variant="simple">
                                        {{ showError }}
                                    </Message>
                                </div>
                            </div>
                            <Button type="submit" class="mt-4 w-full" severity="secondary"
                                label="Añadir contacto"></Button>
                        </Form>
                    </template>
                </Card>
                <Card v-if="contactosAgregados.length > 0" class="border border-gray-200 dark:border-gray-600">
                    <template #title>Contactos añadidos</template>
                    <template #content>
                        <div v-for="(contacto, index) in contactosAgregados" :key="index">
                            <InputGroup>
                                <InputText :modelValue="contacto.contacto" placeholder="Vote" variant="filled"
                                    readonly />
                                <InputGroupAddon>
                                    <Button icon="pi pi-times" severity="danger" @click="removerContacto(index)" />
                                </InputGroupAddon>
                            </InputGroup>
                        </div>
                    </template>
                </Card>
                <div v-else
                    class="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex flex-col justify-center items-center text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                        class="icon icon-tabler icons-tabler-outline icon-tabler-address-book-off">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                        <path
                            d="M8 4h10a2 2 0 0 1 2 2v10m-.57 3.399c-.363 .37 -.87 .601 -1.43 .601h-10a2 2 0 0 1 -2 -2v-12" />
                        <path d="M10 16h6" />
                        <path d="M11 11a2 2 0 0 0 2 2m2 -2a2 2 0 0 0 -2 -2" />
                        <path d="M4 8h3" />
                        <path d="M4 12h3" />
                        <path d="M4 16h3" />
                        <path d="M3 3l18 18" />
                    </svg>
                    <p class="text-lg">Aún no hay contactos.</p>
                    <p class="text-sm text-center">
                        Debes agregar al menos <b>1 contacto</b> para poder crear el usuario.
                    </p>
                </div>
            </div>
        </section>
        <div class="flex justify-end mt-4">
            <Button type="submit" severity="success" label="Agregar usuario" icon="pi pi-plus"></Button>
        </div>
    </Form>
</template>