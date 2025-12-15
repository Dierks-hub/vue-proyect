import axios from 'axios'

const baseURL = `${import.meta.env.VITE_API}`

export const publicApi = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
  },
})
