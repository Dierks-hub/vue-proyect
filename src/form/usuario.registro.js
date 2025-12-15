import { z, req } from './_base'

const ipeRegex = /^(\d{1,3}\.\d{3}\.\d{3}-[\dkK]|\d{7,9})$/
const rutRegex = /^(\d{1,2}\.\d{3}\.\d{3}-[\dkK]|\d{7,9})$/

const baseSchema = z.object({
  activation: z.boolean().optional(),

  nombres: z
    .string({ error: req.error })
    .min(3)
    .max(50)
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, { error: req.error }),
  primer_apellido: z.string({ error: req.error }).min(1).max(50),
  segundo_apellido: z.string({ error: req.error }).max(50).optional(),
  fecha_nacimiento: z
    .union([z.literal(''), z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/)])
    .nullable()
    .optional(),
  direccion: z.string({ error: req.error }).min(3).max(50),
  sexo: z.string().nonempty({ error: req.error }),
  genero: z.string().nonempty({ error: req.error }),
  nacionalidad: z.string({ error: req.error }).regex(/^[A-Z$]/, { error: req.error }),
  rol: z.string({ error: req.error }).min(1),

  fecha_inicio: z.string({ error: req.error }).regex(/^\d{2}\/\d{2}\/\d{4}$/, { error: req.error }),

  fecha_fin: z
    .union([z.literal(''), z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/)])
    .nullable()
    .optional(),

  institucion: z.string({ error: req.error }).min(1),
  curso: z.string({ error: req.error }).min(1),
})

export const rutSchema = baseSchema.extend({
  rut: z.string({ error: req.error }).regex(rutRegex, { error: req.error }),
})

export const ipeSchema = baseSchema.extend({
  ipe: z.string({ error: req.error }).regex(ipeRegex, { error: req.error }),
})

export default rutSchema
