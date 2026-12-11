// A Vercel recusa requisições acima de 4,5 MB, e fotos da câmera do tablet
// costumam ter de 3 a 8 MB cada. Por isso reduzimos as fotos antes de enviar.
const MAX_LADO = 1600
const QUALIDADE = 0.8

function carregarImagem(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Não foi possível ler a imagem'))
    }
    img.src = url
  })
}

/** Reduz a foto para no máximo 1600px no maior lado, em JPEG. Se não conseguir, devolve a original. */
export async function comprimirFoto(file: File): Promise<File> {
  try {
    const img = await carregarImagem(file)
    const escala = Math.min(1, MAX_LADO / Math.max(img.naturalWidth, img.naturalHeight))
    const largura = Math.round(img.naturalWidth * escala)
    const altura = Math.round(img.naturalHeight * escala)

    const canvas = document.createElement('canvas')
    canvas.width = largura
    canvas.height = altura
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.drawImage(img, 0, 0, largura, altura)

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', QUALIDADE))
    if (!blob || blob.size >= file.size) return file

    const nome = file.name.replace(/\.[^.]+$/, '') || 'foto'
    return new File([blob], `${nome}.jpg`, { type: 'image/jpeg', lastModified: Date.now() })
  } catch {
    return file
  }
}
