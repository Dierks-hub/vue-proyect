// src/form/usuario.editar.validador.js
import { z, req } from './_base'

const rutRegex = /^(\d{1,2}\.\d{3}\.\d{3}-[\dkK]|\d{7,9})$/

const empty = z.literal('')

const schema = z
  .object({
    rut: z
      .union([empty, z.string({ error: req.error }).regex(rutRegex, { error: req.error })])
      .optional(),

    ipe: z.union([empty, z.string({ error: req.error })]).optional(),

    fecha_nacimiento: z
      .union([empty, z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/, { error: req.error })])
      .nullable()
      .optional(),

    direccion: z
      .union([
        empty,
        z.string({ error: req.error }).min(3, { error: req.error }).max(50, { error: req.error }),
      ])
      .optional(),

    sexo: z.union([empty, z.string().nonempty({ error: req.error })]).optional(),

    genero: z.union([empty, z.string().nonempty({ error: req.error })]).optional(),

    nacionalidad: z.union([empty, z.string({ error: req.error })]).optional(),
  })
  .superRefine((data, ctx) => {
    const isEmpty = (v) => v === undefined || v === null || v === ''

    if (isEmpty(data.rut) && isEmpty(data.ipe)) {
      ctx.addIssue({
        code: 'custom',
        message: 'Debes ingresar RUT o IPE',
        path: ['rut'],
      })
    }
  })

export default schema
