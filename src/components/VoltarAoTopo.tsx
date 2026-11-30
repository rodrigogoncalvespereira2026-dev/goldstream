import { useEffect, useState } from 'react'
import { ArrowUpIcon } from './Icons'

/** Quantos ecrãs de rolagem antes de o botão aparecer. */
const ECRA_PARA_APARECER = 1

/** A rolagem da app vive neste contentor (ver App.tsx). */
const contentorDeRolagem = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('.scroller')

/**
 * Botão de voltar ao topo das páginas longas: só aparece depois de rolar uns
 * ecrãs e sobe suavemente (sem animação para quem pediu menos movimento).
 */
export function VoltarAoTopo() {
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    const caixa = contentorDeRolagem()
    if (!caixa) return
    const aoRolar = () => setVisivel(caixa.scrollTop > window.innerHeight * ECRA_PARA_APARECER)
    aoRolar()
    caixa.addEventListener('scroll', aoRolar, { passive: true })
    return () => caixa.removeEventListener('scroll', aoRolar)
  }, [])

  if (!visivel) return null

  return (
    <button
      type="button"
      className="to-top"
      aria-label="Voltar ao topo"
      title="Voltar ao topo"
      onClick={() => {
        const suave = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        // 'instant' e não 'auto': o .scroller tem scroll-behavior suave em CSS,
        // e 'auto' herdava essa animação mesmo para quem pediu menos movimento.
        contentorDeRolagem()?.scrollTo({ top: 0, behavior: suave ? 'smooth' : 'instant' })
      }}
    >
      <ArrowUpIcon size={20} />
    </button>
  )
}
