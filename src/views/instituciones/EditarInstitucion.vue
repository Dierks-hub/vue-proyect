<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { storeToRefs } from 'pinia';
import schema from '@/form/institucion.validador.';
import { zodResolver } from "@primevue/forms/resolvers/zod";

import { institucionesStore } from '@/stores/instituciones';
const institucionStore = institucionesStore()
const { coloresUsados } = storeToRefs(institucionStore);

import { useToast } from 'primevue/usetoast';
const toast = useToast();

const pop = ref(null)
const form = ref(null);
const resolver = ref(null)
const selectedPrimary = ref(null)
const showerror = ref('');
const coloresDisponibles = computed(() => primaryColors.filter((color) => !coloresUsados.value.includes(color)))
const popToggle = (event) => { pop.value.toggle(event) }

const props = defineProps({ modelValue: Boolean, value: { type: Object } })
const emit = defineEmits(['update:modelValue'])
const internalVisible = computed({ get: () => props.modelValue, set: (value) => emit('update:modelValue', value), })

const formData = ref({
    nombre: '',
    rbd: '',
    telefono: '',
    direccion: '',
    correo: '',
    comuna: '',
})

const initialValues = computed(() => {
    const inst = props.value || {}
    return {
        nombre: inst.NOMBRE_INSTITUCION ?? '',
        rbd: inst.RBD ?? '',
        telefono: inst.TELEFONO ?? '',
        direccion: inst.DIRECCION_INSTITUCION ?? '',
        correo: inst.CORREO ?? '',
        comuna: inst.COMUNA ?? '',
    }
})

const primaryColors = [
    "#0ea5e9", "#22c55e", "#84cc16", "#f97316", "#facc15",
    "#06b6d4", "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7",
    "#ec4899", "#f43f5e", "#0891b2", "#2563eb", "#1d4ed8",
    "#0369a1", "#0f766e", "#10b981", "#059669", "#16a34a",
    "#15803d", "#dc2626", "#ea580c", "#b91c1c", "#ef4444",
    "#991b1b", "#7f1d1d", "#eab308", "#ca8a04", "#a16207",
    "#854d0e", "#d946ef", "#c026d3", "#a21caf", "#86198f",
    "#701a75", "#14b8a6", "#0d9488", "#2dd4bf", "#34d399",
    "#64748b", "#475569", "#334155", "#1e293b", "#d63031",
    "#ff6b6b", "#4ecdc4", "#45b7d1", "#96ceb4", "#feca57",
    "#ff9ff3", "#54a0ff", "#5f27cd", "#00d2d3", "#ff9f43",
    "#10ac84", "#ee5a24", "#0984e3", "#fd79a8", "#a29bfe",
    "#ffeaa7", "#dfe6e9", "#ff7675", "#00cec9", "#6c5ce7",
    "#fab1a0", "#74b9ff", "#55efc4", "#81ecec", "#00b894",
    "#b2bec3", "#636e72", "#2d3436", "#fdcb6e", "#e84393",
    "#e17055",

];

function selectPrimary(color) {
    selectedPrimary.value = color;
    showerror.value = ''
    pop.value.hide()
}

watch(internalVisible, (visible) => {
    if (!visible) {
        selectedPrimary.value = null
    }
})

watch(() => props.value, (newValue) => {
    if (newValue && newValue.COLOR) {
        selectedPrimary.value = newValue.COLOR
    } else {
        selectedPrimary.value = null
    }
}, { immediate: true })

onMounted(() => {
    resolver.value = zodResolver(schema)

})

const onSubmit = async ({ valid, values }) => {
    if (!selectedPrimary.value) return showerror.value = 'Seleccione un color para la institución'
    if (!valid) return
    try {
        formData.value = { ...values, color: selectedPrimary.value, institucion: props.value.INSTITUCION_ID }
        const response = await institucionStore.updateInstitucion(formData.value);
        if (response.status === 200) {
            institucionStore.getInstituciones()
            toast.add({ severity: 'success', summary: 'Modificado con éxito', detail: `La institución “${values.nombre}” se actualizo correctamente.`, life: 4000 })
            internalVisible.value = false
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })
    }
}
</script>

<template>
    <Dialog v-model:visible="internalVisible" modal :draggable="false" :header="`Modificar`" style="width: 35rem;">
        <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="onSubmit">
            <div class="grid grid-cols-2 gap-2">
                <div class="flex flex-col gap-2 col-span-2">
                    <span>Nombre</span>
                    <div class="grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-center">
                        <InputText name="nombre" placeholder="Ingrese el nombre de la institución" variant="filled" />
                        <Button v-tooltip.bottom="'Color institución'" :class="[!selectedPrimary ? '' : '']"
                            :icon="!selectedPrimary ? 'pi pi-palette' : 'pi pi-'" @click="popToggle"
                            :style="selectedPrimary ? { backgroundColor: selectedPrimary } : {}" variant="outlined" />
                        <Message v-if="$form.nombre?.invalid" severity="error" size="small" variant="simple">{{
                            $form.nombre.error?.message }}</Message>
                    </div>
                    <Transition>
                        <Message v-if="!selectPrimary || showerror" severity="error" size="small" variant="simple">
                            {{ showerror }}</Message>
                    </Transition>
                </div>
                <div class="flex flex-col gap-2 col-span-1">
                    <span>RBD (Rol Base de Datos)</span>
                    <InputText name="rbd" placeholder="Télefono de la institución" variant="filled"></InputText>
                    <Message v-if="$form.rbd?.invalid" severity="error" size="small" variant="simple">{{
                        $form.rbd.error?.message }}</Message>
                </div>
                <div class="flex flex-col gap-2 col-span-1">
                    <span>Télefono</span>
                    <InputText name="telefono" placeholder="Télefono de la institución" variant="filled"></InputText>
                    <Message v-if="$form.telefono?.invalid" severity="error" size="small" variant="simple">{{
                        $form.telefono.error?.message }}</Message>
                </div>
                <div class="flex flex-col gap-2 col-span-2">
                    <span>Dirección de la institución</span>
                    <InputText name="direccion" placeholder="Ubicación del establecimiento" variant="filled">
                    </InputText>
                    <Message v-if="$form.direccion?.invalid" severity="error" size="small" variant="simple">{{
                        $form.direccion.error?.message }}</Message>
                </div>
                <div class="flex flex-col gap-2 col-span-1">
                    <span>Correo de la Institución</span>
                    <InputText name="correo" placeholder="Ejemplo@institución.cl" variant="filled"></InputText>
                    <Message v-if="$form.correo?.invalid" severity="error" size="small" variant="simple">{{
                        $form.correo.error?.message }}</Message>
                </div>
                <div class="flex flex-col gap-2 col-span-1">
                    <span>Comuna</span>
                    <SelectGeneralidades name="comuna" type="comunas"></SelectGeneralidades>
                    <Message v-if="$form.comuna?.invalid" severity="error" size="small" variant="simple">{{
                        $form.comuna.error?.message }}</Message>
                </div>
            </div>
            <div class="flex justify-end mt-2">
                <Button type="submit" severity="success" label="Confirmar" icon="pi pi-check" />
            </div>
        </Form>
    </Dialog>
    <Popover ref="pop">
        <div class="space-y-4">
            <span class="">Paleta de colores</span>
            <hr class="text-gray-200">
            <div class="grid grid-cols-8 gap-2">
                <button v-for="color in coloresDisponibles" :key="color" type="button"
                    class="color-dot w-[22px] rounded-full"
                    :class="{ 'color-dot--selected': color === selectedPrimary }" :style="{ backgroundColor: color }"
                    @click="selectPrimary(color)" />
            </div>
        </div>
    </Popover>
</template>
<style scoped>
.color-dot {
    width: 22px;
    height: 22px;
    border-radius: 9999px;
    /* círculo */
    border: 2px solid transparent;
    cursor: pointer;
}

/* “anillo” cuando está seleccionado */
.color-dot--selected {
    box-shadow: 0 0 0 2px #0f172a;
    /* aro exterior */
    border-color: #ffffff;
    /* aro interior */
}
</style>