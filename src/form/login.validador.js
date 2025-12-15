import { z, req } from './_base'

const rutOrIpeRegex = /^(\d{1,2}\.\d{3}\.\d{3}-[\dkK]|\d{7,9})$/

export default z.object({
  user: z
    .string({ message: 'Campo obligatorio' })
    .regex(rutOrIpeRegex, { message: 'Identificador inválido.' }),
  password: z.string({ message: 'Campo obligatorio' }).min(8, { message: 'Mínimo 8 caracteres.' }),
})
