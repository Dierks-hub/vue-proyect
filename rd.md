sequenceDiagram
autonumber
participant U as Usuario
participant LV as LoginView.vue
participant AuthSvc as authService.ts (fetch)
participant API as Backend
participant Store as Pinia auth store
participant Router as Vue Router (guard)
participant View as DashboardView.vue
participant Can as (permissions)
participant W as Widgets (TaskTable/StatsChart/QuickForm)

    U->>LV: Enviar credenciales
    LV->>AuthSvc: login(credentials)
    AuthSvc->>API: POST /auth/login
    API-->>AuthSvc: { token, user, permissions }
    AuthSvc->>Store: setToken(token)
    AuthSvc->>Store: setUser(user)
    AuthSvc->>Store: setPermissions(permissions)
    Store-->>Router: estado actualizado
    LV->>Router: router.replace('/dashboard')

    Router->>Store: ¿cumple meta.requireAll/Any?
    Store-->>Router: Sí / No
    Router-->>U: Navega o redirige /forbidden

    View->>Can: ¿has('perm')? ¿hasAll([...])?
    Can->>Store: Consultar permisos (Set)
    Store-->>Can: true/false
    Can-->>View: Renderiza o no el widget
    View->>W: Carga asíncrona del widget (solo si permiso)
    W->>API: Llamadas de negocio (con token)
    API-->>W: Datos
