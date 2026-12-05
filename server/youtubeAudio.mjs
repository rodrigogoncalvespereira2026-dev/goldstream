import { pipeline } from 'node:stream/promises'
import { Ytdl } from '@distube/ytdl-core'

/**
 * Áudio das músicas do YouTube servido pela própria API.
 *
 * No telemóvel a extração local (NewPipeExtractor dentro do APK) deixou de devolver
 * áudio: a app ficava no "play" sem som. Aqui a extração é feita no servidor e o som
 * segue já pronto — o player nativo do telemóvel só tem de o abrir, como qualquer
 * outra faixa, e continua a tocar com o ecrã bloqueado.
 */

const yt = new Ytdl()

/** Ficha e formato já resolvidos. O YouTube expira os endereços ao fim de umas horas. */
const cache = new Map()
const VALIDADE_MS = 25 * 60_000
const MAX_CACHE = 60
/** Pedidos do mesmo vídeo ao mesmo tempo esperam pela mesma resolução. */
const emCurso = new Map()

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/

export const idYoutubeValido = (valor) => VIDEO_ID.test(String(valor || '').trim())

/** Prefere m4a ~128 kbps: é o que o ExoPlayer e o <audio> do WebView tocam melhor. */
const escolherFormato = (formatos) => {
  const audio = (formatos || []).filter((item) => item && item.hasAudio && item.url)
  if (!audio.length) return null
  const mp4 = audio.filter((item) => String(item.mimeType || '').includes('mp4'))
  const lista = [...(mp4.length ? mp4 : audio)]
  lista.sort(
    (a, b) => Math.abs(Number(a.audioBitrate) - 128) - Math.abs(Number(b.audioBitrate) - 128),
  )
  return lista[0]
}

async function resolver(videoId) {
  const info = await yt.getInfo(`https://www.youtube.com/watch?v=${videoId}`)
  const formato = escolherFormato(info.formats)
  if (!formato) throw new Error('Sem áudio para esta música.')
  return { info, formato, expiraEm: Date.now() + VALIDADE_MS }
}

function preparar(videoId) {
  const guardado = cache.get(videoId)
  if (guardado && guardado.expiraEm > Date.now()) return Promise.resolve(guardado)

  const pendente = emCurso.get(videoId)
  if (pendente) return pendente

  const pedido = resolver(videoId)
    .then((entrada) => {
      if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value)
      cache.set(videoId, entrada)
      return entrada
    })
    .finally(() => emCurso.delete(videoId))
  emCurso.set(videoId, pedido)
  return pedido
}

/** Lê `bytes=início-fim` do pedido; sem cabeçalho é a música toda. */
const lerIntervalo = (cabecalho, total) => {
  const achado = /^bytes=(\d*)-(\d*)$/.exec(String(cabecalho || '').trim())
  if (!achado) return null
  const inicio = achado[1] ? Number(achado[1]) : 0
  const fim = achado[2] ? Math.min(Number(achado[2]), total - 1) : total - 1
  if (!Number.isFinite(inicio) || !Number.isFinite(fim) || inicio > fim) return null
  return { inicio, fim }
}

const responder = (res, estado, corpo) => {
  res.writeHead(estado, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  })
  res.end(JSON.stringify(corpo))
}

/**
 * Envia o áudio do vídeo. Aceita pedidos parciais (Range) para a barra de progresso
 * poder saltar para o meio da música — é o que o player do telemóvel pede primeiro.
 */
export async function transmitirAudioYouTube(req, res, videoId) {
  if (!idYoutubeValido(videoId)) {
    responder(res, 400, { erro: 'Vídeo inválido.' })
    return
  }

  const { info, formato } = await preparar(videoId)
  const total = Number(formato.contentLength) || 0
  const pedido = req.headers.range && total > 0 ? lerIntervalo(req.headers.range, total) : null

  res.writeHead(pedido ? 206 : 200, {
    'Content-Type': formato.mimeType || 'audio/mp4',
    'Accept-Ranges': 'bytes',
    ...(total > 0
      ? pedido
        ? {
            'Content-Range': `bytes ${pedido.inicio}-${pedido.fim}/${total}`,
            'Content-Length': String(pedido.fim - pedido.inicio + 1),
          }
        : { 'Content-Length': String(total) }
      : {}),
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  })

  if (req.method === 'HEAD') {
    res.end()
    return
  }

  // O leitor da biblioteca volta a resolver o endereço se o YouTube o expirar e
  // repete o pedido cortado a meio, por isso não é preciso adivinhar aqui.
  const fluxo = yt.open(info, formato).read(
    pedido ? { range: { start: pedido.inicio, end: pedido.fim } } : undefined,
  )

  // Se o YouTube não mandar nada em 25 s, não se deixa o telemóvel à espera.
  let recebeu = false
  const guarda = setTimeout(() => {
    if (!recebeu) fluxo.destroy(new Error('O YouTube demorou a responder.'))
  }, 25_000)
  fluxo.once('data', () => {
    recebeu = true
    clearTimeout(guarda)
  })
  fluxo.once('close', () => clearTimeout(guarda))

  try {
    // pipeline trata da pressão do cliente e fecha os dois lados se um falhar.
    await pipeline(fluxo, res)
  } catch (erro) {
    // Telemóvel que desliga a meio, ou YouTube que corta: nada a fazer.
    if (!res.writableEnded) res.destroy()
    if (!/premature|aborted|closed/i.test(String(erro?.message || ''))) {
      console.warn(`áudio ${videoId}: ${erro?.message || erro}`)
    }
  } finally {
    clearTimeout(guarda)
  }
}
