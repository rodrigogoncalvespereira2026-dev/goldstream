import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { cx } from '../lib/format'
import { tempoDaFaixa } from '../lib/backgrounds'
import type { BackgroundId } from '../lib/backgrounds'
import { usePlayer, usePlayerTime } from '../lib/player'

type BackgroundSceneProps = {
  id: BackgroundId
  /** Versão pequena, usada nas miniaturas da página de fundos. */
  preview?: boolean
}

/** Camada decorativa animada. Puro CSS: não interfere com o áudio nem com os cliques. */
export function BackgroundScene({ id, preview }: BackgroundSceneProps) {
  if (id === 'none') return null
  if (id === 'beat') return <BeatScene preview={preview} />
  return (
    <div
      className={cx('bg-scene', `bg-${id}`, preview && 'is-preview')}
      aria-hidden="true"
    >
      <span className="bg-blob a" />
      <span className="bg-blob b" />
      <span className="bg-blob c" />
      <span className="bg-shine" />
    </div>
  )
}

/**
 * Ponto do ciclo em que a batida deve começar: o tempo que a música já leva
 * dentro da batida. Muda só ao arrancar, ao retomar e ao trocar de faixa — não
 * a cada tique do relógio, senão o halo saltava de fase sem parar.
 */
function useFaseDaBatida({
  tempo,
  batida,
  aTocar,
  faixa,
}: {
  tempo: number
  batida: number
  aTocar: boolean
  faixa: string | undefined
}) {
  const [fase, setFase] = useState({ valor: 0, versao: 0 })
  const jaContava = useRef(false)
  const faixaAnterior = useRef(faixa)

  useEffect(() => {
    const mudouFaixa = faixaAnterior.current !== faixa
    faixaAnterior.current = faixa

    if (!aTocar) {
      // Em pausa o ciclo fica parado; ao retomar, a fase é recalculada.
      jaContava.current = false
      return
    }

    if (jaContava.current && !mudouFaixa) return
    jaContava.current = true

    const valor = batida > 0 ? ((tempo % batida) + batida) % batida : 0
    setFase((anterior) => ({ valor, versao: anterior.versao + 1 }))
  }, [aTocar, faixa, batida, tempo])

  return fase
}

/**
 * Batida: os halos pulsam ao tempo da faixa em curso e param quando a música para.
 * O ciclo começa em fase com o tempo que a faixa já leva, por isso o halo bate
 * alinhado com a música em vez de cair a meio de uma batida.
 */
function BeatScene({ preview }: { preview?: boolean }) {
  const { current, isPlaying } = usePlayer()
  const { currentTime } = usePlayerTime()
  const segundosPorBatida = 60 / tempoDaFaixa(current?.id)
  const fase = useFaseDaBatida({
    tempo: currentTime,
    batida: segundosPorBatida,
    aTocar: isPlaying,
    faixa: current?.id,
  })

  // Trocar o nome da animação recomeça o ciclo no ponto certo (batida a batida).
  const ciclo = fase.versao % 2 === 0

  return (
    <div
      className={cx('bg-scene', 'bg-beat', preview && 'is-preview', !isPlaying && 'is-parado')}
      style={
        {
          '--beat': `${segundosPorBatida.toFixed(3)}s`,
          '--fase': `${fase.valor.toFixed(3)}s`,
          '--anim': ciclo ? 'bg-thump' : 'bg-thump-b',
          '--anim-bar': ciclo ? 'bg-thump-bar' : 'bg-thump-bar-b',
        } as CSSProperties
      }
      aria-hidden="true"
    >
      <span className="bg-blob a" />
      <span className="bg-blob b" />
      <span className="bg-shine" />
    </div>
  )
}
