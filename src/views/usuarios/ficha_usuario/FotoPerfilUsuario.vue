<script setup>
import { ref, computed, watch } from 'vue';

import { useToast } from 'primevue/usetoast';

import { usuariosStore } from '@/stores/usuarios';

const usuarioStore = usuariosStore()
const env = import.meta.env.VITE_SERVER


const avatar = ref(null)
const avatarVersion = ref(0)
const avatarUrl = computed(() => {
    if (!avatar.value) return null
    const separator = avatar.value.includes('?') ? '&' : '?'
    return `${avatar.value}${separator}v=${avatarVersion.value}`
})

const toast = useToast();

const props = defineProps({
    usuarioId: { type: String, required: true }
})

watch(() => props.usuarioId, async (newValue) => {
    if (newValue) {
        const response = await usuarioStore.getProfilePicture(newValue)
        avatar.value = response.data?.message || ''
    }
}, { immediate: true })

const onFileSelect = async (event) => {
    const [file] = event.files || []
    const formData = new FormData()

    formData.append('usuario', props.usuarioId)
    formData.append('file', file)

    try {
        const response = await usuarioStore.insertProfilePicture(formData)
        if (response.status === 200) {
            toast.add({ severity: 'success', summary: 'Foto subida con éxito.', detail: `${response.data?.message}`, life: 4000 })
            const responseAvatar = await usuarioStore.getProfilePicture(parseInt(props.usuarioId))

            avatar.value = responseAvatar.data?.message || ''
            avatarVersion.value++
        }
    } catch (error) {
        toast.add({ severity: 'error', summary: 'Error', detail: `${error.response.data?.message}`, life: 4000 })
    }
}

</script>

<template>
    <Avatar v-if="avatarUrl" :image="avatarUrl" shape="circle" style="height: 10rem; width: 10rem; font-size: 3rem;"
        class="p-2 border-2 border-dashed border-gray-300 dark:border-gray-400"></Avatar>
    <Avatar v-else icon="pi pi-user" shape="circle" style="height: 10rem; width: 10rem; font-size: 3rem;"
        class="p-2 border-2 border-dashed border-gray-300 dark:border-gray-400"></Avatar>
    <div class="mt-4">
        <FileUpload mode="basic" name="file[]" :url="env + `/Usuarios/FotoPerfil`" customUpload auto accept="image/*"
            :maxFileSize="5000000" chooseIcon="pi pi-upload" chooseLabel="Subir foto" @select="onFileSelect" />
    </div>
</template>