import { useState } from 'react'
import { GENRES } from '../lib/catalog'
import { guardarGeneros, jaEscolheuGeneros } from '../lib/generos'

/**
 * No primeiro acesso, pergunta quais géneros a pessoa gosta. A escolha fica
 * guardada (e sincronizada com a conta) e os géneros aparecem na página
 * inicial.
 */
export function GenreOnboarding() {
  const [concluido, setConcluido] = useState(jaEscolheuGeneros())
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set())

  if (concluido) return null

  const alternar = (nome: string) => {
    setSelecionados((atual) => {
      const proximo = new Set(atual)
      if (proximo.has(nome)) proximo.delete(nome)
      else proximo.add(nome)
      return proximo
    })
  }

  const terminar = (lista: string[]) => {
    guardarGeneros(lista)
    setConcluido(true)
  }

  return (
    <div className="update-dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="genre-onboarding-title">
      <div className="update-dialog" style={{ maxWidth: 720 }}>
        <h1 className="update-title" id="genre-onboarding-title">
          O que gostas de <span className="update-gold">ouvir?</span>
        </h1>
        <p className="update-description">
          Escolhe os géneros que mais te agradam. Usamo-los para montar a tua página inicial.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
            gap: 10,
            margin: '18px 0 22px',
          }}
        >
          {GENRES.map((genre) => {
            const ativo = selecionados.has(genre.name)
            return (
              <button
                key={genre.name}
                type="button"
                onClick={() => alternar(genre.name)}
                style={{
                  border: ativo ? '2px solid #ffc52b' : '1px solid #ffffff1a',
                  borderRadius: 12,
                  padding: '12px 10px',
                  background: `linear-gradient(135deg, ${genre.from}, ${genre.to})`,
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                  opacity: ativo ? 1 : 0.75,
                  transform: ativo ? 'scale(1.03)' : 'scale(1)',
                  transition: '0.15s',
                }}
                aria-pressed={ativo}
              >
                {genre.name}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          className="update-button"
          onClick={() => terminar(Array.from(selecionados))}
          disabled={selecionados.size === 0}
        >
          Continuar
        </button>

        <button
          type="button"
          className="update-later"
          onClick={() => terminar([])}
        >
          Saltar
        </button>
      </div>
    </div>
  )
}