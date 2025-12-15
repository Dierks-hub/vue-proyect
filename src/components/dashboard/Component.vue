<script setup>
import { computed } from 'vue';
import { usePermissions } from '@/composables/usePermissions';
import { PERM } from '@/permission/permissionKeys';

const { can } = usePermissions()

const editar = computed(() => can(PERM.COMPONENTE1_EDITAR))
const agregar = computed(() => can(PERM.COMPONENTE1_AGREGAR))

</script>

<template>
    <Card></Card>
    permiso para componente
    <span v-if="editar">Puede editar</span>
    <span v-if="agregar">Puede Agregar</span>
</template>