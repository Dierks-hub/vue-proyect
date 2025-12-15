<template>
    <ConfirmDialog group="modificar-asistencia" :style="{ width: '30rem', maxWidth: '90vw' }">
        <template #container="{ message, acceptCallback, rejectCallback }">
            <div class="flex flex-col items-center w-full gap-4 pt-10 px-10">
                <i class="pi pi-question border-4 rounded-full p-2 text-u-info-500" style="font-size: 3rem;"></i>
                <span class="font-bold text-2xl">{{ message.header }}</span>
                <p class="text-center text-lg">{{ message.message }}</p>
            </div>
            <div class="flex items-center justify-center gap-2 mt-2 p-4">
                <Button label="Confirmar" severity="success" icon="pi pi-check" @click="acceptCallback" />
                <Button label="Cancelar" severity="secondary" variant="outlined" icon="pi pi-times"
                    @click="rejectCallback" />
            </div>
        </template>
    </ConfirmDialog>
</template>