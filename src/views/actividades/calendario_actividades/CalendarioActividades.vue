<script setup>
// VARIABLES
import { ref, onMounted, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
// FULL CALENDAR
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import timeGridPlugin from '@fullcalendar/timegrid'
import esLocale from '@fullcalendar/core/locales/es';
// STORE 
import { actividadesStore } from '@/stores/actividades'
import { cursosStore } from '@/stores/cursos'

import SelectGeneralidades from '@/components/SelectGeneralidades.vue'

const cursoStore = cursosStore()
const { cursos } = storeToRefs(cursoStore)

const actividadStore = actividadesStore()
const { actividadesVigentes } = storeToRefs(actividadStore)

// COMPONENTES
// import AgregarEvento from '@/view/actividades/calendario_actividades/AgregarEvento.vue'
import AgregarActividad from './AgregarActividad.vue'

const visible = ref(false);
const calendarRef = ref(null)
const detalleVisible = ref(false)
const actividadSeleccionada = ref(null)
const institucionSelected = ref(null)
const cursoSelected = ref(null)

actividadStore.getActivities()

watch(institucionSelected, async (newValue) => {
    if (newValue) {
        await actividadStore.getActivities({ institucion: parseInt(newValue), curso: cursoSelected.value ? parseInt(cursoSelected.value) : '' })
        await cursoStore.getCurso(newValue)
    }
})

watch(cursoSelected, async (newValue) => {
    if (newValue) {
        await actividadStore.getActivities({ institucion: institucionSelected.value ? parseInt(institucionSelected.value) : '', curso: parseInt(newValue) })
    }
})



function parseFecha(fechaStr) {
    const [dia, mes, resto] = fechaStr.split('/')
    const [anio, horaStr] = resto.split(' ')
    const [hora, minuto] = horaStr.split(':')

    return new Date(
        Number(anio),
        Number(mes) - 1,
        Number(dia),
        Number(hora),
        Number(minuto)
    )
}

const events = computed(() =>
    (actividadesVigentes.value ?? []).map(a => ({
        id: a.ACTIVIDAD_ID,
        title: a.TIPO,
        start: parseFecha(a.HORARIO_INICIO),
        end: parseFecha(a.HORARIO_TERMINO),
        backgroundColor: a.COLOR,
        borderColor: a.COLOR,
        extendedProps: {
            actividad: a
        }
    }))
)

const weekendBackgroundEvents = [
    {
        daysOfWeek: [0, 6],
        display: 'background',
        backgroundColor: '#656565',
    }
]

const baseCalendarOptions = {
    customButtons: {
        myCustomButton: {
            icon: '',
            text: 'Agregar actividad',
            click: function () {
                visible.value = true
            }
        }

    },

    headerToolbar: {
        left: 'prev,next today myCustomButton',
        center: 'title',
        right: 'dayGridMonth,timeGridWeek,timeGridDay'
    },
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    initialView: 'dayGridMonth',
    locale: esLocale,
    selectable: true,
    eventClick(info) {
        actividadSeleccionada.value = info.event.extendedProps.actividad
        detalleVisible.value = true
    }

}

const calendarOptions = computed(() => ({
    ...baseCalendarOptions,
    events: [...events.value, ...weekendBackgroundEvents]
}))

const limpiarFiltros = () => {
    institucionSelected.value = null
    cursoSelected.value = null
}

</script>

<template>
    <Card>
        <template #content>
            <div class="grid grid-cols-[auto_1fr] gap-4 p-5">
                <aside class="border border-gray-300 rounded mt-[66px] shadow">

                    <div class="px-4 mt-4">
                        <div class="flex justify-between items-center">
                            <div>
                                <span>Filtros de actividades</span>
                            </div>
                            <div>
                                <Button severity="secondary" icon="pi pi-filter-slash" variant="outlined"
                                    @click="limpiarFiltros"></Button>
                            </div>
                        </div>
                        <div class="mt-2 w-full grid grid-cols-1 gap-4">
                            <div class="flex flex-col gap-1">
                                <span>Institución</span>
                                <SelectGeneralidades v-model="institucionSelected" type="instituciones">
                                </SelectGeneralidades>
                            </div>
                            <div class="flex flex-col gap-1">
                                <span>Curso</span>
                                <Select v-model="cursoSelected" variant="filled" :options="cursos"
                                    optionLabel="DESCRIPCION" optionValue="CURSO_ID" placeholder="Seleccione Curso"
                                    :disabled="!institucionSelected"></Select>
                            </div>
                        </div>

                    </div>
                </aside>
                <FullCalendar ref="calendarRef" :options="calendarOptions" style="width: auto;" />
            </div>
        </template>
    </Card>
    <AgregarActividad v-model="visible"></AgregarActividad>

    <Dialog v-model:visible="detalleVisible" modal header="Detalle de actividad" :style="{ width: '30rem' }">
        <div v-if="actividadSeleccionada">
            <div class="grid grid-cols-2 space-y-2">
                <div class="flex col-span-2 gap-2 items-center">
                    <i class="pi pi-building"></i>
                    <strong>Institución:</strong>
                    <span> {{ actividadSeleccionada.NOMBRE_INSTITUCION }}</span>
                </div>
                <div class="flex items-center gap-2 col-span-2">
                    <strong>Tipo:</strong>
                    <p> {{ actividadSeleccionada.TIPO }}</p>
                </div>
                <div class="flex items-center gap-2 col-span-2">
                    <i class="pi pi-calendar"></i>
                    <strong>Fecha actividad:</strong>
                    <p> {{ actividadSeleccionada.HORARIO_INICIO.split(" ")[0] }}</p>
                </div>
                <div class="flex items-center gap-2">
                    <i class="pi pi-clock"></i>
                    <strong>Hora inicio:</strong>
                    <p> {{ actividadSeleccionada.HORARIO_INICIO.split(" ")[1] }}</p>
                </div>
                <div class="flex items-center gap-2">
                    <i class="pi pi-clock"></i>
                    <strong>Hora término:</strong>
                    <p> {{ actividadSeleccionada.HORARIO_TERMINO.split(" ")[1] }}</p>
                </div>
                <div class="flex items-center gap-2 col-span-2">
                    <i class="pi pi-palette"></i>
                    <strong>Color:</strong>
                    <i class="pi pi-circle-fill"
                        :style="{ color: actividadSeleccionada.COLOR, fontSize: '1.25rem' }"></i>
                </div>
            </div>
        </div>
    </Dialog>
</template>
