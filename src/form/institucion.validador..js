import { z, req } from './_base'

export default z.object({
  nombre: z.string({ error: req.error }).trim().min(3).max(65),
  rbd: z
    .string({ error: req.error })
    .regex(/^[0-9]/)
    .trim()
    .min(3)
    .max(10),
  telefono: z.string({ error: req.error }).regex(/^[0-9]+$/),
  direccion: z.string({ error: req.error }).trim().min(1).max(100),
  correo: z.string({ error: req.error }).email({ error: 'Formato correo invalido' }).max(320),
  comuna: z.string({ error: req.error }).min(1),
})
