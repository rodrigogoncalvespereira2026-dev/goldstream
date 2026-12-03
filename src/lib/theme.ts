import { useEffect, useState } from 'react'

export type AccentId =
  | 'verde'
  | 'roxo'
  | 'azul'
  | 'ciano'
  | 'rosa'
  | 'laranja'
  | 'vermelho'
  | 'amarelo'
  | 'lima'
  | 'menta'
  | 'indigo'
  | 'fucsia'
  | 'coral'
  | 'lavanda'
  | 'prata'
  | 'areia'
  | 'dourado'

export type Accent = { id: AccentId; name: string; color: string; hover: string; ink: string }

export const ACCENTS: Accent[] = [
  { id: 'verde', name: 'Verde', color: '#1ed760', hover: '#1fdf64', ink: '#04140a' },
  { id: 'roxo', name: 'Roxo', color: '#a855f7', hover: '#b975f9', ink: '#14061f' },
  { id: 'azul', name: 'Azul', color: '#3b82f6', hover: '#5b96f8', ink: '#04101f' },
  { id: 'ciano', name: 'Ciano', color: '#22d3ee', hover: '#4adcf2', ink: '#03151a' },
  { id: 'rosa', name: 'Rosa', color: '#ec4899', hover: '#f063a9', ink: '#1f0413' },
  { id: 'laranja', name: 'Laranja', color: '#f97316', hover: '#fa8230', ink: '#1f0a02' },
  { id: 'vermelho', name: 'Vermelho', color: '#ef4444', hover: '#f25a5a', ink: '#1f0404' },
  { id: 'amarelo', name: 'Amarelo', color: '#eab308', hover: '#f2c227', ink: '#1a1502' },
  { id: 'lima', name: 'Lima', color: '#a3e635', hover: '#b2ec52', ink: '#141c02' },
  { id: 'menta', name: 'Menta', color: '#2dd4bf', hover: '#46dfcc', ink: '#03150f' },
  { id: 'indigo', name: 'Índigo', color: '#6366f1', hover: '#7b7ef4', ink: '#060818' },
  { id: 'fucsia', name: 'Fúcsia', color: '#d946ef', hover: '#e15ff3', ink: '#1b0320' },
  { id: 'coral', name: 'Coral', color: '#fb7185', hover: '#fc8a9b', ink: '#1f0409' },
  { id: 'lavanda', name: 'Lavanda', color: '#c4b5fd', hover: '#d3c8fe', ink: '#120a24' },
  { id: 'prata', name: 'Prata', color: '#e2e8f0', hover: '#eef2f8', ink: '#111318' },
  { id: 'areia', name: 'Areia', color: '#d8c9a3', hover: '#e3d6b6', ink: '#16130a' },
  { id: 'dourado', name: 'Dourado', color: '#d4af37', hover: '#e0bf4a', ink: '#16120a' },
]

const KEY = 'sonora:accent'
const EVENT = 'sonora:accent'

export const accentById = (id: string): Accent =>
  ACCENTS.find((item) => item.id === id) ?? ACCENTS[0]

export const readAccent = (): AccentId => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw && ACCENTS.some((item) => item.id === raw) ? (raw as AccentId) : 'verde'
  } catch {
    return 'verde'
  }
}

export const applyAccent = (id: AccentId): void => {
  const accent = accentById(id)
  const root = document.documentElement
  root.style.setProperty('--accent', accent.color)
  root.style.setProperty('--accent-hover', accent.hover)
  root.style.setProperty('--accent-ink', accent.ink)
}

export const saveAccent = (id: AccentId): void => {
  try {
    localStorage.setItem(KEY, id)
  } catch {
    /* storage indisponível */
  }
  applyAccent(id)
  window.dispatchEvent(new Event(EVENT))
}

export function useAccent(): [AccentId, (id: AccentId) => void] {
  const [id, setId] = useState<AccentId>(readAccent)

  useEffect(() => {
    const sync = () => setId(readAccent())
    window.addEventListener(EVENT, sync)
    return () => window.removeEventListener(EVENT, sync)
  }, [])

  return [id, saveAccent]
}
