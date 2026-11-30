import { useEffect, useRef, useState } from 'react'
import type { TouchEvent as ReactTouchEvent } from 'react'
import { formatTime } from '../lib/format'
import { usePlayer, usePlayerTime } from '../lib/player'
import { useMediaQuery } from '../lib/useMediaQuery'
import { Slider } from './Slider'
import { CoverImage } from './CoverImage'
import { NowPlaying } from './NowPlaying'
import { QueueSheet } from './QueueSheet'
import { RadioButton } from './RadioButton'
import {
  HeartIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  RepeatIcon,
  RepeatOneIcon,
  QueueIcon,
  ShuffleIcon,
  VideoIcon,
  VolumeIcon,
} from './Icons'
import { cx, plural } from '../lib/format'
import { useVideoAtivo } from '../lib/videoOpcao'

/** O sistema pediu para reduzir as animações? */
function useMovimentoReduzido(): boolean {
  const consulta = () =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null
  const [reduzido, setReduzido] = useState(() => Boolean(consulta()?.matches))

  useEffect(() => {
    const media = consulta()
    if (!media) return
    const aoMudar = () => setReduzido(media.matches)
    aoMudar()
    media.addEventListener('change', aoMudar)
    return () => media.removeEventListener('change', aoMudar)
  }, [])

  return reduzido
}

/**
 * Nome da faixa no player: quando não cabe, desliza em ciclo contínuo (o texto
 * repete-se para a emenda não se notar). Quando cabe, fica quieto. Com
 * "reduzir movimento" no sistema, ou com o rato por cima, não desliza.
 */
function TituloRolante({ texto }: { texto: string }) {
  const caixa = useRef<HTMLSpanElement>(null)
  const trilho = useRef<HTMLSpanElement>(null)
  const animacao = useRef<Animation | null>(null)
  const [rolar, setRolar] = useState(false)
  const [duracao, setDuracao] = useState(14)
  const [pausado, setPausado] = useState(false)
  const movimentoReduzido = useMovimentoReduzido()
  /** Só desliza se não couber e se o sistema não pediu menos movimento. */
  const deslizar = rolar && !movimentoReduzido
  /** Segundos parado no fim de cada volta, antes de começar outra. */
  const PAUSA_NO_FIM = 2

  useEffect(() => {
    const medir = () => {
      const el = caixa.current
      if (!el) return
      const primeiro = el.querySelector<HTMLElement>('.player-title-texto')
      const largura = primeiro ? primeiro.offsetWidth : el.scrollWidth
      const excesso = largura > el.clientWidth + 1
      setRolar(excesso)
      // ~45 px por segundo: devagar, mas vê-se o nome a passar.
      if (excesso) setDuracao(Math.min(45, Math.max(9, Math.round(largura / 45))))
    }
    medir()
    // A largura do player muda com a janela (e com a barra lateral).
    const aoRedimensionar = () => window.requestAnimationFrame(medir)
    window.addEventListener('resize', aoRedimensionar)
    return () => window.removeEventListener('resize', aoRedimensionar)
  }, [texto, movimentoReduzido])

  // Uma volta anda em `duracao` segundos e fica parada `PAUSA_NO_FIM` no fim; depois repete.
  useEffect(() => {
    const el = trilho.current
    const atual = animacao.current
    if (!el || !deslizar) {
      atual?.cancel()
      animacao.current = null
      return
    }
    const total = duracao + PAUSA_NO_FIM
    const parado = duracao / total
    const anim = el.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-50%)', offset: parado },
        { transform: 'translateX(-50%)' },
      ],
      { duration: total * 1000, iterations: Infinity, easing: 'linear' },
    )
    animacao.current = anim
    return () => {
      anim.cancel()
      animacao.current = null
    }
  }, [deslizar, duracao])

  // Rato por cima: pára sem perder o sítio; ao sair, continua de onde estava.
  useEffect(() => {
    const anim = animacao.current
    if (!anim) return
    if (pausado) anim.pause()
    else anim.play()
  }, [pausado, deslizar])

  return (
    <span
      ref={caixa}
      className={cx('player-title', deslizar && 'is-rolar')}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setPausado(true)
      }}
      onPointerLeave={() => setPausado(false)}
    >
      {deslizar ? (
        <span ref={trilho} className="player-title-track">
          <span className="player-title-texto">{texto}</span>
          <span className="player-title-texto" aria-hidden="true">
            {texto}
          </span>
        </span>
      ) : (
        // Sem deslizar o texto é simples, para o corte com reticências funcionar.
        texto
      )}
    </span>
  )
}

export function PlayerBar() {
  const {
    current,
    queue,
    isPlaying,
    toggle,
    next,
    prev,
    shuffle,
    toggleShuffle,
    repeat,
    cycleRepeat,
    changeVolume,
    toggleMute,
    muted,
    volume,
    isLiked,
    toggleLike,
    openWatch,
  } = usePlayer()
  const { currentTime, duration, seek } = usePlayerTime()
  const [videoAtivo] = useVideoAtivo()
  const isMobile = useMediaQuery('(max-width: 760px)')
  const [expanded, setExpanded] = useState(false)
  const [queueOpen, setQueueOpen] = useState(false)

  // Deslizar a barra para cima abre o ecrã "Agora tocando".
  const touchStartY = useRef<number | null>(null)

  const handleBarTouchStart = (event: ReactTouchEvent) => {
    if (!isMobile) return
    touchStartY.current = event.touches[0]?.clientY ?? null
  }

  const handleBarTouchEnd = (event: ReactTouchEvent) => {
    if (!isMobile || touchStartY.current === null) return
    const endY = event.changedTouches[0]?.clientY ?? touchStartY.current
    const delta = endY - touchStartY.current
    touchStartY.current = null
    if (delta < -36) setExpanded(true)
  }

  const liked = current ? isLiked(current.id) : false
  const effectiveVolume = muted ? 0 : volume
  const progress = duration ? Math.min(100, (currentTime / duration) * 100) : 0

  return (
    <>
      <footer
        className={cx('player', isMobile && 'is-mobile')}
        onTouchStart={handleBarTouchStart}
        onTouchEnd={handleBarTouchEnd}
      >
        <div className="player-mini-progress" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>

        <div className="player-left">
          {current ? (
            <>
              <button
                type="button"
                className="player-open"
                onClick={() => isMobile && setExpanded(true)}
                tabIndex={isMobile ? 0 : -1}
                aria-label={isMobile ? `Abrir player: ${current.title}` : undefined}
              >
                <CoverImage className="player-art" src={current.cover} loading="eager" />
                <span className="player-meta">
                  <TituloRolante texto={current.title} />
                  <span className="player-artist">{current.artist}</span>
                </span>
              </button>
              <RadioButton artist={current.artist} variant="icon" />
              {videoAtivo && current.provider === 'youtube' && current.videoId && (
                <button
                  type="button"
                  className="icon-button player-watch"
                  onClick={() => openWatch(current.videoId as string)}
                  aria-label="Ver vídeo"
                  title="Ver vídeo"
                >
                  <VideoIcon size={18} />
                </button>
              )}
              <button
                type="button"
                className={cx('icon-button', liked && 'is-liked')}
                onClick={() => toggleLike(current.id)}
                aria-label={liked ? 'Remover das músicas curtidas' : 'Curtir música'}
                aria-pressed={liked}
              >
                <HeartIcon size={18} filled={liked} />
              </button>
            </>
          ) : (
            <button
              type="button"
              className="player-open"
              onClick={() => isMobile && setExpanded(true)}
              tabIndex={isMobile ? 0 : -1}
              aria-label={isMobile ? 'Abrir player' : undefined}
            >
              <span className="player-empty">
                <span className="player-empty-title">Nada tocando</span>
                <span className="player-empty-sub">Escolha uma música para começar</span>
              </span>
            </button>
          )}
        </div>

      <div className="player-center">
        <div className="player-controls">
          <button
            type="button"
            className={cx('icon-button', 'player-shuffle', shuffle && 'is-on')}
            onClick={toggleShuffle}
            aria-label="Modo aleatório"
            aria-pressed={shuffle}
          >
            <ShuffleIcon size={19} />
          </button>
          <button type="button" className="icon-button" onClick={prev} aria-label="Faixa anterior">
            <PrevIcon size={20} />
          </button>
          <button
            type="button"
            className="play-circle"
            onClick={toggle}
            aria-label={isPlaying ? 'Pausar' : 'Tocar'}
          >
            {isPlaying ? <PauseIcon size={19} /> : <PlayIcon size={19} />}
          </button>
          <button type="button" className="icon-button" onClick={next} aria-label="Próxima faixa">
            <NextIcon size={20} />
          </button>
          <button
            type="button"
            className={cx('icon-button', 'player-repeat', repeat !== 'off' && 'is-on', repeat === 'one' && 'repeat-one')}
            onClick={cycleRepeat}
            aria-label={
              repeat === 'one'
                ? 'Repetir uma faixa'
                : repeat === 'all'
                  ? 'Repetir tudo'
                  : 'Repetir'
            }
            role="checkbox"
            aria-checked={repeat !== 'off'}
            title={
              repeat === 'one' ? 'Repetindo esta faixa' : repeat === 'all' ? 'Repetindo a fila' : 'Repetição desligada'
            }
          >
            {repeat === 'one' ? <RepeatOneIcon size={24} /> : <RepeatIcon size={24} />}
            <span className="repeat-badge">1</span>
          </button>
        </div>

        <div className="progress">
          <span className="time">{formatTime(currentTime)}</span>
          <Slider
            value={currentTime}
            max={duration || 1}
            onChange={seek}
            ariaLabel="Progresso da música"
          />
          <span className="time">{duration ? formatTime(duration) : '0:00'}</span>
        </div>
      </div>

      <div className="player-right">
        <button
          type="button"
          className={cx('icon-button', 'player-queue', queue.length > 0 && 'has-queue')}
          onClick={() => setQueueOpen(true)}
          aria-label={`Abrir fila${queue.length ? ` · ${plural(queue.length, 'música', 'músicas')}` : ''}`}
          title="Abrir fila"
        >
          <QueueIcon size={19} />
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={toggleMute}
          aria-label={muted ? 'Ativar som' : 'Silenciar'}
        >
          <VolumeIcon size={19} level={effectiveVolume === 0 ? 0 : effectiveVolume > 0.5 ? 2 : 1} />
        </button>
        <Slider
          className="volume-slider"
          value={effectiveVolume}
          max={1}
          onChange={changeVolume}
          ariaLabel="Volume"
        />
        </div>
      </footer>

      {isMobile && <NowPlaying open={expanded} onClose={() => setExpanded(false)} />}
      {!isMobile && queueOpen && <QueueSheet onClose={() => setQueueOpen(false)} />}
    </>
  )
}
