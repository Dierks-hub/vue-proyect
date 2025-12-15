<script setup>
import { computed, ref } from 'vue';
import { zodResolver } from '@primevue/forms/resolvers/zod'

import { usuariosStore } from '@/stores/usuarios';
import { formatRut } from '@/composables/useRutFormateador';

import { useToast } from 'primevue/usetoast';
const toast = useToast();

import SelectGeneralidades from '@/components/SelectGeneralidades.vue';
import schema from '@/form/usuario.editar.validador';

const usuarioStore = usuariosStore()
const props = defineProps({ value: { type: Object }, estado: { type: Boolean, default: false } })

const emit = defineEmits(['update:estado'])


const today = new Date()
const maxDate = new Date(today.getFullYear() - 15, today.getMonth(), today.getDate())

const resolver = zodResolver(schema)

const form = ref(null)
const initialValues = ref({

    rut: formatRut(props.value[0].RUT) ?? '',
    ipe: props.value[0].IPE ?? '',
    fecha_nacimiento: props.value[0].FECHA_NACIMIENTO ?? '',
    direccion: props.value[0].DIRECCION ?? '',
    sexo: props.value[0].SEXO ?? '',
    genero: props.value[0].GENERO ?? '',
    nacionalidad: props.value[0].NACIONALIDAD ?? '',
})

const cerrarEdicion = () => {
    emit('update:estado', false)
}

const onSubmit = async ({ valid, values }) => {
    if (!valid) return
    try {
        const formData = { ...values, usuario: props.value[0].USUARIO_ID, ipe: values.ipe ?? props.value[0].IPE ?? '' }
        const response = await usuarioStore.updateUsuario(formData)
        if (response.status === 200) {
            cerrarEdicion()
            toast.add({ severity: 'success', summary: 'Modificado con éxito', detail: `${response.data?.message}`, life: 4000 })
            await usuarioStore.getUsuario(props.value[0].USUARIO_ID)
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })
    }
}

</script>

<template>
    <Card class="border border-gray-200 dark:border-gray-600 col-span-3">
        <template #title>
            <div class="flex justify-between">
                <div>
                    <i class="pi pi-user me-2"></i>
                    <span>Información Personal</span>
                </div>
                <div class="flex items-center gap-2">

                </div>
            </div>
        </template>
        <template #content>
            <Form ref="form" v-slot="$form" :resolver="resolver" @submit="onSubmit" :initialValues="initialValues">
                <div class="grid grid-cols-3 gap-4">
                    <div class="flex flex-col gap-2">
                        <span>Nombre</span>
                        <InputText v-model="value[0].NOMBRES" disabled></InputText>
                    </div>
                    <div class="flex flex-col gap-2">
                        <span>Primer apellido</span>
                        <InputText v-model="value[0].PRIMER_APELLIDO" disabled></InputText>
                    </div>
                    <div class="flex flex-col gap-2">
                        <span>Segundo apellido</span>
                        <InputText v-model="value[0].SEGUNDO_APELLIDO" disabled></InputText>
                    </div>

                    <div v-if="!value[0].RUT" class="flex flex-col gap-2">
                        <span>IPE</span>
                        <InputText name="ipe" variant="filled" readonly />
                        <Message v-if="$form.ipe?.invalid" severity="error" size="small" variant="simple">
                            {{ $form.ipe.error?.message }}
                        </Message>
                    </div>
                    <div class="flex flex-col gap-2">
                        <span>RUT</span>
                        <InputMask name="rut" variant="filled" placeholder="Ejemplo: 12.345.678-9" mask="99.999.999-*"
                            :autoClear="false">
                        </InputMask>
                        <Message v-if="$form.rut?.invalid" severity="error" size="small" variant="simple">{{
                            $form.rut.error?.message }}</Message>
                    </div>
                    <div class="flex flex-col gap-2">
                        <span>Dirección</span>
                        <InputText name="direccion" variant="filled"></InputText>
                        <Message v-if="$form.direccion?.invalid" severity="error" size="small" variant="simple">{{
                            $form.direccion.error?.message }}</Message>
                    </div>
                    <div class="flex flex-col gap-2">
                        <span>Fecha de nacimiento</span>
                        <DatePicker name="fecha_nacimiento" inputClass="w-full" variant="filled" showIcon showClear
                            updateModelType="string" :manualInput="false" :maxDate="maxDate" dateFormat="dd/mm/yy"
                            placeholder="Ejemplo: 20/12/2005" />
                        <Message v-if="$form.fecha_nacimiento?.invalid" severity="error" size="small" variant="simple">
                            {{ $form.fecha_nacimiento.error?.message }}
                        </Message>
                    </div>
                    <div class="flex flex-col gap-2">
                        <span>Sexo</span>
                        <SelectGeneralidades name="sexo" type="sexos"></SelectGeneralidades>
                        <Message v-if="$form.sexo?.invalid" severity="error" size="small" variant="simple">{{
                            $form.sexo.error?.message }}</Message>
                    </div>
                    <div class="flex flex-col gap-2">
                        <span>Género</span>
                        <SelectGeneralidades name="genero" type="generos"></SelectGeneralidades>
                        <Message v-if="$form.genero?.invalid" severity="error" size="small" variant="simple">{{
                            $form.genero.error?.message }}</Message>
                    </div>
                    <div class="flex flex-col gap-2">
                        <span>País de origen</span>
                        <SelectGeneralidades name="nacionalidad" type="nacionalidad"></SelectGeneralidades>
                        <Message v-if="$form.nacionalidad?.invalid" severity="error" size="small" variant="simple">{{
                            $form.nacionalidad.error?.message }}</Message>
                    </div>
                </div>
                <div class="flex justify-end gap-2 mt-4">
                    <Button severity="danger" icon="pi pi-times" label="Descartar" @click="cerrarEdicion"></Button>
                    <Button type="submit" severity="success" icon="pi pi-check" label="Guardar cambio"></Button>
                </div>
            </Form>
        </template>

    </Card>
</template>