<script setup>
import { onMounted } from 'vue';
import { useGeneralidadesStore } from '@/stores/generalidades';
import { storeToRefs } from 'pinia';

const useGeneralidades = useGeneralidadesStore();
const { sexos, generos, comunas, contactos, perfiles, instituciones, paises, } = storeToRefs(useGeneralidades);

onMounted(() => {
    useGeneralidades.cargarGeneralidades()
});

const props = defineProps({
    type: {
        type: String,
        required: true,
    },
})

const emit = defineEmits(['update:modelValue', 'change', 'blur', 'input', 'invalid'])

</script>

<template>
    <!-- Select de Instituciones -->
    <Select variant="filled" v-if="props.type === 'instituciones'" v-bind="$attrs" :modelValue="props.modelValue"
        @update:modelValue="(val) => emit('update:modelValue', val)" optionLabel="NOMBRE_INSTITUCION"
        optionValue="INSTITUCION_ID" :options="instituciones" placeholder="Seleccione Institución" class="w-full">
        <template #option="slotProps">
            <div class="max-w-44">
                {{ slotProps.option.NOMBRE_INSTITUCION }}
            </div>
        </template>
    </Select>

    <!-- Select de Comunas -->
    <Select variant="filled" v-if="props.type === 'comunas'" v-bind="$attrs" :modelValue="props.modelValue"
        @update:modelValue="(val) => emit('update:modelValue', val)" optionLabel="label" optionValue="value"
        :options="comunas" placeholder="Seleccione la comuna">
        <template #option="slotProps">
            <div class="truncate max-w-44">
                {{ slotProps.option.label }}
            </div>
        </template>
    </Select>

    <!-- Select de NACIONALIDAD -->
    <Select variant="filled" v-if="props.type === 'nacionalidad'" v-bind="$attrs" :modelValue="props.modelValue"
        @update:modelValue="(val) => emit('update:modelValue', val)" optionLabel="label" optionValue="value"
        :options="paises" placeholder="Seleccione la nacionalidad">
        <template #option="slotProps">
            <div class="truncate max-w-44">
                {{ slotProps.option.label }}
            </div>
        </template>
    </Select>

    <!-- Select de GENEROS -->
    <Select variant="filled" v-if="props.type === 'generos'" v-bind="$attrs" :modelValue="props.modelValue"
        @update:modelValue="(val) => emit('update:modelValue', val)" optionLabel="label" optionValue="value"
        :options="generos" placeholder="Seleccione el genero">
        <template #option="slotProps">
            <div class="truncate max-w-44">
                {{ slotProps.option.label }}
            </div>
        </template>
    </Select>

    <!-- Select de SEXOS -->
    <Select variant="filled" v-if="props.type === 'sexos'" v-bind="$attrs" :modelValue="props.modelValue"
        @update:modelValue="(val) => emit('update:modelValue', val)" optionLabel="label" optionValue="value"
        :options="sexos" placeholder="Seleccione el sexo">
        <template #option="slotProps">
            <div class="truncate max-w-44">
                {{ slotProps.option.label }}
            </div>
        </template>
    </Select>

    <!-- Select de Contactos -->
    <Select variant="filled" v-else-if="props.type === 'contactos'" v-bind="$attrs" :modelValue="props.modelValue"
        @update:modelValue="(val) => emit('update:modelValue', val)" optionLabel="DESCRIPCION" optionValue="TIPO_ID"
        dataKey="TIPO_ID" :options="contactos" placeholder="Seleccione Contacto" class="w-full">
        <template #option="slotProps">
            <div class="flex items-center gap-2">
                <i :class="['pi', slotProps.option.ICONO_CONTACTO]"></i>
                <span>{{ slotProps.option.DESCRIPCION }}</span>
            </div>
        </template>
    </Select>

    <!-- Select de Perfiles -->
    <Select variant="filled" v-else-if="props.type === 'perfiles'" v-bind="$attrs" :modelValue="props.modelValue"
        @update:modelValue="(val) => emit('update:modelValue', val)" optionLabel="NOMBRE_ROL" optionValue="ROL_ID"
        :options="perfiles" placeholder="Seleccione perfil de usuario">
        <template #option="slotProps">
            <div class="truncate max-w-44">
                {{ slotProps.option.NOMBRE_ROL }}
            </div>
        </template>
    </Select>
</template>
