import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { tienePermisos } from '@/permission'

export function usePermissions() {
  const auth = useAuthStore()

  const rol = computed(() => (auth.usuario ? auth.usuario.rol : null))
  function can(permisoKey) {
    return tienePermisos(permisoKey, rol.value)
  }
  return {
    can,
  }
}
