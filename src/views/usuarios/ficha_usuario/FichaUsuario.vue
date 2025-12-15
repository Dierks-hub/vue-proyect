<script setup>
import { onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';

import { useGeneralidadesStore } from '@/stores/generalidades';

import FotoPerfilUsuario from './FotoPerfilUsuario.vue';
import PersonalUsuario from './PersonalUsuario.vue';
import InstitucionUsuario from './InstitucionUsuario.vue';
import AgregarContacto from './AgregarContacto.vue';

const generalidadStore = useGeneralidadesStore()
const { nombresUsuarios } = storeToRefs(generalidadStore)

const usuarioSelected = ref(null)
const usuarioId = ref(null)

onMounted(async () => {
    await generalidadStore.getNombresUsuarios()
})

watch(usuarioSelected, (newValue) => {
    if (newValue) {
        usuarioId.value = newValue.USUARIO_ID || null
    }
})

</script>

<template>
    <section>
        <Card>
            <template #header>
                <div class="flex flex-col pt-6 px-6">
                    <span>Usuarios</span>
                    <Select v-model="usuarioSelected" variant="filled" :options="nombresUsuarios" filter
                        optionLabel="NOMBRES" placeholder="Seleccione un usuario" class="w-100">
                        <template #value="slotProps">
                            <div v-if="slotProps.value" class="flex items-center">
                                <div>{{ slotProps.value.NOMBRES }} {{ slotProps.value.APELLIDOS }}</div>
                            </div>

                            <span v-else>{{ slotProps.placeholder }}</span>
                        </template>

                        <template #option="slotProps">
                            <div class="flex items-center gap-2">
                                <div class="font-semibold">{{ slotProps.option.NOMBRES }} {{
                                    slotProps.option.APELLIDOS
                                    }}
                                </div>
                            </div>
                        </template>
                    </Select>
                </div>
            </template>
            <template #content>
                <div class="grid grid-cols-[auto_1fr] gap-4">
                    <InstitucionUsuario v-if="usuarioSelected" :usuarioId="usuarioId"></InstitucionUsuario>
                    <AgregarContacto v-if="usuarioSelected" :usuarioId="usuarioId"></AgregarContacto>
                    <PersonalUsuario v-if="usuarioSelected" :usuarioId="usuarioId"></PersonalUsuario>
                </div>
            </template>
        </Card>
    </section>
</template>