import { z, req } from './_base'

export default z.object({
  integrante: z
    .object({
      USUARIO_ID: z.string(),
      NOMBRES: z.string(),
      PRIMER_APELLIDO: z.string(),
      SEGUNDO_APELLIDO: z.string(),
      ROL_ID: z.string(),
      NOMBRE_ROL: z.string(),
    })
    .nullable()
    .refine((val) => val != null, {
      message: 'Debe seleccionar un usuario.',
    }),
})
