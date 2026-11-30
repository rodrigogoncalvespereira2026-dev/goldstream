import { useEffect, useRef, useState } from 'react'
import type { TouchEvent as ReactTouchEvent } from 'react'
import { getAlbum, getTrack } from '../lib/catalog'
import { fetchLyrics, type LyricsResult, parseSyncedLyrics, type SyncedLine } from '../lib/lyrics'
import { useLyricClock } from '../lib/useLyricClock'
import { useVideoAtivo } from '../lib/videoOpcao'
import { useNpTransparente } from '../lib/npTransparente'
import { useBackground } from '../lib/backgrounds'
import { BackgroundScene } from './BackgroundScene'
import { cx, formatTime } from '../lib/format'
import { usePlayer, usePlayerTime } from '../lib/player'
import { getYT, loadYouTubeApi, type YTPlayer } from '../lib/youtube'
import { CoverImage } from './CoverImage'
import { Slider } from './Slider'
import { RadioButton } from './RadioButton'
import { PlaylistSheet } from './PlaylistSheet'
import { LyricsSheet } from './LyricsSheet'
import { QueueSheet } from './QueueSheet'
import {
  ChevronDownIcon,
  HeartIcon,
  MusicNoteIcon,
  NextIcon,
  PauseIcon,
  PlusIcon,
  QueueIcon,
  PlayIcon,
  PrevIcon,
  RepeatIcon,
  RepeatOneIcon,
  ShareIcon,
  ShuffleIcon,
  VideoIcon,
} from './Icons'

type NowPlayingProps = {
  open: boolean
  onClose: () => void
}

/** Ecrã inteiro "Agora tocando" — usado apenas no telemóvel. */
export function NowPlaying({ open, onClose }: NowPlayingProps) {
  const {
    current,
    isPlaying,
    toggle,
    next,
    prev,
    shuffle,
    toggleShuffle,
    repeat,
    cycleRepeat,
    isLiked,
    toggleLike,
    openWatch,
    closeWatch,
    watchVideoId,
    watchInline,
    reportWatchTime,
    reportWatchPlaying,
    queue,
    queueIndex,
    jumpTo,
    removeFromQueue,
  } = usePlayer()
  const { currentTime, duration, seek } = usePlayerTime()

  // Deslizar: puxar para baixo fecha o ecrã, como no Spotify.
  const sheetRef = useRef<HTMLDivElement>(null)
  const dragStart = useRef<number | null>(null)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [closing, setClosing] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [queueOpen, setQueueOpen] = useState(false)
  const [lyricsOpen, setLyricsOpen] = useState(false)
  const [lyrics, setLyrics] = useState<LyricsResult | null>(null)
  const [syncedLines, setSyncedLines] = useState<SyncedLine[]>([])
  const [scrolled, setScrolled] = useState(false)
  /** Segundo do áudio em que o vídeo começa (o vídeo continua de onde a música ia). */
  const [videoStart, setVideoStart] = useState(0)

  // Modo vídeo: o vídeo toca no lugar da capa e o áudio da app fica em pausa.
  const watching = Boolean(watchInline && watchVideoId)
  const [videoAtivo] = useVideoAtivo()
  const [fundoTransparente] = useNpTransparente()
  const [background] = useBackground()

  const showVideo = () => {
    if (!current?.videoId) return
    setVideoStart(Math.floor(currentTime))
    openWatch(current.videoId, { inline: true })
  }

  // Faixa seguinte/anterior em modo vídeo: o vídeo acompanha a faixa nova. Uma
  // faixa sem vídeo (catálogo) volta ao áudio.
  useEffect(() => {
    if (!watching) return
    if (!current?.videoId) {
      closeWatch({ play: true })
      return
    }
    if (current.videoId !== watchVideoId) {
      setVideoStart(0)
      openWatch(current.videoId, { inline: true })
    }
  }, [watching, current, watchVideoId, openWatch, closeWatch])

  // O vídeo da capa manda no tempo: a barra e a letra seguem-no, o arrasto da
  // barra mexe no vídeo e, no fim do vídeo, passa à faixa seguinte.
  const videoFrameRef = useRef<HTMLIFrameElement>(null)
  const videoPlayerRef = useRef<YTPlayer | null>(null)
  useEffect(() => {
    if (!watching || !watchVideoId) return
    const frame = videoFrameRef.current
    if (!frame) return
    let cancelled = false
    let timer = 0
    void loadYouTubeApi()
      .then(() => {
        const YT = getYT()
        if (cancelled || !YT?.Player) return
        // Liga a API ao iframe que já existe (enablejsapi=1 no endereço).
        new YT.Player(frame, {
          events: {
            onReady: (event) => {
              if (cancelled) return
              const player = event.target
              videoPlayerRef.current = player
              timer = window.setInterval(() => {
                try {
                  reportWatchTime(player.getCurrentTime?.() ?? 0, player.getDuration?.() ?? 0)
                } catch {
                  /* iframe a sair */
                }
              }, 250)
            },
            onStateChange: (event) => {
              if (cancelled) return
              reportWatchPlaying(event.data === 1)
              if (event.data === 0) next()
            },
          },
        })
      })
      .catch(() => {})
    return () => {
      cancelled = true
      window.clearInterval(timer)
      videoPlayerRef.current = null
    }
  }, [watching, watchVideoId, reportWatchTime, reportWatchPlaying, next])

  const seekTo = (seconds: number) => {
    if (watching) {
      try {
        videoPlayerRef.current?.seekTo?.(seconds, true)
      } catch {
        /* vídeo ainda a carregar */
      }
      reportWatchTime(seconds)
      return
    }
    seek(seconds)
  }

  // Minimizar o "agora tocando" com o vídeo aberto: volta ao áudio.
  useEffect(() => {
    if (!open && watching) closeWatch()
  }, [open, watching, closeWatch])
  const [copied, setCopied] = useState(false)

  // A letra é pedida quando a música muda (só com o ecrã aberto, para não gastar dados à toa).
  useEffect(() => {
    if (!open || !current) {
      setLyrics(null)
      return
    }
    const controller = new AbortController()
    setLyrics(null)
    void fetchLyrics(current, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setLyrics(result)
          setSyncedLines(parseSyncedLyrics(result?.sync))
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [open, current])

  // Linha ativa certa ao décimo de segundo (o mesmo relógio e ajuste da folha da letra).
  const { index: activeLineIndex } = useLyricClock(syncedLines, current?.id)

  // A prévia acompanha a música: a linha anterior, a ativa e as duas seguintes.
  // Antes mostrava sempre as 4 primeiras e a linha ativa desaparecia depois delas.
  const previewStart = Math.max(0, Math.min(activeLineIndex - 1, syncedLines.length - 4))

  const share = async () => {
    if (!current) return
    // Só o link do vídeo conta como link da música: a página inicial da app não é.
    const url = current.videoId ? `https://www.youtube.com/watch?v=${current.videoId}` : ''
    const text = `A ouvir «${current.title}» de ${current.artist} na goldenstream`
    const data = {
      title: `${current.title} — ${current.artist}`,
      text,
      ...(url ? { url } : {}),
    }
    try {
      if (navigator.share) {
        await navigator.share(data)
        return
      }
      await navigator.clipboard.writeText(url ? `${text} ${url}` : text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* partilha cancelada */
    }
  }

  const resetDrag = () => {
    setDragging(false)
    setDragY(0)
  }

  const handleTouchStart = (event: ReactTouchEvent) => {
    if (event.touches.length !== 1) return
    if ((sheetRef.current?.scrollTop ?? 0) > 0) return
    dragStart.current = event.touches[0].clientY
    setDragging(true)
  }

  const handleTouchMove = (event: ReactTouchEvent) => {
    if (dragStart.current === null) return
    const delta = event.touches[0].clientY - dragStart.current
    // Para baixo acompanha o dedo; para cima oferece resistência.
    setDragY(delta > 0 ? delta : delta * 0.25)
  }

  const handleTouchEnd = () => {
    if (dragStart.current === null) return
    dragStart.current = null
    if (dragY > 110) {
      setDragging(false)
      setClosing(true)
      window.setTimeout(() => {
        setClosing(false)
        setDragY(0)
        onClose()
      }, 200)
      return
    }
    resetDrag()
  }

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const liked = current ? isLiked(current.id) : false
  const tint = current ? (getAlbum(current.albumId)?.tint ?? '#1f1f1f') : '#1f1f1f'

  return (
    <div
      ref={sheetRef}
      className={cx('now-playing', dragging && 'is-dragging', fundoTransparente && 'is-transparente')}
      role="dialog"
      aria-modal="true"
      aria-label="Agora tocando"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={resetDrag}
      onScroll={(event) => {
        const next = event.currentTarget.scrollTop > 8
        if (next !== scrolled) setScrolled(next)
      }}
      style={{
        background: `linear-gradient(180deg, ${tint} 0%, #0a0a0a 62%)`,
        transform: closing ? 'translateY(100%)' : `translateY(${Math.max(0, dragY)}px)`,
        transition: dragging ? 'none' : 'transform 0.22s ease',
      }}
    >
      {fundoTransparente && <div className="np-backdrop" aria-hidden="true">
          <BackgroundScene id={background} />
        </div>}

      <div className="np-inner">
        <div className={cx('np-top', scrolled && 'is-scrolled')}>
          <button type="button" className="np-round" onClick={onClose} aria-label="Minimizar player">
            <ChevronDownIcon size={26} />
          </button>
          <div className="np-heading">
            <span className="np-kicker">
              {isPlaying && <span className="np-live" aria-hidden="true" />}
              {isPlaying ? 'A tocar agora' : 'Em pausa'}
            </span>
            {current && (
              <span className="np-context">
                {current.provider === 'youtube' ? 'YouTube' : current.albumTitle}
              </span>
            )}
          </div>
          {current ? (
            <button
              type="button"
              className="np-round"
              onClick={() => setQueueOpen(true)}
              aria-label="Ver fila"
            >
              <QueueIcon size={22} />
            </button>
          ) : (
            <span className="np-round-spacer" aria-hidden="true" />
          )}
        </div>

        {current ? (
          <>
            {watching && watchVideoId ? (
              <div className="np-art is-video">
                <iframe
                  key={watchVideoId}
                  ref={videoFrameRef}
                  src={`https://www.youtube.com/embed/${watchVideoId}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}&start=${videoStart}`}
                  title={`Vídeo de ${current.title}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            ) : (
              <div className="np-art">
                <CoverImage src={current.cover} loading="eager" />
              </div>
            )}

            <div className="np-meta">
              <div className="np-text">
                <h2 className="np-title">{current.title}</h2>
                <p className="np-artist">{current.artist}</p>
              </div>
              <button
                type="button"
                className="np-like"
                onClick={() => setSheetOpen(true)}
                aria-label="Adicionar a uma playlist"
              >
                <PlusIcon size={24} />
              </button>
              <button
                type="button"
                className={cx('np-like', liked && 'is-liked')}
                onClick={() => toggleLike(current.id)}
                aria-label={liked ? 'Remover das músicas curtidas' : 'Curtir música'}
                aria-pressed={liked}
              >
                <HeartIcon size={24} filled={liked} />
              </button>
            </div>

            <div className="np-actions">
              {(videoAtivo || watching) && current.provider === 'youtube' && current.videoId && (
                <button
                  type="button"
                  className={cx('np-watch', watching && 'is-on')}
                  onClick={() => (watching ? closeWatch({ play: true }) : showVideo())}
                  aria-pressed={watching}
                >
                  {watching ? <MusicNoteIcon size={17} /> : <VideoIcon size={17} />}
                  {watching ? 'Ouvir em áudio' : 'Ver vídeo'}
                </button>
              )}
              <RadioButton artist={current.artist} />
            </div>

            <div className="np-progress">
              <Slider
                value={currentTime}
                max={duration || 1}
                onChange={seekTo}
                ariaLabel="Progresso da música"
              />
              <div className="np-times">
                <span>{formatTime(currentTime)}</span>
                <span>{duration ? formatTime(duration) : '0:00'}</span>
              </div>
            </div>

            <div className="np-controls">
              <button
                type="button"
                className={cx('np-control', shuffle && 'is-on')}
                onClick={toggleShuffle}
                aria-label="Modo aleatório"
                aria-pressed={shuffle}
              >
                <ShuffleIcon size={22} />
              </button>
              <button type="button" className="np-control" onClick={prev} aria-label="Faixa anterior">
                <PrevIcon size={30} />
              </button>
              <button
                type="button"
                className="np-play"
                // Em modo vídeo o som é o do vídeo: o play volta ao áudio e toca.
                onClick={() => (watching ? closeWatch({ play: true }) : toggle())}
                aria-label={isPlaying ? 'Pausar' : 'Tocar'}
              >
                {isPlaying ? <PauseIcon size={28} /> : <PlayIcon size={28} />}
              </button>
              <button type="button" className="np-control" onClick={next} aria-label="Próxima faixa">
                <NextIcon size={30} />
              </button>
              <button
                type="button"
                className={cx('np-control', repeat !== 'off' && 'is-on')}
                onClick={cycleRepeat}
                aria-label={
                  repeat === 'one'
                    ? 'Repetir esta faixa'
                    : repeat === 'all'
                      ? 'Repetir fila'
                      : 'Repetir desligado'
                }
                aria-pressed={repeat !== 'off'}
              >
                {repeat === 'one' ? <RepeatOneIcon size={22} /> : <RepeatIcon size={22} />}
              </button>
            </div>

            <div className="np-extras">
              <button
                type="button"
                className="np-extra np-extra-share"
                onClick={share}
                aria-label="Partilhar música"
              >
                <ShareIcon size={18} />
                <span className="np-extra-label">Partilhar</span>
                {copied && <span className="np-extra-note">Copiado</span>}
              </button>
              <button type="button" className="np-extra" onClick={() => setQueueOpen(true)} aria-label="Ver fila">
                <QueueIcon size={22} />
              </button>
            </div>

            {lyrics && (
              <section className="np-lyrics-preview">
                <h3 className="np-lyrics-preview-title">Prévia da letra</h3>
                <div className="np-lyrics-body">
                  {syncedLines.length ? (
                    syncedLines
                      .slice(previewStart, previewStart + 4)
                      .map((_line, offset) => previewStart + offset)
                      .map((index) => (
                        <p
                          key={index}
                          className={cx('np-lyrics-line', {
                            'is-active': index === activeLineIndex,
                            'is-passed': index < activeLineIndex,
                          })}
                        >
                          {syncedLines[index].text}
                        </p>
                      ))
                  ) : (
                    lyrics.plain
                      .split('\n')
                      .filter((line) => line.trim())
                      .slice(0, 4)
                      .map((line, index) => (
                        <p key={index} className="np-lyrics-line">
                          {line}
                        </p>
                      ))
                  )}
                </div>
                <button type="button" className="np-lyrics-more" onClick={() => setLyricsOpen(true)}>
                  Mostrar letra
                </button>
              </section>
            )}

            {queue.length > 1 && (
              <section className="np-queue">
                <h3 className="np-queue-title">
                  <QueueIcon size={16} /> A seguir · {queue.length - queueIndex - 1} na fila
                </h3>
                <ul className="np-queue-list">
                  {queue.slice(0, Math.min(queue.length, queueIndex + 4)).map((id, index) => {
                    const track = getTrack(id)
                    if (!track) return null
                    const active = index === queueIndex
                    return (
                      <li key={`${id}-${index}`} className={cx('np-queue-row', active && 'is-current')}>
                        <button
                          type="button"
                          className="np-queue-play"
                          onClick={() => jumpTo(id)}
                          aria-label={`Tocar ${track.title}`}
                        >
                          <CoverImage className="np-queue-art" src={track.cover} />
                          <span className="np-queue-text">
                            <strong>{track.title}</strong>
                            <span>{track.artist}</span>
                          </span>
                          {active && <span className="np-queue-now">A tocar</span>}
                        </button>
                        <button
                          type="button"
                          className="np-queue-remove"
                          onClick={() => removeFromQueue(id)}
                          aria-label={`Tirar ${track.title} da fila`}
                        >
                          ×
                        </button>
                      </li>
                    )
                  })}
                </ul>
                {queue.length > queueIndex + 4 && (
                  <button type="button" className="np-queue-more" onClick={() => setQueueOpen(true)}>
                    Ver fila completa
                  </button>
                )}
              </section>
            )}

            <p className="np-source">
              {current.provider === 'youtube' ? 'A tocar no YouTube' : 'A tocar na goldenstream'}
            </p>

            {sheetOpen && <PlaylistSheet trackId={current.id} onClose={() => setSheetOpen(false)} />}
            {queueOpen && <QueueSheet onClose={() => setQueueOpen(false)} />}
            {lyricsOpen && <LyricsSheet track={current} onClose={() => setLyricsOpen(false)} />}
          </>
        ) : (
          <div className="np-empty">
            <h2>Nada tocando</h2>
            <p>Escolha uma música para começar.</p>
          </div>
        )}
      </div>
    </div>
  )
}
