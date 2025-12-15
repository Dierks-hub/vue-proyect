<script setup>
import { ref } from 'vue';

import AgregarUsuario from './AgregarUsuario.vue';
import AgregarUsuarios from './AgregarUsuariosMasivo.vue';

const options = ref([
    { label: 'Registro manual de usuarios', value: 'manual', icon: 'pi pi-user' },
    { label: 'Registro masivo de usuarios', value: 'masivo', icon: 'pi pi-users' },
]);

const first = ref('manual')

</script>

<template>
    <section>
        <Card>
            <template #title>
                <SelectButton v-model="first" :options="options" :allowEmpty="false" optionLabel="label"
                    optionValue="value" dataKey="value" aria-labelledby="custom">
                    <template #option="slotProps">
                        <div class="flex gap-2">
                            <i :class="slotProps.option.icon"></i>
                            <span>{{ slotProps.option.label }}</span>
                        </div>
                    </template>
                </SelectButton>
            </template>
            <template #content>
                <AgregarUsuario v-if="first === 'manual'"></AgregarUsuario>
                <AgregarUsuarios v-else></AgregarUsuarios>
            </template>
        </Card>
    </section>
</template>