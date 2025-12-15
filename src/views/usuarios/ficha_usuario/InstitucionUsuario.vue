<script setup>
import { ref, watch } from 'vue';
import { storeToRefs } from 'pinia';

import { getEstadoUi } from '@/composables/useEstados';

import { usuariosStore } from '@/stores/usuarios';


const usuarioStore = usuariosStore()
const { dataInstitucion, dataPerfil } = storeToRefs(usuarioStore)

import FotoPerfilUsuario from './FotoPerfilUsuario.vue';

const props = defineProps({
    usuarioId: { type: String, required: true }
})

watch(() => props.usuarioId, async (newValue) => {
    if (newValue) {
        await usuarioStore.getRolesUsuario(newValue)
        await usuarioStore.getInstitucionesUsuario(newValue)
    }
}, { immediate: true })


</script>

<template>
    <Card class="border border-gray-200 dark:border-gray-600 min-w-80">
        <template #content>
            <div class="flex flex-col justify-center items-center">
                <FotoPerfilUsuario v-if="usuarioId" :usuarioId="usuarioId"></FotoPerfilUsuario>
                <div class="mt-4">
                    <span></span>
                </div>
                <div class="mt-4 space-y-2 w-full">
                    <i class="pi pi-graduation-cap me-2"></i>
                    <span>Información Académica</span>
                    <hr class="text-gray-200">
                    <div v-if="dataInstitucion && dataInstitucion.length > 0 && dataPerfil && dataPerfil.length > 0"
                        class="flex flex-col">
                        <span><strong>Institución:</strong> {{ dataInstitucion[0].NOMBRE_INSTITUCION }}</span>
                        <span><strong>Rol:</strong> {{ dataPerfil[0].NOMBRE_ROL }}</span>
                        <span><strong class="me-1">Estado:</strong>
                            <Badge class="ml-auto" severity="secondary" :value="dataInstitucion[0].ESTADO"
                                v-bind="getEstadoUi(dataInstitucion[0].ESTADO_ID)"></Badge>
                        </span>
                    </div>
                </div>
            </div>
        </template>
    </Card>
</template>