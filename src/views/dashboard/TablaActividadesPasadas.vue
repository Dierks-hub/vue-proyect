<script setup>
import { ref } from 'vue';
import { storeToRefs } from 'pinia';

import { usuariosStore } from '@/stores/usuarios';

const usuarioStore = usuariosStore();
const { ultimasActividades } = storeToRefs(usuarioStore)


const filters = ref(null)

</script>

<template>
    <Card>
        <template #content>
            <DataTable ref="dt" size="small" :value="ultimasActividades" :paginator="true" :rows="9" :filters="filters"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                :rowsPerPageOptions="[9, 25, 50]"
                currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} Instituciones">
                <template #empty>
                    <div class="flex flex-col justify-center items-center text-gray-500 h-30 gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                            class="icon icon-tabler icons-tabler-outline icon-tabler-ticket">
                            <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                            <path d="M15 5l0 2" />
                            <path d="M15 11l0 2" />
                            <path d="M15 17l0 2" />
                            <path
                                d="M5 5h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-3a2 2 0 0 0 0 -4v-3a2 2 0 0 1 2 -2" />
                        </svg>
                        <p class="text-lg">No tienes actividades realizadas</p>
                        <p class="text-sm">
                            Crea una nueva <b>institución</b> o solicita que la registren en el sistema.
                        </p>
                    </div>
                </template>


            </DataTable>
        </template>
    </Card>

</template>