import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { publicApi } from '@/api/public'

function decodeJwt(token) {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    )
    return JSON.parse(jsonPayload)
  } catch (error) {
    console.error('Error al decodificar token', error)
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('auth_token') || null)
  const usuario = ref(null)
  const cargando = ref(false)
  const error = ref(null)

  let refreshPromise = null

  const payload = computed(() => (token.value ? decodeJwt(token.value) : null))
  const expMs = computed(() => (payload.value?.exp ? payload.value.exp * 1000 : 0))

  const nbfMs = computed(() => (payload.value?.nbf ? payload.value.nbf * 1000 : 0))

  const isTokenValid = computed(() => {
    if (!token.value || !expMs.value) return false
    const now = Date.now()
    if (nbfMs.value && now < nbfMs.value) return false
    return now < expMs.value
  })

  const isTokenExpiringSoon = computed(() => {
    if (!isTokenValid.value) return false
    return expMs.value - Date.now() <= 60_000
  })

  function applyToken(receivedToken) {
    const payload = decodeJwt(receivedToken)

    const exp = payload?.exp ? payload.exp * 1000 : 0
    if (!exp || Date.now() >= exp) {
      logout()
      return false
    }

    token.value = receivedToken
    usuario.value = payload?.data || null
    localStorage.setItem('auth_token', receivedToken)
    console.log('Token applied:', receivedToken)
    console.log('Token payload:', payload)
    console.log('Token expiration (ms):', exp)
    return true
  }

  if (token.value) {
    if (!applyToken(token.value)) {
      token.value = null
    }
  }

  const isAutenticated = computed(() => isTokenValid.value)

  async function login(identificador, contraseña) {
    cargando.value = true
    error.value = null
    try {
      const response = await publicApi('/Usuarios/Login', {
        method: 'POST',
        data: { rut: identificador, password: contraseña },
      })

      const receivedToken = response.data?.message
      console.log('Login response token:', receivedToken)
      if (!receivedToken) throw new Error('Token no recibido desde el backend')
      if (!applyToken(receivedToken)) throw new Error('Token inválido o expirado')

      return true
    } catch (err) {
      console.error(err)
      error.value = 'Error al iniciar sesión'
      logout()
      return false
    } finally {
      cargando.value = false
    }
  }

  async function refreshToken() {
    if (refreshPromise) return refreshPromise

    refreshPromise = (async () => {
      const response = await publicApi('/Generales/RefreshToken', { method: 'GET' })
      const newToken = response.data?.message
      if (!newToken) throw new Error('Refresh no devolvió token')
      if (!applyToken(newToken)) throw new Error('Token refrescado inválido')
      return newToken
    })().finally(() => {
      refreshPromise = null
    })
    console.log('Refresh token promise created:', refreshPromise)
    return refreshPromise
  }

  function logout() {
    usuario.value = null
    token.value = null
    error.value = null
    localStorage.removeItem('auth_token')
  }

  return {
    token,
    usuario,
    cargando,
    error,
    isAutenticated,
    isTokenValid,
    isTokenExpiringSoon,
    login,
    refreshToken,
    logout,
  }
})
