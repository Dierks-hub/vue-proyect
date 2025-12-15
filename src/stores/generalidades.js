import { defineStore } from 'pinia'
import { ref } from 'vue'
import instance from '@/api'

export const useGeneralidadesStore = defineStore('generalidades', () => {
  const sexos = ref([])
  const paises = ref([])
  const generos = ref([])
  const comunas = ref([])
  const perfiles = ref([])
  const nombresUsuarios = ref([])
  const contactos = ref([])
  const indicadores = ref([])
  const instituciones = ref([])
  const especialidades = ref([])

  const loaded = ref(false)
  const loading = ref(false)

  async function cargarGeneralidades() {
    if (loaded.value || loading.value) return
    try {
      loading.value = true
      await Promise.all[
        (institucionesGeneralidades(),
        perfilesGeneralidades(),
        contactosGeneralidades(),
        paisesGeneralidades(),
        comunasGeneralidades(),
        sexosGeneralidades(),
        generosGeneralidades(),
        especialidadesGeneralidades(),
        getNombresUsuarios())
      ]
    } catch (error) {
    } finally {
      loading.value = false
      loaded.value = true
    }
  }

  async function institucionesGeneralidades(estado = 1) {
    try {
      const response = await instance('Instituciones/', {
        method: 'GET',
        params: { estado: estado },
      })
      instituciones.value = response.data?.message || []
    } catch (error) {
      console.log(error)
    }
  }

  async function perfilesGeneralidades() {
    try {
      const response = await instance('Generales/Roles', { method: 'GET' })
      perfiles.value = response.data?.message || []
    } catch (error) {}
  }

  async function contactosGeneralidades() {
    try {
      const response = await instance('Generales/Contactos', { method: 'GET' })
      contactos.value = response.data?.message || []
    } catch (error) {
      console.log(error)
    }
  }

  async function paisesGeneralidades() {
    try {
      const response = await instance('Generales/Paises', { method: 'GET' })
      paises.value = response.data.message?.map((p) => ({ label: p.PAIS, value: p.PAIS })) || []
    } catch {
      console.log(error)
    }
  }

  async function comunasGeneralidades() {
    try {
      const response = await instance('Generales/Comunas', { method: 'GET' })
      comunas.value =
        response.data?.message.map((c) => ({ label: c.COMUNA, value: c.COMUNA })) || []
    } catch {
      console.log(error)
    }
  }

  async function sexosGeneralidades() {
    try {
      const response = await instance('Generales/Sexos', { method: 'GET' })
      sexos.value = response.data.message?.map((s) => ({ label: s.SEXO, value: s.SEXO })) || []
    } catch {
      console.log(error)
    }
  }

  async function generosGeneralidades() {
    try {
      const response = await instance('Generales/Generos', { method: 'GET' })
      generos.value =
        response.data.message?.map((g) => ({ label: g.GENERO, value: g.GENERO })) || []
    } catch {
      console.log(error)
    }
  }

  async function indicadoresGeneralidades(idHabilidad) {
    try {
      const response = await instance('Generales/Indicadores', {
        method: 'GET',
        params: { habilidad: idHabilidad },
      })
      indicadores.value = response.data?.message || []
    } catch (error) {
      console.log(error)
    }
  }

  async function especialidadesGeneralidades() {
    try {
      const response = await instance('Generales/Especialidades', { method: 'GET' })
      especialidades.value = response.data?.message || []
    } catch {}
  }

  async function getNombresUsuarios() {
    const response = await instance('Usuarios/Nombres', { method: 'GET' })
    nombresUsuarios.value = response.data?.message || []
  }

  return {
    sexos,
    generos,
    nombresUsuarios,
    comunas,
    contactos,
    perfiles,
    especialidades,
    indicadores,
    instituciones,
    paises,
    generosGeneralidades,
    sexosGeneralidades,
    comunasGeneralidades,
    paisesGeneralidades,
    contactosGeneralidades,
    perfilesGeneralidades,
    institucionesGeneralidades,
    cargarGeneralidades,
    indicadoresGeneralidades,
    especialidadesGeneralidades,
    getNombresUsuarios,
  }
})
