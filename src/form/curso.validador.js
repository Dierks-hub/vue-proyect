import { z, req } from './_base'

export default z.object({
  numero: z.string().min(1, { error: req.error }),
  letra: z.string().min(1, { error: req.error }),
  especialidad: z.string().max(35, { error: 'Maximo de caracteres es 35' }).nullable(),
  anio: z.string().regex(/^\d{4}$/, { error: 'Fecha incorrecta' }),
})
