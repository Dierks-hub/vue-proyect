<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { RouterView } from 'vue-router';

const route = useRoute()
const labels = computed(() => route.matched.filter(record => record.meta && record.meta.label).map(record => record.meta.label))

</script>

<template>
    <section>
        <p v-if="labels.length" class="text-2xl mb-4 text-gray-500">
            {{ labels.join(' / ') }}
        </p>
        <RouterView v-slot="{ Component }">
            <KeepAlive include="ListadoActividades">
                <component :is="Component"></component>
            </KeepAlive>
        </RouterView>
    </section>
</template>