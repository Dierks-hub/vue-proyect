import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

import { tienePermisos } from '@/permission'
import { PERM } from '@/permission/permissionKeys'

import DefaultLayout from '@/layout/DefaultLayout.vue'
import AuthLayout from '@/layout/AuthLayout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/auth',
      component: AuthLayout,
      children: [
        {
          path: 'login',
          name: 'login',
          component: () => import('@/views/LoginView.vue'),
          meta: {
            layout: 'blank',
          },
        },
      ],
    },
    {
      path: '/',
      component: DefaultLayout,
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('@/views/DashboardView.vue'),
          meta: {
            requiresAuth: true,
            sidebar: true,
            icon: 'dashboard',
            label: 'Dashboard',
            perms: [PERM.DASHBOARD_VER],
          },
        },

        {
          path: 'instituciones',
          name: 'instituciones',
          component: () => import('@/views/InstitucionesView.vue'),
          meta: {
            requiresAuth: true,
            sidebar: true,
            icon: 'institutes',
            label: 'Instituciones',
            perms: [PERM.INSTITUCIONES_VER],
          },
        },
        {
          path: 'cursos',
          name: 'cursos',
          component: () => import('@/views/CursosView.vue'),
          meta: {
            requiresAuth: true,
            sidebar: true,
            icon: 'curses',
            label: 'Cursos',
            perms: [PERM.CURSOS_VER],
          },
        },
        {
          path: 'usuarios',
          name: 'usuarios',
          component: () => import('@/views/UsuariosView.vue'),
          children: [
            {
              path: 'registro',
              name: 'usuarios-registro',
              component: () => import('@/views/usuarios/registro_usuario/RegistroUsuarios.vue'),
              meta: { label: 'Registro usuario', sidebar: true },
              perm: [PERM.CHILDREN_USUARIO_REGISTRO_VER],
            },
            {
              path: 'ficha',
              name: 'usuarios-ficha',
              component: () => import('@/views/usuarios/ficha_usuario/FichaUsuario.vue'),
              meta: { label: 'Ficha usuarios', sidebar: true },
            },
          ],
          meta: {
            requiresAuth: true,
            sidebar: true,
            icon: 'personal',
            label: 'Usuarios',
            perms: [PERM.USUARIOS_VER],
          },
        },
        {
          path: 'actividades',
          name: 'actividades',
          component: () => import('@/views/ActividadesView.vue'),
          meta: {
            requiresAuth: true,
            sidebar: true,
            icon: 'local-activity',
            label: 'Actividades',
            perms: [PERM.ACTIVIDADES_VER],
          },
          children: [
            {
              path: 'listado',
              name: 'actividades-index',
              meta: { label: 'Listado', sidebar: true },
              component: () =>
                import('@/views/actividades/listado_actividad/ListadoActividades.vue'),
              perm: [PERM.CHILDREN_ACTIVIDAD_LISTADO_VER],
            },
            {
              path: 'calendario',
              name: 'calendario-actividades',
              meta: { label: 'Calendario', sidebar: true },
              component: () =>
                import('@/views/actividades/calendario_actividades/CalendarioActividades.vue'),
              perm: [PERM.CHILDREN_ACTIVIDAD_CALENDARIO_VER],
            },
            {
              path: ':idActividad',
              name: 'actividades-detalles',
              component: () => import('@/views/actividades/listado_actividad/DetalleActividad.vue'),
              meta: { requiresAuth: true },
              props: true,
            },
          ],
        },
      ],
    },
  ],
})

router.beforeEach((to, from) => {
  const auth = useAuthStore()

  // 1) Rutas que requieren auth
  const requiresAuth = to.matched.some((record) => record.meta?.requiresAuth)

  if (requiresAuth && !auth.isAutenticated) {
    if (to.name !== 'login') {
      return { name: 'login' }
    }
  }

  // 2) Rutas que requieren permisos
  const allPerms = to.matched.flatMap((record) => record.meta?.perms || [])

  if (allPerms.length > 0) {
    const rol = auth.usuario ? auth.usuario.rol : null
    const permitido = allPerms.some((permKey) => tienePermisos(permKey, rol))

    if (!permitido) {
      // Redirige a donde quieras (dashboard, 403, etc.)
      return { name: 'dashboard' }
    }
  }
})

export default router
