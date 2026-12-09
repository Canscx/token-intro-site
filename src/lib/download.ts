const isDataUri = (src: string) => src.startsWith('data:')

function trigger(href: string, filename: string) {
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
}

/** 把 data URI 转成 Blob 再下载，保证各浏览器都用指定的中文文件名。 */
export function downloadFromDataUri(dataUri: string, filename: string) {
  const comma = dataUri.indexOf(',')
  const meta = dataUri.slice(0, comma)
  const base64 = dataUri.slice(comma + 1)
  const mime = /:(.*?);/.exec(meta)?.[1] ?? 'application/octet-stream'
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  const url = URL.createObjectURL(new Blob([bytes], { type: mime }))
  trigger(url, filename)
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function handleDownload(event: React.MouseEvent<HTMLAnchorElement>, src: string, filename: string) {
  if (!isDataUri(src)) return
  event.preventDefault()
  downloadFromDataUri(src, filename)
}
