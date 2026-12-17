import { useEffect, useState } from 'react'

const CHAVE = 'sonora:generos'
const EVENTO = 'sonora:generos'

export function lerGeneros(): string[] {
  try {
    const raw = localStorage.getItem(CHAVE)
    if (raw === null) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function jaEscolheuGeneros(): boolean {
  return localStorage.getItem(CHAVE) !== null
}

export function guardarGeneros(lista: string[]): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(lista))
  } catch {
    /* ignora */
  }
  window.dispatchEvent(new Event(EVENTO))
}

export function useGeneros(): string[] {
  const [generos, setGeneros] = useState<string[]>(lerGeneros)
  useEffect(() => {
    const sync = () => setGeneros(lerGeneros())
    window.addEventListener(EVENTO, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENTO, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return generos
}