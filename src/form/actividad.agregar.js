import { z, req } from './_base'

const webUrl = z.url({
  protocol: /^https?$/,
  hostname: z.regexes.domain,
})

export default z
  .object({
    curso: z.string({ message: 'Campo obligatorio' }).min(1, { message: 'Campo obligatorio' }),

    hito: z.string().nonempty({ error: req.error }),
    tipo_actividad: z.string().nonempty({ error: req.error }),

    categoria: z.string().nullable().optional(),
    habilidad: z.string().nullable().optional(),

    fecha_inicio: z
      .string({ error: req.error })
      .regex(/^\d{2}\/\d{2}\/\d{4}$/, { error: req.error }),

    hora_inicio: z.preprocess(
      (val) => {
        if (val === '' || val === null) return null
        return new Date(val)
      },
      z.union([
        z.date({ required_error: 'La hora de inicio es obligatoria.' }),
        z.null().refine((val) => val !== null, { message: 'La hora de inicio es obligatoria.' }),
      ]),
    ),

    hora_termino: z.preprocess(
      (val) => {
        if (val === '' || val === null) {
          return null
        }
        return new Date(val)
      },
      z.union([
        z.date(),
        z.null().refine((val) => val !== null, { message: 'La hora inicial es obligatoria.' }),
      ]),
    ),

    link_encuesta: z
      .union([z.null(), z.literal(''), webUrl.max(200)])
      .transform((v) => (v === '' ? null : v))
      .optional(),

    descripcion: z
      .string({ message: 'La descripción es obligatoria.' })
      .min(1, { message: 'La descripción es obligatoria.' })
      .max(150, { message: 'La descripción no debe superar los 150 caracteres.' }),
  })
  .superRefine((data, ctx) => {})
