import { useLayoutEffect, useSyncExternalStore } from 'react'

/**
 * Título da página na barra de cima, como nas Definições.
 * Cada página diz o seu título ao montar; ao sair, a barra volta ao normal.
 */
type Estado = { titulo?: string; ocultarBusca: boolean }

let estado: Estado = { ocultarBusca: false }
const ouvintes = new Set<() => void>()

const emitir = () => {
  for (const ouvinte of ouvintes) ouvinte()
}

const assinar = (ouvinte: () => void) => {
  ouvintes.add(ouvinte)
  return () => {
    ouvintes.delete(ouvinte)
  }
}

const ler = (): Estado => estado

export function useBarraPagina(titulo?: string) {
  // Antes de pintar, para a barra não mostrar a procura por um instante.
  useLayoutEffect(() => {
    if (!titulo) return
    estado = { titulo, ocultarBusca: true }
    emitir()
    return () => {
      estado = { ocultarBusca: false }
      emitir()
    }
  }, [titulo])
}

export function useBarraAtual(): Estado {
  return useSyncExternalStore(assinar, ler, ler)
}
