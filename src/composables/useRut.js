import { ref } from 'vue'

export function useRut() {
  const identificador = ref('')

  function formatRut(value) {
    if (!value) return ''

    let clean = value.replace(/[^0-9kK]/g, '').toUpperCase()
    if (!clean) return ''

    let body = clean.slice(0, -1)
    let dv = clean.slice(-1)

    body = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.')

    return body ? `${body}-${dv}` : dv
  }

  function onRutInput(event) {
    const raw = event.target.value
    const formatted = formatRut(raw)

    event.target.value = formatted

    identificador.value = formatted
  }

  return {
    identificador,
    formatRut,
    onRutInput,
  }
}
