import { Ytdl } from '@distube/ytdl-core'

/**
 * Áudio das músicas do YouTube servido pela própria API.
 *
 * No telemóvel a extração local (NewPipeExtractor dentro do APK) deixou de devolver
 * áudio: a app ficava no "play" sem som. Aqui a extração é feita no servidor, que
 * devolve o som já pronto — o player nativo do telemóvel só tem de o abrir, como
 * qualquer outro ficheiro de áudio, e continua a tocar com o ecrã bloqueado.
 */

const yt = new Ytdl()

/** Endereços de áudio já resolvidos. O YouTube expira-os ao fim de umas horas. */
const cache = new Map()
const VALIDADE_MS = 25 * 60_000
const MAX_CACHE = 200
/** Pedidos do mesmo vídeo ao mesmo tempo esperam pela mesma resolução. */
const emCurso = new Map()

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/

export const idYoutubeValido = (valor) => VIDEO_ID.test(String(valor || '').trim())

const esquecer = (videoId) => cache.delete(videoId)

/** Prefere m4a ~128 kbps: é o que o ExoPlayer e o <audio> do WebView tocam melhor. */
const escolherFormato = (formatos) => {
  const audio = (formatos || []).filter((item) => item && item.hasAudio && item.url)
  if (!audio.length) return null
  const mp4 = audio.filter((item) => String(item.mimeType || '').includes('mp4'))
  const lista = [...(mp4.length ? mp4 : audio)]
  const distancia = (item) => Math.abs(Number(item.audioBitrate) - 128) || 0
  lista.sort((a, b) => distancia(a) - distancia(b))
  return lista[0]
}

async function resolver(videoId) {
  const guardado = cache.get(videoId)
  if (guardado && guardado.expiraEm > Date.now()) return guardado

  const info = await yt.getInfo(`https://www.youtube.com/watch?v=${videoId}`)
  const formato = escolherFormato(info.formats)
  if (!formato) throw new Error('Sem áudio para esta música.')

  const entrada = {
    url: formato.url,
    tipo: formato.mimeType || 'audio/mp4',
    expiraEm: Date.now() + VALIDADE_MS,
  }
  if (cache.size >= MAX_CACHE) cache.clear()
  cache.set(videoId, entrada)
  return entrada
}

function obter(videoId) {
  const guardado = cache.get(videoId)
  if (guardado && guardado.expiraEm > Date.now()) return Promise.resolve(guardado)

  const pendente = emCurso.get(videoId)
  if (pendente) return pendente

  const pedido = resolver(videoId).finally(() => emCurso.delete(videoId))
  emCurso.set(videoId, pedido)
  return pedido
}

/**
 * Envia o áudio do vídeo para o cliente, aceitando pedidos parciais (Range) para a
 * barra de progresso poder saltar para o meio da música.
 */
export async function transmitirAudioYouTube(req, res, videoId) {
  if (!idYoutubeValido(videoId)) {
    res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ erro: 'Vídeo inválido.' }))
    return
  }

  const cabecalhos = req.headers.range ? { range: req.headers.range } : {}
  let audio = await obter(videoId)
  let resposta = await fetch(audio.url, { headers: cabecalhos })

  // O endereço expirou (403/410): resolve outra vez e repete uma única vez.
  if (resposta.status === 403 || resposta.status === 410) {
    esquecer(videoId)
    audio = await obter(videoId)
    resposta = await fetch(audio.url, { headers: cabecalhos })
  }

  if (!resposta.ok && resposta.status !== 206) {
    esquecer(videoId)
    await resposta.body?.cancel?.().catch(() => {})
    throw new Error(`O YouTube recusou o áudio (${resposta.status}).`)
  }

  const comprimento = resposta.headers.get('content-length')
  const intervalo = resposta.headers.get('content-range')
  res.writeHead(resposta.status, {
    'Content-Type': audio.tipo,
    'Accept-Ranges': 'bytes',
    ...(comprimento ? { 'Content-Length': comprimento } : {}),
    ...(intervalo ? { 'Content-Range': intervalo } : {}),
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  })

  if (req.method === 'HEAD' || !resposta.body) {
    res.end()
    return
  }

  const leitor = resposta.body.getReader()
  try {
    for (;;) {
      const { done, value } = await leitor.read()
      if (done) break
      // Respeita a pressão do cliente: sem isto o Render acumulava a música toda em memória.
      if (!res.write(Buffer.from(value))) {
        await new Promise((continuar) => {
          const seguir = () => {
            res.off('drain', seguir)
            res.off('close', seguir)
            continuar()
          }
          res.once('drain', seguir)
          // Cliente que desliga a meio não pode deixar este pedido pendurado.
          res.once('close', seguir)
        })
      }
    }
  } catch {
    /* o telemóvel desligou a meio da música */
  }
  res.end()
}
