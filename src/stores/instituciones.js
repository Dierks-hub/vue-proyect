import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import instance from '@/api'

export const institucionesStore = defineStore('instituciones', () => {
  const estados = ref(false)
  const instituciones = ref([])
  const cursos = ref([])
  const coloresUsados = computed(() =>
    instituciones.value.map((inst) => inst.COLOR).filter((color) => color != null && color != ''),
  )

  async function getInstituciones() {
    const response = await instance('Instituciones/', { method: 'GET' })
    instituciones.value = response.data?.message || []
  }

  async function insertInstituciones(json) {
    const response = await instance('Instituciones/', { method: 'POST', data: json })
    return response
  }

  async function updateInstitucion(json) {
    const response = await instance('Instituciones/', { method: 'PUT', data: json })
    return response
  }

  async function updateEstadoInstitucion(json) {
    const response = await instance('Instituciones/Estado', { method: 'PUT', data: json })
    return response
  }

  async function getCursosInstituciones(idInstitucion) {
    const response = await instance('Instituciones/Cursos', {
      method: 'GET',
      params: { institucion: parseInt(idInstitucion) },
    })
    cursos.value = response.data?.message || []
  }

  async function getInstitucionDetail(idInstitucion) {
    const response = await instance('Instituciones/Detalle', {
      method: 'GET',
      params: { institucion: parseInt(idInstitucion) },
    })
    return response
  }

  return {
    estados,
    instituciones,
    coloresUsados,
    getInstituciones,
    insertInstituciones,
    updateInstitucion,
    updateEstadoInstitucion,
    getCursosInstituciones,
    getInstitucionDetail,
  }
})
