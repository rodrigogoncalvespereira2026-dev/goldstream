import { useEffect, useState } from 'react'

/** Chave onde fica guardado se os ajudantes flutuantes estão no ecrã. */
export const CHAVE_AJUDANTES_ATIVOS = 'sonora:ajudantes-ativos'

type ApiAjudantes = {
  mostrar?: () => void
  esconder?: () => void
  ativos?: () => boolean
  musica?: (on: boolean) => void
}

declare global {
  interface Window {
    Ajudantes?: ApiAjudantes
  }
}

const ler = (): boolean => {
  try {
    return localStorage.getItem(CHAVE_AJUDANTES_ATIVOS) === '1'
  } catch {
    return false
  }
}

/** Liga ou desliga os ajudantes flutuantes no site e guarda a escolha. */
export function definirAjudantesAtivos(ativos: boolean): void {
  try {
    localStorage.setItem(CHAVE_AJUDANTES_ATIVOS, ativos ? '1' : '0')
  } catch {
    // Sem armazenamento a escolha fica só nesta sessão.
  }
  if (ativos) window.Ajudantes?.mostrar?.()
  else window.Ajudantes?.esconder?.()
  window.dispatchEvent(new CustomEvent('ajudantes:estado', { detail: { ativos } }))
}

/** Estado dos ajudantes flutuantes, partilhado entre Definições e as páginas dos ajudantes. */
export function useAjudantesAtivos(): [boolean, (valor: boolean) => void] {
  const [ativos, setAtivos] = useState(ler)

  useEffect(() => {
    const aoMudar = () => setAtivos(ler())
    window.addEventListener('ajudantes:estado', aoMudar)
    window.addEventListener('storage', aoMudar)
    return () => {
      window.removeEventListener('ajudantes:estado', aoMudar)
      window.removeEventListener('storage', aoMudar)
    }
  }, [])

  const mudar = (valor: boolean) => {
    setAtivos(valor)
    definirAjudantesAtivos(valor)
  }

  return [ativos, mudar]
}
