<script setup>
import { computed, defineAsyncComponent } from 'vue';
import { useRoute } from 'vue-router';
import { usePermissions } from '@/composables/usePermissions';

import TablaActividadesPasadas from './dashboard/TablaActividadesPasadas.vue';
import TablaActividadesProximas from './dashboard/TablaActividadesProximas.vue';

const route = useRoute()
const { can } = usePermissions()

const puedoVerComponente1 = computed(() => can('componente1:ver'))
const Component = defineAsyncComponent(() => import('@/components/dashboard/Component.vue'))
</script>

<template>
    <section>
        <p class="text-2xl mb-4 text-gray-500">{{ route.meta.label }}</p>
    </section>
</template>