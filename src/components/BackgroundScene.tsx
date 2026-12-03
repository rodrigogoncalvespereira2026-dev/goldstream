import type { CSSProperties } from 'react'
import { cx } from '../lib/format'
import { tempoDaFaixa } from '../lib/backgrounds'
import type { BackgroundId } from '../lib/backgrounds'
import { usePlayer } from '../lib/player'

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
 * A velocidade vem do player por uma variável CSS, por isso o pulsar não precisa
 * de React a correr a cada fotograma.
 */
function BeatScene({ preview }: { preview?: boolean }) {
  const { current, isPlaying } = usePlayer()
  const segundosPorBatida = 60 / tempoDaFaixa(current?.id)

  return (
    <div
      className={cx('bg-scene', 'bg-beat', preview && 'is-preview', !isPlaying && 'is-parado')}
      style={{ '--beat': `${segundosPorBatida.toFixed(3)}s` } as CSSProperties}
      aria-hidden="true"
    >
      <span className="bg-blob a" />
      <span className="bg-blob b" />
      <span className="bg-shine" />
    </div>
  )
}
