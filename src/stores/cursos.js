import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import instance from '@/api'

export const cursosStore = defineStore('cursos', () => {
  const cursos = ref(null)
  const integrantes = ref([])
  const integrantesAgregables = ref([])

  async function getCurso(idInstitucion) {
    const response = await instance('Instituciones/Cursos', {
      method: 'GET',
      params: { institucion: parseInt(idInstitucion) },
    })
    cursos.value = response.data?.message || []
  }

  async function insertCurso(json) {
    const response = await instance('Cursos/', { method: 'POST', data: json })
    return response
  }

  async function deleteCurso(idCurso) {
    const response = await instance('Cursos/Eliminar', {
      method: 'PUT',
      data: { curso: parseInt(idCurso) },
    })
    return response
  }

  async function getIntegrantes(idCurso) {
    const response = await instance('/Cursos/Integrante', {
      method: 'GET',
      params: { curso: parseInt(idCurso) },
    })
    integrantes.value = response.data?.message || []
  }

  async function getUsuariosAgregables(idCurso, idInstitucion) {
    const response = await instance('Cursos/Agregables/', {
      method: 'GET',
      params: { institucion: parseInt(idInstitucion), curso: parseInt(idCurso) },
    })
    integrantesAgregables.value = response.data?.message || []
  }

  async function insertIntegrante(json) {
    const response = await instance('Cursos/Integrante/', { method: 'POST', data: json })
    return response
  }

  async function deleteIntegrante(idIntegrante) {
    const response = await instance('Cursos/Integrante/Eliminar', {
      method: 'PUT',
      data: { integrante: parseInt(idIntegrante) },
    })
    return response
  }

  async function updateCurso(json) {
    const response = await instance('Cursos/', { method: 'PUT', data: json })
    return response
  }

  return {
    cursos,
    integrantes,
    integrantesAgregables,
    getCurso,
    insertCurso,
    deleteCurso,
    getIntegrantes,
    getUsuariosAgregables,
    insertIntegrante,
    deleteIntegrante,
    updateCurso,
  }
})
