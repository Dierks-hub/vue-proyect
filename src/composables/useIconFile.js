export const iconFile = {
  pdf: { className: 'pi pi-file-pdf' },
  doc: { className: 'pi pi-file-word' },
  docx: { className: 'pi pi-file-word' },

  xls: { className: 'pi pi-file-excel' },
  xlsx: { className: 'pi pi-file-excel' },
  csv: { className: 'pi pi-file-excel' },

  png: { className: 'pi pi-image' },
  jpg: { className: 'pi pi-image' },
  jpeg: { className: 'pi pi-image' },
  gif: { className: 'pi pi-image' },
  webp: { className: 'pi pi-image' },

  mp4: { className: 'pi pi-video' },
  mov: { className: 'pi pi-video' },
  avi: { className: 'pi pi-video' },
  mkv: { className: 'pi pi-video' },

  txt: { className: 'pi pi-file' },
}

export function getIconFile(extension) {
  if (!extension) return { class: 'pi pi-file' }

  const cleanExt = extension.toString().toLowerCase().replace(/^\./, '')

  const match = iconFile[cleanExt] || { className: 'pi pi-file' }
  return {
    class: match.className,
  }
}
