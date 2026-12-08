const CAMPOS = 'input, textarea, select, [contenteditable="true"]'

/** Momento em que um campo de texto ganhou foco (o browser também rola para
 *  o mostrar, e esse scroll não pode fechar o teclado que acabou de abrir). */
let ultimoFoco = 0

/** Fecha o teclado do telemóvel tirando o foco ao campo de texto ativo. */
export function fecharTeclado() {
  const ativo = document.activeElement
  if (ativo instanceof HTMLElement && ativo.matches(CAMPOS)) ativo.blur()
}

/**
 * Fecha o teclado quando a pessoa arrasta a página — com os resultados à frente
 * o teclado só tapava a lista. Devolve a função que desliga a vigilância.
 *
 * Só conta o gesto do dedo (ou a roda do rato): o scroll que a própria página
 * faz ao escrever — a lista de resultados cresce e o browser desloca o conteúdo
 * — não pode fechar o teclado a meio da palavra, que era o que acontecia ao
 * escrever depressa.
 */
/**
 * Marca a raiz da página enquanto se escreve num campo, para a barra de abas do
 * telemóvel sair de cena: com o teclado aberto o ecrã encolhe e a barra subia
 * para cima do teclado. Devolve a função que desliga a vigilância.
 *
 * A espera ao fechar evita que a barra pisque ao saltar de um campo para outro.
 */
function vigiarBarraInferior(): () => void {
  const raiz = document.documentElement
  let atraso = 0

  const aplicar = () => {
    const ativo = document.activeElement
    const aEscrever = ativo instanceof HTMLElement && ativo.matches(CAMPOS)
    if (aEscrever) {
      window.clearTimeout(atraso)
      raiz.classList.add('teclado-aberto')
      return
    }
    atraso = window.setTimeout(() => raiz.classList.remove('teclado-aberto'), 120)
  }

  document.addEventListener('focusin', aplicar)
  document.addEventListener('focusout', aplicar)

  return () => {
    window.clearTimeout(atraso)
    raiz.classList.remove('teclado-aberto')
    document.removeEventListener('focusin', aplicar)
    document.removeEventListener('focusout', aplicar)
  }
}

/**
 * Fecha o teclado quando a pessoa arrasta a página — com os resultados à frente
 * o teclado só tapava a lista. Devolve a função que desliga a vigilância.
 *
 * Só conta o gesto do dedo (ou a roda do rato): o scroll que a própria página
 * faz ao escrever — a lista de resultados cresce e o browser desloca o conteúdo
 * — não pode fechar o teclado a meio da palavra, que era o que acontecia ao
 * escrever depressa.
 */
export function vigiarTeclado(): () => void {
  const aoFocar = (event: Event) => {
    const alvo = event.target
    if (alvo instanceof HTMLElement && alvo.matches(CAMPOS)) ultimoFoco = Date.now()
  }
  const aoArrastar = () => {
    if (Date.now() - ultimoFoco < 600) return
    fecharTeclado()
  }

  document.addEventListener('focusin', aoFocar)
  document.addEventListener('touchmove', aoArrastar, { passive: true })
  document.addEventListener('wheel', aoArrastar, { passive: true })
  const pararBarra = vigiarBarraInferior()

  return () => {
    pararBarra()
    document.removeEventListener('focusin', aoFocar)
    document.removeEventListener('touchmove', aoArrastar)
    document.removeEventListener('wheel', aoArrastar)
  }
}
