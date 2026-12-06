import { Capacitor, registerPlugin } from '@capacitor/core'

type PlaybackKeepAlive = {
  start(): Promise<void>
  stop(): Promise<void>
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
