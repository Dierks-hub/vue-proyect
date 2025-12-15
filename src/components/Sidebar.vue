<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDark, useToggle } from '@vueuse/core'
import { RouterLink } from 'vue-router';
import IconsRoutes from '@/assets/icons/IconsRoutes.vue';
import { usePermissions } from '@/composables/usePermissions';
import { useAuthStore } from '@/stores/auth';
import { storeToRefs } from 'pinia';

const useAuth = useAuthStore()
const { usuario } = storeToRefs(useAuth)
const isDark = useDark({
    selector: 'html',
    attribute: 'data-theme',
    valueDark: 'dark',
    valueLight: 'light',
})
const toggleDark = useToggle(isDark)


const route = useRoute()
const router = useRouter()
const expanded = ref(false)
const openSection = ref(null)

const { can } = usePermissions()
const allRoutes = router.getRoutes()

const sidebarRoutes = computed(() => {
    return allRoutes
        // 1) Rutas de primer nivel que se muestran en el sidebar
        .filter((r) => {
            if (!r.meta?.sidebar) return false
            return r.path.split('/').length === 2 // '/dashboard', '/usuarios', etc.
        })
        // 2) Para cada ruta, calculamos visibilidad de padre + hijos
        .map((routeRecord) => {
            const parentPerms = routeRecord.meta?.perms || []

            // ¿El usuario puede ver el padre?
            const parentVisible =
                parentPerms.length === 0 ||
                parentPerms.some((permKey) => can(permKey))

            const rawChildren = routeRecord.children || []

            // Hijos visibles en el menú
            const children = rawChildren.filter((child) => {
                if (!child.meta?.sidebar) return false

                const childPerms = child.meta?.perms

                // Sin perms en el hijo → hereda los del padre
                if (!childPerms || childPerms.length === 0) {
                    return parentVisible
                }

                // Con perms propios → se evalúan contra el rol
                return childPerms.some((permKey) => can(permKey))
            })

            // ¿Esta ruta tiene hijos que, en general, van al sidebar?
            const hasSidebarChildren = rawChildren.some(
                (c) => c.meta?.sidebar
            )

            // Mostramos el padre solo si:
            //  - el usuario puede verlo, y
            //  - si tiene hijos de sidebar, al menos uno es visible
            //    (esto oculta secciones vacías, p.ej. para estudiante)
            const showParent =
                parentVisible &&
                (!hasSidebarChildren || children.length > 0)

            return showParent ? { ...routeRecord, children } : null
        })
        .filter(Boolean)
})


const toggleSection = (name) => {
    if (!expanded.value) expanded.value = true
    // openSections.value[name] = !openSections.value[name]
    openSection.value = openSection.value === name ? null : name
}
const hasSidebarChildren = (item) =>
    item.children && item.children.some(child => child.meta?.sidebar)

const isSectionActive = (item) =>
    route.matched.some(r => r.name === item.name)

const isSectionOpen = (item) => {
    if (!expanded.value) return false
    if (openSection.value !== null) {
        return openSection.value === item.name
    }

    return isSectionActive(item)
}

const handleLogout = () => {
    useAuth.logout()
    router.push({ name: 'login' })
}

</script>

<template>
    <aside class="h-screen z-20 sticky top-0">
        <nav class="sidebar-nav h-full flex flex-col bg-white dark:bg-[#0F172A] border-r border-gray-100 dark:border-gray-700 shadow-sm "
            :style="{ width: expanded ? '280px' : '80px' }">
            <div class="p-4 pb-2 flex justify-between items-center">
                <img src="/public/unap-color.webp" alt="" :class="['overflow-hidden', expanded ? 'w-32' : 'w-0']">
                <Button @click="expanded = !expanded"
                    class="border-gray-100 dark: bg-indigo-50 dark:bg-gray-700 dark:border-gray-700 dark:text-gray-300 text-black hover:bg-gray-300 dark:hover:bg-gray-800 font-medium rounded-lg p-3 cursor-pointer "
                    icon="pi pi-angle-left" unstyled>
                    <IconsRoutes :icon="expanded ? 'menu-close' : 'menu-open'"></IconsRoutes>
                </Button>
            </div>
            <ul class="flex gap-2 flex-1 flex-col px-3 mt-4">
                <li v-for="item in sidebarRoutes" :key="item.name" class="relative group">
                    <div v-if="hasSidebarChildren(item)">
                        <Button type="button" @click="toggleSection(item.name)"
                            class="flex items-center py-4 px-3 rounded-lg font-medium text-base w-full transition-colors"
                            :class="[
                                expanded ? 'justify-start' : 'justify-center',
                                isSectionActive(item)
                                    ? 'bg-indigo-50 text-indigo-700 dark:bg-slate-800 dark:text-indigo-300'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50'
                            ]" unstyled>
                            <template #default>
                                <IconsRoutes v-if="item.meta.icon" :icon="item.meta.icon" :class="[
                                    'shrink-0',
                                    isSectionActive(item)
                                        ? 'text-indigo-600 dark:text-indigo-300'
                                        : 'text-slate-400 dark:text-slate-500'
                                ]" />
                                <span class="truncate transition-all duration-200"
                                    :class="expanded ? 'ml-3 opacity-100 max-w-xs' : 'ml-0 opacity-0 max-w-0'">
                                    {{ item.meta.label }}
                                </span>
                                <div v-if="expanded" class="ml-auto transition-all duration-200 opacity-100 "
                                    :class="isSectionOpen(item) ? 'rotate-180' : 'rotate-0'">
                                    <IconsRoutes icon="arrow-down" />
                                </div>
                            </template>
                        </Button>
                        <Transition enter-active-class="transition-all duration-200 ease-out"
                            leave-active-class="transition-all duration-200 ease-in"
                            enter-from-class="max-h-0 opacity-0" enter-to-class="max-h-40 opacity-100"
                            leave-from-class="max-h-40 opacity-100" leave-to-class="max-h-0 opacity-0">
                            <ul v-if="isSectionOpen(item)">
                                <li v-for="child in item.children" :key="child.name">
                                    <RouterLink :to="{ name: child.name }" custom v-slot="{ isActive, href, navigate }">
                                        <a :href="href" @click="navigate" :class="[
                                            'flex items-center py-4 px-11 rounded-md transition-colors',
                                            isActive
                                                ? 'text-indigo-700 dark:text-indigo-300'
                                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-50'
                                        ]">
                                            <span class="truncate">
                                                {{ child.meta.label }}
                                            </span>
                                        </a>
                                    </RouterLink>
                                </li>
                            </ul>
                        </Transition>
                    </div>
                    <div v-else>
                        <RouterLink :to="{ name: item.name }" custom v-slot="{ isActive, href, navigate }">
                            <a :href="href" @click="navigate"
                                class="flex items-center py-4 px-3 rounded-lg font-medium text-base w-full transition-colors"
                                :class="[
                                    expanded ? 'justify-start' : 'justify-center',
                                    isActive
                                        ? 'bg-indigo-50 text-indigo-700 dark:bg-slate-800 dark:text-indigo-300'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50'
                                ]">
                                <IconsRoutes v-if="item.meta.icon" :icon="item.meta.icon" :class="[
                                    'shrink-0',
                                    isActive
                                        ? 'text-indigo-600 dark:text-indigo-300'
                                        : 'text-slate-400 dark:text-slate-500'
                                ]" />
                                <span class="truncate transition-all duration-200"
                                    :class="expanded ? 'ml-3 opacity-100 max-w-xs' : 'ml-0 opacity-0 max-w-0'">
                                    {{ item.meta.label }}
                                </span>
                            </a>
                        </RouterLink>
                    </div>
                    <span v-if="!expanded" class="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3
    rounded-md px-2 py-1 bg-indigo-100 dark:bg-slate-800
    text-indigo-800 dark:text-indigo-200 text-sm
    opacity-0 -translate-x-2
    transition-all duration-200
    group-hover:opacity-100 group-hover:translate-x-0
    z-30">
                        {{ item.meta.label }}
                    </span>
                </li>
            </ul>
            <div class="border-t border-gray-200 dark:border-gray-700 flex flex-col p-3 space-y-2">
                <Button @click="toggleDark()"
                    class="flex items-center justify-center gap-2 border border-gray-100 bg-gray-200 dark:bg-gray-700 dark:border-gray-700 text-black hover:bg-gray-300 dark:hover:bg-gray-800 font-medium rounded-lg p-1.5 py-3 cursor-pointer dark:text-gray-300"
                    severity="secondary" label="Modo noche" unstyled>
                    <template #default>
                        <IconsRoutes :icon="isDark ? 'moon-stars' : 'sun'"></IconsRoutes>
                        <span v-if="expanded" class="truncate transition-all duration-200 ml-3 opacity-100 max-w-xs">
                            {{ isDark ? 'Modo oscuro' : 'Modo claro' }}</span>
                    </template>
                </Button>
            </div>
            <div class="border-t border-gray-200 dark:border-gray-700 flex justify-center p-3">
                <Avatar label="JD" class="rounded-md"
                    :style="{ width: '4rem', height: '3.5rem', fontSize: '1.4rem' }" />
                <div :class="['flex  justify-between items-center overflow-hidden', expanded ? 'w-55 ml-3' : 'w-0']">
                    <div class="leading-4">
                        <h4 class="font-semibold">John Doe</h4>
                        <span class="text-xs text-gray-600">johndore@gmail.com</span>
                    </div>
                    <!-- <Button severity="secondary" icon="pi pi-cog" variant="text"></Button> -->
                    <Button severity="danger" icon="pi pi-sign-out" variant="text" class="p-button-rounded"
                        @click="handleLogout"></Button>
                </div>
            </div>
        </nav>
    </aside>
</template>
<style scoped>
.sidebar-nav {
    transition: width 0.25s ease-in-out;
}
</style>