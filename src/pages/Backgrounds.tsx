import { BACKGROUNDS, useBackground } from '../lib/backgrounds'
import { BackgroundScene } from '../components/BackgroundScene'
import { CheckIcon, ShuffleIcon, SparkleIcon } from '../components/Icons'
import { cx } from '../lib/format'
import { useBarraPagina } from '../lib/barra'

export function Backgrounds() {
  const [active, setActive] = useBackground()
  useBarraPagina('Fundos')

  // Sorteia entre os fundos animados, sem repetir o que já está escolhido.
  const surpreender = () => {
    const opcoes = BACKGROUNDS.filter((item) => item.id !== 'none' && item.id !== active)
    const escolhido = opcoes[Math.floor(Math.random() * opcoes.length)]
    if (escolhido) setActive(escolhido.id)
  }

  return (
    <div>
      <p className="page-sub">
        Escolhe um fundo animado para a app. Fica guardado neste dispositivo e aparece logo.
      </p>

      <div className="bg-actions">
        <button type="button" className="bg-random" onClick={surpreender}>
          <ShuffleIcon size={16} />
          Surpreende-me
        </button>
      </div>

      <div className="bg-grid">
        {BACKGROUNDS.map((background) => {
          const selected = active === background.id
          return (
            <button
              key={background.id}
              type="button"
              className={cx('bg-card', selected && 'is-active')}
              onClick={() => setActive(background.id)}
              aria-pressed={selected}
            >
              <span className="bg-thumb">
                {background.id === 'none' ? (
                  <span className="bg-thumb-none" />
                ) : (
                  <BackgroundScene id={background.id} preview />
                )}
                {selected && (
                  <span className="bg-check">
                    <CheckIcon size={15} />
                  </span>
                )}
              </span>
              <span className="bg-card-text">
                <strong>{background.name}</strong>
                <small>{background.note}</small>
              </span>
            </button>
          )
        })}
      </div>

      <p className="page-footer">
        <SparkleIcon size={14} /> Os fundos param sozinhos se o telemóvel pedir menos animações.
      </p>
    </div>
  )
}
