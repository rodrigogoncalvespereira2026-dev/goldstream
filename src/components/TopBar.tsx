import { useEffect, useRef, useState } from 'react'
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon, MicIcon, SearchIcon } from './Icons'
import { AJUDANTES } from '../lib/ajudantes'
import { useEscuta } from '../lib/voz'
import type { Navigate } from '../lib/nav'
import { cx } from '../lib/format'
import { useProfile } from '../lib/profile'
import { useBarraAtual } from '../lib/barra'
import { Avatar } from './Avatar'

type TopBarProps = {
  navigate: Navigate
  query: string
  onQuery: (value: string) => void
  canGoBack: boolean
  canGoForward: boolean
  onBack: () => void
  onForward: () => void
  scrolled: boolean
  /** Nas Definições o campo de cima procura dentro das definições. */
  definicoes?: { valor: string; aoMudar: (valor: string) => void }
  /** Páginas dentro das Definições não têm campo de procura nenhum. */
  ocultarBusca?: boolean
  /** Título da página, mostrado na barra quando não há procura. */
  titulo?: string
}

export function TopBar({
  navigate,
  query,
  onQuery,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  scrolled,
  definicoes,
  ocultarBusca,
  titulo,
}: TopBarProps) {
  const [profile] = useProfile()
  const campoBusca = useRef<HTMLInputElement>(null)
  const [menuAjuda, setMenuAjuda] = useState(false)
  const ajudaRef = useRef<HTMLDivElement>(null)
  // Título que a página atual pediu para mostrar na barra.
  const pagina = useBarraAtual()

  // O menu da ajuda fecha ao clicar fora ou com Escape.
  useEffect(() => {
    if (!menuAjuda) return
    const fechar = (evento: Event) => {
      const alvo = evento.target
      if (alvo instanceof Node && ajudaRef.current?.contains(alvo)) return
      setMenuAjuda(false)
    }
    const tecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setMenuAjuda(false)
    }
    document.addEventListener('pointerdown', fechar)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('pointerdown', fechar)
      document.removeEventListener('keydown', tecla)
    }
  }, [menuAjuda])
  const tituloBarra = titulo ?? pagina.titulo
  const semBusca = ocultarBusca || pagina.ocultarBusca
  // Falar o nome da música: o texto reconhecido entra na busca como se fosse escrito.
  const escuta = useEscuta(onQuery)

  return (
    <div className={cx('topbar', scrolled && 'is-scrolled')}>
      <div className="nav-buttons">
        <button
          type="button"
          className="nav-round"
          onClick={onBack}
          disabled={!canGoBack}
          aria-label="Voltar"
        >
          <ArrowLeftIcon size={20} />
        </button>
        <button
          type="button"
          className="nav-round"
          onClick={onForward}
          disabled={!canGoForward}
          aria-label="Avançar"
        >
          <ArrowRightIcon size={20} />
        </button>
      </div>

      {semBusca ? (
        tituloBarra ? <h1 className="topbar-title">{tituloBarra}</h1> : null
      ) : definicoes ? (
        <label className="search-field">
          <SearchIcon size={20} />
          <input
            type="search"
            enterKeyHint="search"
            value={definicoes.valor}
            placeholder="Procurar nas definições"
            aria-label="Procurar nas definições"
            onChange={(event) => definicoes.aoMudar(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') definicoes.aoMudar('')
              if (event.key === 'Enter') {
                event.preventDefault()
                event.currentTarget.blur()
              }
            }}
          />
          {definicoes.valor ? (
            <button
              type="button"
              className="search-clear"
              onClick={() => definicoes.aoMudar('')}
              // Sem tirar o foco do campo, o teclado não fechar ao apagar.
              onMouseDown={(event) => event.preventDefault()}
              aria-label="Limpar a procura"
              title="Limpar"
            >
              <CloseIcon size={16} />
            </button>
          ) : null}
        </label>
      ) : (
        <label className="search-field">
          <SearchIcon size={20} />
          <input
            ref={campoBusca}
            type="search"
            enterKeyHint="search"
            value={query}
            placeholder={escuta.aviso || 'O que você quer ouvir?'}
            aria-label="Buscar músicas, álbuns e artistas"
            onChange={(event) => onQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') onQuery('')
              // Ao premir pesquisar/a vançar, os resultados já estão na tela:
              // tira o foco para o teclado do telemóvel fechar.
              if (event.key === 'Enter') {
                event.preventDefault()
                campoBusca.current?.blur()
              }
            }}
          />
          {query ? (
            <button
              type="button"
              className="search-clear"
              onClick={() => {
                onQuery('')
                // Deixa o campo pronto a escrever de novo.
                campoBusca.current?.focus()
              }}
              aria-label="Limpar a procura"
              title="Limpar"
            >
              <CloseIcon size={16} />
            </button>
          ) : null}
          {escuta.disponivel && (
            <button
              type="button"
              className={cx('search-mic', escuta.aOuvir && 'is-ouvindo')}
              onClick={() => escuta.alternar()}
              // Sem tirar o foco do campo, o teclado não salta ao carregar no microfone.
              onMouseDown={(event) => event.preventDefault()}
              aria-label={escuta.aOuvir ? 'Parar de ouvir' : 'Falar o nome da música'}
              aria-pressed={escuta.aOuvir}
              title={escuta.aOuvir ? 'A ouvir…' : 'Falar o nome da música'}
            >
              <MicIcon size={18} />
            </button>
          )}
        </label>
      )}

      <div className="topbar-actions">
        <div className="topbar-ajuda" ref={ajudaRef}>
          <button
            type="button"
            className="nav-round ajuda-btn"
            onClick={() => setMenuAjuda((aberto) => !aberto)}
            aria-label="Abrir ajuda"
            aria-haspopup="menu"
            aria-expanded={menuAjuda}
            title="Ajuda"
          >
            ?
          </button>
          {menuAjuda && (
            <div className="ajuda-menu" role="menu" aria-label="Ajudantes">
              <p className="ajuda-menu-titulo">Precisas de ajuda?</p>
              {AJUDANTES.map((ajudante) => (
                <button
                  key={ajudante.id}
                  type="button"
                  role="menuitem"
                  className="ajuda-menu-item"
                  onClick={() => {
                    setMenuAjuda(false)
                    navigate({ type: 'ajudante', id: ajudante.id })
                  }}
                >
                  <span
                    className="ajuda-menu-icone"
                    style={{ background: ajudante.cor }}
                    aria-hidden="true"
                  >
                    {ajudante.emoji}
                  </span>
                  <span className="ajuda-menu-texto">
                    <strong>{ajudante.nome}</strong>
                    <small>{ajudante.papel}</small>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          className="user-chip profile-chip"
          onClick={() => navigate({ type: 'profile' })}
          aria-label="Abrir perfil"
          title="Perfil"
        >
          <Avatar name={profile.name} photo={profile.photo} />
          <span className="user-name">{profile.name}</span>
        </button>
      </div>
    </div>
  )
}
