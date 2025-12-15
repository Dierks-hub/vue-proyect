<template>
    <ConfirmDialog group="cambiar-estado" :style="{ width: '30rem', maxWidth: '90vw' }">
        <template #container="{ message, acceptCallback, rejectCallback }">
            <div class="flex flex-col items-center w-full gap-4 pt-10 px-10">
                <span class="font-bold text-2xl">{{ message.header }}</span>
                <p class="text-center text-lg">{{ message.message }}</p>
            </div>
            <div class="flex items-center justify-center gap-2 mt-2 p-4">
                <Button label="Confirmar" severity="contrast" icon="pi pi-check" @click="acceptCallback" />
                <Button label="Cancelar" severity="secondary" variant="outlined" icon="pi pi-times"
                    @click="rejectCallback" />
            </div>
        </template>
    </ConfirmDialog>
</template>