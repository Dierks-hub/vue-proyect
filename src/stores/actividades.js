import { ref } from 'vue'
import { defineStore } from 'pinia'
import instance from '@/api'

export const actividadesStore = defineStore('actividades', () => {
  const actividadesVigentes = ref([])
  const actividades = ref([])
  const feedbacks = ref([])
  const asistencia = ref([])
  const archivos = ref([])
  const indicadoresAct = ref([])
  const actividadDetalle = ref(null)
  const hitos = ref(null)
  const tipos = ref(null)
  const categorias = ref(null)
  const habilidades = ref(null)

  async function insertActivity(json) {
    const response = await instance('Actividades/', { method: 'POST', data: json })
    return response
  }

  async function getActivities({ institucion = '', curso = '' } = {}) {
    const response = await instance('Actividades/', {
      method: 'GET',
      params: { institucion, curso },
    })
    actividadesVigentes.value = response.data?.message || []
  }

  async function getCursoActivities(idCurso) {
    const response = await instance('Actividades/Curso', {
      method: 'GET',
      params: { curso: parseInt(idCurso) },
    })
    actividades.value = response.data?.message || []
  }

  async function getActivity(idActividad) {
    const response = await instance('Actividades/Detalle', {
      method: 'GET',
      params: { actividad: parseInt(idActividad) },
    })
    actividadDetalle.value = response.data?.message[0] || []
  }

  async function getIndicadores(idActividad) {
    const response = await instance('Actividades/Indicadores', {
      method: 'GET',
      params: { actividad: parseInt(idActividad) },
    })
    indicadoresAct.value = response.data?.message || []
  }

  async function insertIndicadores(json) {
    const response = await instance('Actividades/Indicadores', { method: 'POST', data: json })
    return response
  }

  async function updateIndicadores(json) {
    const response = await instance('Actividades/Indicadores', { method: 'PUT', data: json })
    return response
  }

  async function insertAttendance(json) {
    const response = await instance('Asistencia/', { method: 'POST', data: json })
    return response
  }

  async function updateAttendance(json) {
    const response = await instance('Asistencia/', { method: 'PUT', data: json })
    return response
  }

  async function getActivityAttendance(idActividad) {
    const response = await instance('Asistencia/Actividad', {
      method: 'GET',
      params: { actividad: parseInt(idActividad) },
    })
    asistencia.value = response.data?.message || []
  }

  async function getActivityFiles(idActividad) {
    const response = await instance('Actividades/Archivos', {
      method: 'GET',
      params: { actividad: parseInt(idActividad) },
    })
    archivos.value = response.data?.message || []
  }

  async function deleteFile(idArchivo) {
    const response = await instance('Generales/Archivo', {
      method: 'DELETE',
      data: { archivo: parseInt(idArchivo) },
    })
    return response
  }

  async function closeActivity(idActividad) {
    const response = await instance('Actividades/Cerrar', {
      method: 'PUT',
      data: { actividad: parseInt(idActividad) },
    })
    return response
  }

  async function deleteActivityFeedback(idFeedback) {
    const response = await instance('Actividades/Feedback/Eliminar', {
      method: 'PUT',
      data: { feedback_id: parseInt(idFeedback) },
    })
    return response
  }

  async function updateActivityFeedback(json) {
    const response = await instance('Actividades/Feedback', { method: 'PUT', data: json })
    return response
  }

  async function insertFeedback(json) {
    const response = await instance('Actividades/Feedback', { method: 'POST', data: json })
    return response
  }

  async function getActivityFeedback(idActividad) {
    const response = await instance('Actividades/Feedback', {
      method: 'GET',
      params: { actividad: parseInt(idActividad) },
    })
    feedbacks.value = response.data?.message || []
  }

  async function downloadFile(idArchivo) {
    const response = await instance.get('Generales/Archivos', {
      responseType: 'blob',
      params: { archivo: parseInt(idArchivo) },
    })

    const blob = new Blob([response.data], { type: response.headers['content-type'] })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    const disposition = response.headers['content-disposition']

    const nombreArchivo =
      response.headers['content-disposition']?.split('filename=')[1]?.replace(/["']/g, '') ||
      'archivo.bin'

    link.href = url
    link.download = nombreArchivo
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
    return response
  }

  async function getHitos() {
    const response = await instance('Actividades/Hitos', { method: 'GET' })
    hitos.value = response.data?.message || []
  }

  async function getTypes(idHito) {
    const response = await instance('Actividades/Tipos', {
      method: 'GET',
      params: { hito: parseInt(idHito) },
    })
    tipos.value = response.data?.message || []
  }

  async function getCategories(idTipo) {
    const response = await instance('Actividades/Categorias', {
      method: 'GET',
      params: { tipo: parseInt(idTipo) },
    })
    categorias.value = response.data?.message || []
  }

  async function getAbilities(idCategoria) {
    const response = await instance('Actividades/Habilidades', {
      method: 'GET',
      params: { categoria: parseInt(idCategoria) },
    })
    habilidades.value = response.data?.message || []
  }

  return {
    actividades,
    hitos,
    tipos,
    categorias,
    habilidades,
    actividadesVigentes,
    archivos,
    feedbacks,
    indicadoresAct,
    actividadDetalle,
    asistencia,
    getActivities,
    getCursoActivities,
    getActivity,
    getIndicadores,
    insertIndicadores,
    updateIndicadores,
    insertAttendance,
    updateAttendance,
    getActivityAttendance,
    getActivityFiles,
    deleteFile,
    downloadFile,
    insertFeedback,
    getActivityFeedback,
    updateActivityFeedback,
    deleteActivityFeedback,
    closeActivity,
    getHitos,
    getTypes,
    getCategories,
    getAbilities,
    insertActivity,
  }
})
