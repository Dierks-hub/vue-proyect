<script setup>
import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';

import { usuariosStore } from '@/stores/usuarios';
import EditarUsuario from '@/views/usuarios/ficha_usuario/EditarUsuario.vue';

const usuarioStore = usuariosStore()
const { dataUsuario } = storeToRefs(usuarioStore)

const isEditing = ref(false)

const props = defineProps({
    usuarioId: { type: String, required: true }
})

watch(() => props.usuarioId, async (newValue) => {
    if (newValue) {
        isEditing.value = false
        await usuarioStore.getUsuario(newValue)
    }
}, { immediate: true })


const modoEdicion = () => {
    isEditing.value = true
}

const usuario = computed(() =>
    Array.isArray(dataUsuario.value) && dataUsuario.value.length > 0
        ? dataUsuario.value[0]
        : null
)


</script>

<template>
    <Card v-if="usuario && !isEditing" class="border border-gray-200 dark:border-gray-600 col-span-3">
        <template #title>
            <div class="flex justify-between">
                <div>
                    <i class="pi pi-user me-2"></i>
                    <span>Información Personal</span>
                </div>
                <div>
                    <Button severity="secondary" icon="pi pi-pencil" label="Editar" @click="modoEdicion"></Button>
                </div>
            </div>

        </template>
        <template #content>
            <div class="grid grid-cols-3 gap-2">
                <span><strong>Nombre</strong>
                    {{ dataUsuario[0].NOMBRES }}
                    {{ dataUsuario[0].PRIMER_APELLIDO }}
                    {{ dataUsuario[0].SEGUNDO_APELLIDO }}
                </span>
                <span><strong>RUT:</strong>
                    {{ dataUsuario[0].RUT || 'No registrado' }}
                </span>
                <span v-if="!dataUsuario[0].RUT"><strong>IPE:</strong>
                    {{ dataUsuario[0].IPE }}
                </span>
                <span><strong>Dirección:</strong>
                    {{ dataUsuario[0].DIRECCION || 'No registrada' }}
                </span>
                <span><strong>País de origen:</strong>
                    {{ dataUsuario[0].NACIONALIDAD || 'No registrada' }}
                </span>
                <span><strong>Genero:</strong>
                    {{ dataUsuario[0].GENERO || 'No registrado' }}
                </span>
                <span><strong>Sexo:</strong>
                    {{ dataUsuario[0].SEXO || 'No registrado' }}
                </span>
                <span><strong>Fecha de nacimiento:</strong>
                    {{ dataUsuario[0].FECHA_NACIMIENTO || 'No registrada' }}
                </span>
            </div>

        </template>
        <template #footer>
            <div class="flex justify-end text-gray-400">
                <span>Ultima actualización: {{ dataUsuario[0].ULTIMA_MODIFICACION || 'No hay modificaciones'
                }}</span>
            </div>
        </template>
    </Card>
    <EditarUsuario v-else-if="usuario && isEditing" :value="dataUsuario" v-model:estado="isEditing"></EditarUsuario>
</template>