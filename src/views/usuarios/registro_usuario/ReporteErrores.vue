<script setup>
const props = defineProps({ errores: { type: Object } })

const issues = props.errores.message;
</script>

<template>
    <Card class="mt-8 bg-gray-100 shadow-none overflow-auto max-h-[300px] border border-gray-300 dark:border-gray-600">
        <template #title>
            <div class="flex items-center gap-2">
                <i class="pi pi-exclamation-triangle text-rose-700"></i>
                <span class="font-medium text-rose-700">Informe de errores</span>
            </div>
        </template>
        <template #content>
            <div v-for="(error, index) in issues" :key="index">
                <div class="">
                    <Message severity="error mt-2">
                        <div class="flex gap-2">
                            <span>{{ error.curso }}</span>
                            <span>{{ error.mensaje }}</span>
                            <span>{{ error.linea }}</span>
                        </div>
                    </Message>
                </div>
            </div>
        </template>
    </Card>
</template>