import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import instance from '@/api'

export const usuariosStore = defineStore('usuarios', () => {
  const dataContacto = ref(null)
  const dataUsuario = ref(null)
  const dataPerfil = ref(null)
  const dataInstitucion = ref(null)

  async function insertUsuario(json) {
    const response = await instance('Usuarios/', { method: 'POST', data: json })
    return response
  }

  async function insertDatosContacto(json) {
    const response = await instance('Usuarios/Contactos', { method: 'POST', data: json })
    return response
  }

  async function getUsuario(idUsuario) {
    const response = await instance('Usuarios/', {
      method: 'GET',
      params: { id: parseInt(idUsuario) },
    })
    dataUsuario.value = response.data?.message || ''
  }

  async function getDatosContactos(idUsuario) {
    const response = await instance('Usuarios/Contactos', {
      method: 'GET',
      params: { usuario: parseInt(idUsuario) },
    })
    dataContacto.value = response.data?.message || ''
  }

  async function getRolesUsuario(idUsuario) {
    const response = await instance('Roles/Usuario', {
      method: 'GET',
      params: { usuario: parseInt(idUsuario) },
    })
    dataPerfil.value = response.data?.message || ''
  }

  async function getInstitucionesUsuario(idUsuario) {
    const response = await instance('Instituciones/Usuario', {
      method: 'GET',
      params: { usuario: parseInt(idUsuario) },
    })
    dataInstitucion.value = response.data?.message || ''
  }

  async function getProfilePicture(idUsuario) {
    const response = await instance('Usuarios/FotoPerfil', {
      method: 'GET',
      skipSuccessAlert: true,
      params: { usuario: parseInt(idUsuario) },
    })
    return response
  }

  async function insertProfilePicture(formData) {
    const response = await instance('Usuarios/FotoPerfil', {
      method: 'POST',
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response
  }

  async function deleteDatosContacto(idContacto) {
    const response = await instance('Usuarios/Contactos/Eliminar', {
      method: 'PUT',
      data: { idcontacto: parseInt(idContacto) },
    })
    return response
  }

  async function updateDatosContacto(json) {
    const response = await instance('Usuarios/Contactos', { method: 'PUT', data: json })
    return response
  }

  async function updateUsuario(json) {
    const response = await instance('Usuarios/', { method: 'PUT', data: json })
    return response
  }
  return {
    dataPerfil,
    dataUsuario,
    dataContacto,
    dataInstitucion,
    insertUsuario,
    insertDatosContacto,
    getProfilePicture,
    getInstitucionesUsuario,
    getDatosContactos,
    getRolesUsuario,
    getUsuario,
    deleteDatosContacto,
    updateDatosContacto,
    updateUsuario,
    insertProfilePicture,
  }
})
