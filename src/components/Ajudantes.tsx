import { useEffect, useRef } from 'react'
import { iniciarAjudantes } from '../lib/ajudantes'
import { usePlayer } from '../lib/player'

/** Os bonequinhos ajudantes: dançam com a música e avisam quando falta a internet. */
export function Ajudantes() {
  const { isPlaying } = usePlayer()
  const ajudantes = useRef<ReturnType<typeof iniciarAjudantes> | null>(null)

  useEffect(() => {
    const novos = iniciarAjudantes()
    ajudantes.current = novos
    const semRede = () => novos.erro()
    window.addEventListener('offline', semRede)
    return () => {
      window.removeEventListener('offline', semRede)
      novos.parar()
      ajudantes.current = null
    }
  }, [])

  useEffect(() => {
    ajudantes.current?.musica(isPlaying)
  }, [isPlaying])

  return null
}
