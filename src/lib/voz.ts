import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Reconhecimento de fala. Dentro do APK quem ouve é o reconhecedor nativo do Android
 * (o WebView não tem a Web Speech API); no browser usa-se a API do próprio browser.
 * Onde não houver nenhum dos dois, o botão do microfone não aparece.
 */
type ResultadoVoz = { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }
type ErroVoz = { error?: string }

type Reconhecimento = {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: ResultadoVoz) => void) | null
  onerror: ((event: ErroVoz) => void) | null
  onend: (() => void) | null
}

type ConstrutorVoz = new () => Reconhecimento

/** Ponte injetada no APK (VoiceBridge.java). */
type PonteVozNativa = { disponivel?: () => boolean; ouvir?: () => void }
/** Resposta do reconhecedor nativo: texto dito ou o motivo de não haver texto. */
type RespostaNativa = { texto?: string; erro?: string }

const construtor = (): ConstrutorVoz | null => {
  if (typeof window === 'undefined') return null
  const janela = window as unknown as {
    SpeechRecognition?: ConstrutorVoz
    webkitSpeechRecognition?: ConstrutorVoz
  }
  return janela.SpeechRecognition ?? janela.webkitSpeechRecognition ?? null
}

const ponteNativa = (): PonteVozNativa | null => {
  if (typeof window === 'undefined') return null
  const ponte = (window as unknown as { GoldStreamVoz?: PonteVozNativa }).GoldStreamVoz
  return ponte && typeof ponte.ouvir === 'function' ? ponte : null
}

const nativoDisponivel = (): boolean => {
  const ponte = ponteNativa()
  if (!ponte) return false
  try {
    return ponte.disponivel ? ponte.disponivel() !== false : true
  } catch {
    return false
  }
}

/** Este aparelho sabe ouvir voz humana? */
export const vozDisponivel = (): boolean => nativoDisponivel() || Boolean(construtor())

/**
 * Pede a autorização do microfone ao sistema. O reconhecimento de fala costuma
 * pedi-la sozinho, mas só assim se sabe explicar o que falhou — e é este pedido
 * que mostra o diálogo de permissão no telemóvel.
 * Devolve vazio quando a autorização foi dada.
 */
async function pedirMicrofone(): Promise<string> {
  const media = navigator.mediaDevices
  if (!media?.getUserMedia) return ''
  try {
    const fluxo = await Promise.race([
      media.getUserMedia({ audio: true }),
      // Pedido pendente (diálogo que nunca responde) não pode prender o microfone: o
      // reconhecimento de fala pede a autorização por si.
      new Promise<null>((responder) => setTimeout(() => responder(null), 4000)),
    ])
    if (!fluxo) return ''
    fluxo.getTracks().forEach((pista) => pista.stop())
    return ''
  } catch (falha) {
    const nome = falha instanceof DOMException ? falha.name : ''
    if (nome === 'NotAllowedError' || nome === 'SecurityError') {
      return 'Autoriza o microfone nas permissões para falar a música'
    }
    if (nome === 'NotFoundError' || nome === 'OverconstrainedError') {
      return 'Não há microfone neste aparelho'
    }
    return 'Não consegui abrir o microfone'
  }
}

const motivo = (codigo: string): string => {
  if (codigo === 'not-allowed' || codigo === 'service-not-allowed') {
    return 'Sem acesso ao microfone — escreve o nome da música'
  }
  if (codigo === 'no-speech') return 'Não ouvi nada — fala outra vez'
  if (codigo === 'audio-capture') return 'Não há microfone neste aparelho'
  return 'Não consegui ouvir — escreve o nome da música'
}

/**
 * Botão de voz da pesquisa: o que for dito vai para a busca. O aviso (quando
 * falha) aparece no próprio campo e desaparece sozinho.
 */
export function useEscuta(aoOuvir: (texto: string) => void) {
  const [aOuvir, setAOuvir] = useState(false)
  const [aviso, setAviso] = useState('')
  const reconhecimento = useRef<Reconhecimento | null>(null)
  /** O diálogo de voz do Android está aberto (a espera é feita pelo sistema). */
  const nativo = useRef(false)
  const temporizador = useRef<number | null>(null)
  /** Sem resposta nenhuma, a escuta tem de acabar: senão o botão ficava a piscar. */
  const limite = useRef<number | null>(null)

  const limparTemporizador = () => {
    if (temporizador.current) {
      window.clearTimeout(temporizador.current)
      temporizador.current = null
    }
  }

  const limparLimite = () => {
    if (limite.current) {
      window.clearTimeout(limite.current)
      limite.current = null
    }
  }

  const avisar = useCallback((texto: string) => {
    setAviso(texto)
    limparTemporizador()
    temporizador.current = window.setTimeout(() => setAviso(''), 4000)
  }, [])

  const esquecerNativo = useCallback(() => {
    nativo.current = false
    delete (window as unknown as { __goldstreamVozResultado?: unknown }).__goldstreamVozResultado
  }, [])

  const parar = useCallback(() => {
    limparLimite()
    reconhecimento.current?.stop()
    reconhecimento.current = null
    esquecerNativo()
    setAOuvir(false)
  }, [esquecerNativo])

  useEffect(
    () => () => {
      reconhecimento.current?.abort()
      reconhecimento.current = null
      nativo.current = false
      delete (window as unknown as { __goldstreamVozResultado?: unknown }).__goldstreamVozResultado
      limparTemporizador()
      limparLimite()
    },
    [],
  )

  /** Dentro do APK: o diálogo do Android reconhece a voz e devolve o texto. */
  const ouvirNativo = useCallback(
    (ponte: PonteVozNativa) => {
      let terminado = false
      const fim = () => {
        terminado = true
        limparLimite()
        esquecerNativo()
        setAOuvir(false)
      }
      const janela = window as unknown as {
        __goldstreamVozResultado?: (resposta: RespostaNativa) => void
      }
      janela.__goldstreamVozResultado = (resposta) => {
        if (terminado) return
        fim()
        const texto = (resposta?.texto ?? '').trim()
        if (texto) {
          aoOuvir(texto)
          return
        }
        const erro = resposta?.erro ?? ''
        if (erro === 'cancelado') return
        if (erro === 'sem_reconhecedor') {
          avisar('Este aparelho não ouve voz')
          return
        }
        avisar('Não ouvi nada — fala outra vez')
      }
      try {
        ponte.ouvir?.()
        nativo.current = true
        setAviso('')
        setAOuvir(true)
        limparLimite()
        // O sistema pode ficar à espera de voz: o limite só existe para o botão não colar.
        limite.current = window.setTimeout(() => {
          if (terminado) return
          fim()
          avisar('Não ouvi nada — fala outra vez')
        }, 20000)
      } catch {
        fim()
        avisar('Não consegui ouvir — escreve o nome da música')
      }
    },
    [aoOuvir, avisar, esquecerNativo],
  )

  const alternar = useCallback(async () => {
    if (reconhecimento.current || nativo.current) {
      parar()
      return
    }

    const ponte = ponteNativa()
    if (ponte && nativoDisponivel()) {
      // Quem pede o microfone é o diálogo do Android: a página não se mete no caminho.
      if (nativo.current) return
      ouvirNativo(ponte)
      return
    }

    const Construtor = construtor()
    if (!Construtor) {
      avisar('Este aparelho não ouve voz')
      return
    }

    // Sem autorização do microfone não vale a pena começar a ouvir.
    const bloqueio = await pedirMicrofone()
    if (bloqueio) {
      avisar(bloqueio)
      return
    }
    if (reconhecimento.current) return

    const r = new Construtor()
    r.lang = 'pt-PT'
    r.continuous = false
    r.interimResults = false
    r.maxAlternatives = 1
    r.onresult = (event) => {
      limparLimite()
      const texto = event.results?.[0]?.[0]?.transcript?.trim() ?? ''
      if (texto) aoOuvir(texto)
      else avisar('Não ouvi nada — fala outra vez')
    }
    r.onerror = (event) => {
      limparLimite()
      avisar(motivo(event.error ?? ''))
    }
    r.onend = () => {
      limparLimite()
      reconhecimento.current = null
      setAOuvir(false)
    }

    try {
      r.start()
      reconhecimento.current = r
      setAviso('')
      setAOuvir(true)
      limparLimite()
      limite.current = window.setTimeout(() => {
        reconhecimento.current?.stop()
        reconhecimento.current = null
        setAOuvir(false)
        avisar('Não ouvi nada — fala outra vez')
      }, 12000)
    } catch {
      avisar('Não consegui ouvir — escreve o nome da música')
    }
  }, [aoOuvir, avisar, ouvirNativo, parar])

  return { disponivel: vozDisponivel(), aOuvir, aviso, alternar }
}
