import { Capacitor, registerPlugin } from '@capacitor/core'

export type FaixaNaBarra = {
  title: string
  artist: string
  album: string
  cover: string
  playing: boolean
  position: number
  duration: number
}

type PlaybackKeepAlive = {
  start(): Promise<void>
  stop(): Promise<void>
  atualizar(faixa: FaixaNaBarra): Promise<void>
}

/** Serviço nativo que impede o Android de cortar o áudio em segundo plano. */
const Plugin = registerPlugin<PlaybackKeepAlive>('PlaybackKeepAlive')

let ligado = false

const disponivel = (): boolean =>
  Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('PlaybackKeepAlive')

/**
 * Enquanto há música a tocar, o serviço em primeiro plano mantém o processo
 * vivo: a música continua com a app em segundo plano e o ecrã bloqueado.
 */
export function manterMusicaViva(ligar: boolean): void {
  if (!disponivel() || ligar === ligado) return
  ligado = ligar
  const acao = ligar ? Plugin.start() : Plugin.stop()
  void acao.catch(() => {
    // Sem o serviço a música toca na mesma; só ficaria limitada ao primeiro
    // plano. Nada a fazer aqui.
    ligado = !ligar
  })
}

/**
 * Passa a faixa atual ao serviço nativo: é o que faz o cartão do ecrã bloqueado
 * e a notificação mostrarem o título, o artista e a capa.
 */
export function mostrarNaBarra(faixa: FaixaNaBarra): void {
  if (!disponivel()) return
  void Plugin.atualizar(faixa).catch(() => {})
}
