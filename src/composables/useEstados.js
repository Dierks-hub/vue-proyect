export const estadoConfig = {
  1: { severity: 'success' },
  7: { severity: 'success' },

  3: { severity: 'info' },
  5: { severity: 'info' },
  9: { severity: 'info' },
  10: { severity: 'info' },

  6: { severity: 'secondary' },

  2: { severity: 'warn' },
  8: { severity: 'warn' },

  4: { severity: 'danger' },

  11: { severity: 'danger', extraClass: 'estado-terminal' },
  12: { severity: 'danger', extraClass: 'estado-terminal' },
}

export function getEstadoUi(estadoClave) {
  const cfg = estadoConfig[estadoClave] || { severity: 'secondary', extraClass: '' }
  const { extraClass, ...rest } = cfg

  return {
    ...rest,
    class: extraClass || '',
  }
}
