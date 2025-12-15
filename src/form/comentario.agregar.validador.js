import { z, req } from './_base'

export default z.object({
  content: z.string().min(5).max(400),
})
