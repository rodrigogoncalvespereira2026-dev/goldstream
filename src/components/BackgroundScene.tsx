import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'
import { cx } from '../lib/format'
import { tempoDaFaixa } from '../lib/backgrounds'
import type { BackgroundId } from '../lib/backgrounds'
import { lerRelogio, observarRelogio, usePlayer } from '../lib/player'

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
 * Batida: os halos pulsam ao tempo da faixa em curso e param quando a música para.
 * O ciclo recomeça em fase sempre que a música arranca, retoma, muda de faixa ou
 * salta — lendo o tempo só nesses momentos, para não haver um re-render por tique.
 */
function BeatScene({ preview }: { preview?: boolean }) {
  const { current, isPlaying } = usePlayer()
  // Só os saltos interessam aqui: os tiques normais não mudam este número.
  const saltos = useSyncExternalStore(
    observarRelogio,
    () => lerRelogio().saltos,
    () => 0,
  )
  const segundosPorBatida = 60 / tempoDaFaixa(current?.id)
  const [fase, setFase] = useState({ valor: 0, versao: 0 })
  const jaContava = useRef(false)
  const faixaAnterior = useRef(current?.id)
  const saltosAnteriores = useRef(saltos)

  useEffect(() => {
    const mudouFaixa = faixaAnterior.current !== current?.id
    const saltou = saltos !== saltosAnteriores.current
    faixaAnterior.current = current?.id
    saltosAnteriores.current = saltos

    if (!isPlaying) {
      // Em pausa o ciclo fica parado; ao retomar, a fase é recalculada.
      jaContava.current = false
      return
    }

    if (jaContava.current && !mudouFaixa && !saltou) return
    jaContava.current = true

    const tempo = lerRelogio().tempo
    const valor = segundosPorBatida > 0 ? ((tempo % segundosPorBatida) + segundosPorBatida) % segundosPorBatida : 0
    setFase((anterior) => ({ valor, versao: anterior.versao + 1 }))
  }, [isPlaying, current?.id, segundosPorBatida, saltos])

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
