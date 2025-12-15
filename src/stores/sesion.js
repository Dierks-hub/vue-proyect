import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import instance from '@/api'

export const useSesionStore = defineStore('sesion', () => {
  const user = ref([])

  async function getUsuario(idUsuario) {
    const response = await instance('Usuarios/', {
      method: 'GET',
      params: { id: parseInt(idUsuario) },
    })
    user.value = response.data?.message || ''
  }

  return {
    user,
    getUsuario,
  }
})
