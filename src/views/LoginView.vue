<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import { zodResolver } from '@primevue/forms/resolvers/zod'


import schema from '@/form/login.validador';

import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';

const resolver = zodResolver(schema)
const router = useRouter()
const useAuth = useAuthStore()

const form = ref(null)
const identificador = ref('')

const onSubmit = async ({ valid, values }) => {
    if (!valid) return
    console.log(values)
    const ok = await useAuth.login(values.user, values.password)
    if (ok) {
        router.push('/dashboard')
    }
}

function formatRut(value) {
    if (!value) return '';

    let clean = value.replace(/[^0-9kK]/g, '').toUpperCase();
    if (!clean) return '';

    let body = clean.slice(0, -1);
    let dv = clean.slice(-1);

    body = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return body ? `${body}-${dv}` : dv;
}

function onRutInput(event) {
    const raw = event.target.value;
    const formatted = formatRut(raw);

    // Actualiza lo que se ve en el input
    event.target.value = formatted;

    // Actualiza tu estado reactivo para el login
    identificador.value = formatted;
}

const base = import.meta.env.BASE_URL


</script>


<template>
    <section class="min-h-screen flex items-center justify-center bg-[#f9fafb]">
        <div class="grid grid-cols-2">
            <div
                class="flex flex-col justify-center items-center bg-u-primary-500 rounded-tl-lg rounded-bl-lg shadow p-12">
                <img :src="`${base}unap-blanco.webp`" alt="" class="h-20">
                <h1 class="text-lg font-bold mb-4 text-white">Bienvenido de Nuevo</h1>
                <!-- <p class="text-indigo-100 wrap-break-word">Nos alegra verte por aqui. Ingresa a tu cuenta para continuar
                    explorando.</p> -->
            </div>
            <div class="w-full max-w-sm shadow bg-white p-8 rounded-tr-lg rounded-br-lg">
                <h4 class="text-2xl font-bold mb-6 text-center">Inicia sesion en tu cuenta</h4>
                <Form v-slot="$form" ref="form" @submit="onSubmit" :resolver="resolver"
                    :initialValues="{ user: '', password: '' }">
                    <div class="grid grid-cols-2 space-y-6">
                        <div class="flex flex-col gap-2 col-span-2">
                            <label for="usuario" class="text-sm font-medium">RUT</label>
                            <IconField>
                                <InputText @input="onRutInput" name="user" id="usuario" type="text"
                                    placeholder="12345678-9" autofocus fluid />
                                <InputIcon>
                                    <i class="pi pi-user" />
                                </InputIcon>
                            </IconField>
                            <Message v-if="$form.user?.invalid" severity="error" size="small" variant="simple">{{
                                $form.user.error?.message }}</Message>
                        </div>
                        <div class="flex flex-col gap-2 col-span-2">
                            <label for="contrasena" class="text-sm font-medium">Contraseña</label>
                            <Password name="password" id="contrasena" toggleMask autofocus fluid :feedback="false"
                                placeholder="••••••••">
                                <pre>{{ form.states }}</pre>
                                <Message v-if="$form.password?.invalid" severity="error" size="small" variant="simple">
                                    {{
                                        $form.password?.error.message }}</Message>
                            </Password>
                        </div>
                    </div>
                    <Button type="submit" label="Iniciar sesión"
                        class=" mt-4 w-full text-white bg-u-primary-600 hover:bg-y-primary-700 focus:ring-2 focus:outline-none focus:ring-u-primary-300 font-medium rounded-lg text-sm px-5 py-3 text-center dark:bg-u-primary-600 dark:hover:bg-u-primary-700 dark:focus:ring-u-primary-800"
                        unstyled />

                </Form>

            </div>

        </div>

    </section>
</template>