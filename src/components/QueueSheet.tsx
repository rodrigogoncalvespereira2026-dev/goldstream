import { useMemo, useRef, useState } from 'react'
import type { TouchEvent as ReactTouchEvent } from 'react'
import { createPortal } from 'react-dom'
import { ALBUMS, PLAYLISTS, getTrack } from '../lib/catalog'
import { cx, formatTime, plural } from '../lib/format'
import { usePlayer } from '../lib/player'
import { CoverImage } from './CoverImage'
import { MusicNoteIcon, ShuffleIcon, TimerIcon } from './Icons'

const TIMER_OPTIONS = [5, 10, 15, 30, 45, 60]

/** Faixa da fila com a posição original na ordem de reprodução. */
type QueueItem = { id: string; index: number }

/** Folha da fila: a faixa em curso, o que vem a seguir e o que já tocou. */
export function QueueSheet({ onClose }: { onClose: () => void }) {
  const {
    queue,
    queueIndex,
    jumpTo,
    removeFromQueue,
    shuffle,
    toggleShuffle,
    sleepEndsAt,
    startSleepTimer,
    cancelSleepTimer,
    durations,
  } = usePlayer()
  const [showTimer, setShowTimer] = useState(false)

  // Deslizar para baixo fecha a fila, como no ecrã "Agora tocando".
  const listaRef = useRef<HTMLDivElement>(null)
  const dragStart = useRef<number | null>(null)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [closing, setClosing] = useState(false)

  const label = useMemo(() => {
    if (!queue.length) return 'A tua fila'
    const same = (ids: string[]) => ids.length === queue.length && ids.every((id, i) => id === queue[i])
    const album = ALBUMS.find((item) => same(item.trackIds))
    if (album) return album.title
    const playlist = PLAYLISTS.find((item) => same(item.trackIds))
    if (playlist) return playlist.name
    return 'A tua fila'
  }, [queue])

  const items = useMemo<QueueItem[]>(
    () => queue.map((id, index) => ({ id, index })).filter((item) => Boolean(getTrack(item.id))),
    [queue],
  )

  // -1 quando não há faixa em curso: tudo o que está na fila fica por tocar.
  const currentIndex = queueIndex >= 0 && queueIndex < queue.length ? queueIndex : -1
  const current = currentIndex >= 0 ? (items.find((item) => item.index === currentIndex) ?? null) : null
  const upcoming = items.filter((item) => item.index > currentIndex)
  const past = currentIndex > 0 ? items.filter((item) => item.index < currentIndex) : []

  const restante = upcoming.reduce(
    (sum, item) => sum + (durations[item.id] ?? getTrack(item.id)?.duration ?? 0),
    0,
  )

  const remaining = sleepEndsAt ? Math.max(0, Math.ceil((sleepEndsAt - Date.now()) / 60_000)) : 0

  // "A reproduzir X" só quando a fila ainda é o álbum ou a playlist inteira.
  const contexto = !items.length ? 'Nada na fila' : label === 'A tua fila' ? 'A tua fila' : `A reproduzir ${label}`

  const row = (item: QueueItem, position: number | null) => {
    const track = getTrack(item.id)
    if (!track) return null
    const active = item.index === currentIndex
    const length = durations[item.id] ?? track.duration ?? 0
    return (
      <li key={`${item.id}-${item.index}`} className={cx('queue-row', active && 'is-current')}>
        <button
          type="button"
          className="queue-play"
          onClick={() => jumpTo(item.id)}
          aria-label={`Tocar ${track.title}`}
        >
          <span className="queue-index" aria-hidden="true">
            {position ?? ''}
          </span>
          <CoverImage className="queue-art" src={track.cover} />
          <span className="queue-text">
            <strong>{track.title}</strong>
            <span>{track.artist}</span>
          </span>
          {length > 0 && <span className="queue-time">{formatTime(length)}</span>}
        </button>
        {active ? (
          <span className="queue-badge">A tocar</span>
        ) : (
          <button
            type="button"
            className="queue-remove"
            onClick={() => removeFromQueue(item.id)}
            aria-label={`Tirar ${track.title} da fila`}
          >
            ×
          </button>
        )}
      </li>
    )
  }

  const fechar = () => {
    setClosing(true)
    window.setTimeout(onClose, 200)
  }

  const resetDrag = () => {
    dragStart.current = null
    setDragging(false)
    setDragY(0)
  }

  const aoTocar = (event: ReactTouchEvent) => {
    if (event.touches.length !== 1) return
    // Só arrasta a folha quando a lista já está no topo; senão está a rolar.
    if ((listaRef.current?.scrollTop ?? 0) > 0) return
    dragStart.current = event.touches[0].clientY
    setDragging(true)
  }

  const aoArrastar = (event: ReactTouchEvent) => {
    if (dragStart.current === null) return
    const delta = event.touches[0].clientY - dragStart.current
    // Para baixo acompanha o dedo; para cima oferece resistência.
    setDragY(delta > 0 ? delta : delta * 0.25)
  }

  const aoLargar = () => {
    if (dragStart.current === null) return
    dragStart.current = null
    if (dragY > 110) {
      setDragging(false)
      setClosing(true)
      window.setTimeout(onClose, 200)
      return
    }
    resetDrag()
  }

  // Fora do "Agora tocando": aquela folha tem transform e a fila deixaria de
  // ficar colada ao ecrã quando a página está rolada.
  return createPortal(
    <div className="sheet-backdrop queue-backdrop" onClick={onClose}>
      <div
        className="sheet queue-sheet"
        role="dialog"
        aria-label="Fila"
        onTouchStart={aoTocar}
        onTouchMove={aoArrastar}
        onTouchEnd={aoLargar}
        onTouchCancel={resetDrag}
        onClick={(event) => event.stopPropagation()}
        style={{
          transform: closing ? 'translateY(100%)' : `translateY(${Math.max(0, dragY)}px)`,
          transition: dragging ? 'none' : 'transform 0.22s ease',
        }}
      >
        <span className="queue-handle" aria-hidden="true" />
        <div className="sheet-head queue-head">
          <div>
            <h2>Fila</h2>
            <p className="queue-context">{contexto}</p>
          </div>
          <button type="button" className="sheet-close" onClick={fechar} aria-label="Fechar fila">
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <p className="sheet-empty queue-empty">A fila está vazia. Escolhe uma música para começar.</p>
        ) : (
          <div className="queue-scroll" ref={listaRef}>
            {current && (
              <section className="queue-section">
                <h3 className="queue-label">A tocar agora</h3>
                <ul className="queue-list">{row(current, null)}</ul>
              </section>
            )}

            {upcoming.length > 0 && (
              <section className="queue-section">
                <h3 className="queue-label">
                  A seguir <span>{upcoming.length}</span>
                </h3>
                <ul className="queue-list">{upcoming.map((item, position) => row(item, position + 1))}</ul>
              </section>
            )}

            {past.length > 0 && (
              <section className="queue-section is-past">
                <h3 className="queue-label">
                  Já tocadas <span>{past.length}</span>
                </h3>
                <ul className="queue-list">{past.map((item) => row(item, null))}</ul>
              </section>
            )}
          </div>
        )}

        <div className="queue-foot">
          <p className="queue-count">{plural(items.length, 'música na fila', 'músicas na fila')}</p>
          {restante > 0 && <p className="queue-count">{formatTime(restante)}</p>}
        </div>

        {showTimer && (
          <div className="queue-timer">
            <p>Parar o áudio dentro de</p>
            <div className="chips">
              {TIMER_OPTIONS.map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  className="chip"
                  onClick={() => {
                    startSleepTimer(minutes)
                    setShowTimer(false)
                  }}
                >
                  {minutes} min
                </button>
              ))}
              {sleepEndsAt && (
                <button
                  type="button"
                  className="chip"
                  onClick={() => {
                    cancelSleepTimer()
                    setShowTimer(false)
                  }}
                >
                  Desligar
                </button>
              )}
            </div>
          </div>
        )}

        <div className="queue-actions">
          <button
            type="button"
            className={cx('queue-action', shuffle && 'is-on')}
            onClick={toggleShuffle}
            aria-pressed={shuffle}
          >
            <ShuffleIcon size={20} />
            {shuffle ? 'Aleatório ligado' : 'Modo aleatório'}
          </button>
          <button
            type="button"
            className={cx('queue-action', Boolean(sleepEndsAt) && 'is-on')}
            onClick={() => setShowTimer((prev) => !prev)}
            aria-pressed={Boolean(sleepEndsAt)}
          >
            {sleepEndsAt ? <TimerIcon size={20} /> : <MusicNoteIcon size={20} />}
            {sleepEndsAt ? `Temporizador · ${remaining} min` : 'Temporizador'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
