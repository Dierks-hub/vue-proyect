import { z, req } from './_base'

export default z.discriminatedUnion('tipo_contacto', [
  // VALIDADOR DEL CORREO INSTITUCIONAL
  z.object({
    tipo_contacto: z.union([z.literal(1), z.literal('1')]),
    contacto: z
      .string()
      .min(5, { message: 'El correo es demasiado corto' })
      .max(254, { message: 'El correo excede la longitud máxima permitida' })
      .email({ message: 'Debe ser un correo valido.' }),
  }),

  // VALIDADOR DEL CORREO PERSONAL
  z.object({
    tipo_contacto: z.union([z.literal(2), z.literal('2')]),
    contacto: z
      .string()
      .min(5, { message: 'El correo es demasiado corto' })
      .max(254, { message: 'El correo excede la longitud máxima permitida' })
      .email({ message: 'Debe ser un correo valido.' }),
  }),

  // VALIDADOR DEL TELEFONO
  z.object({
    tipo_contacto: z.union([z.literal(3), z.literal('3')]),
    contacto: z.string().regex(/^(?:\+?56)?9\d{8}$/, {
      message: 'Debe ser un número de teléfono chileno válido.',
    }),
  }),

  // VALIDADOR DEL WHATSAPP
  z.object({
    tipo_contacto: z.union([z.literal(4), z.literal('4')]),
    contacto: z
      .string()
      .min(1, { message: 'Contacto de telefono debe de tener 12 caracteres' })
      .max(12, { message: 'Contacto de telefono debe de maximo 12 caracteres' })
      .regex(/^\+569\d{8}$/, { message: 'Formato de whatsapp mal armado' }),
  }),

  // VALIDADOR DEL INSTAGRAM
  z.object({
    tipo_contacto: z.union([z.literal(5), z.literal('5')]),
    contacto: z
      .string()
      .min(1, { message: 'El usuario no puede estar vacío' })
      .max(30, { message: 'El usuario no puede tener más de 30 caracteres' })
      .regex(/^@[A-Za-z0-9._]{1,30}$/, {
        message: 'Solo se permiten letras, números, puntos y guiones bajos',
      }),
  }),
])
