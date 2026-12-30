import { useEffect, useRef, useState } from 'react'
import { useBarraPagina } from '../lib/barra'
import { getAjudante, PERGUNTAS_GERAIS, responder } from '../lib/ajudantes'
import type { Navigate } from '../lib/nav'

type Mensagem = { de: 'ajudante' | 'utilizador'; texto: string }

/** Página de um ajudante: conversa de ajuda, ao estilo de um chat. */
export function Ajudante({ id, navigate }: { id: string; navigate: Navigate }) {
  const ajudante = getAjudante(id)
  useBarraPagina(ajudante?.nome)

  const [mensagens, setMensagens] = useState<Mensagem[]>(() =>
    ajudante ? [{ de: 'ajudante', texto: ajudante.ola }] : [],
  )
  const [texto, setTexto] = useState('')
  const [aEscrever, setAEscrever] = useState(false)
  const caixaRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    },
    [],
  )

  useEffect(() => {
    const caixa = caixaRef.current
    if (caixa) caixa.scrollTop = caixa.scrollHeight
  }, [mensagens, aEscrever])

  if (!ajudante) {
    return (
      <div className="ajudante-page">
        <p className="settings-hint">Esse ajudante não existe.</p>
        <div className="settings-group">
          <button
            type="button"
            className="settings-row"
            onClick={() => navigate({ type: 'settings', id: 'ajudantes' })}
          >
            <span className="settings-row-text">
              <strong>Voltar aos Ajudantes</strong>
            </span>
          </button>
        </div>
      </div>
    )
  }

  const sugestoes = (
    ajudante.topicos.length ? ajudante.topicos.map((topico) => topico.pergunta) : PERGUNTAS_GERAIS
  ).slice(0, 4)

  const perguntar = (pergunta: string) => {
    const limpa = pergunta.trim()
    if (!limpa || aEscrever) return
    setMensagens((anteriores) => [...anteriores, { de: 'utilizador', texto: limpa }])
    setTexto('')
    setAEscrever(true)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      setMensagens((anteriores) => [
        ...anteriores,
        { de: 'ajudante', texto: responder(ajudante.id, limpa) },
      ])
      setAEscrever(false)
    }, 550)
  }

  return (
    <div className="ajudante-page" data-ajudante={ajudante.id}>
      <header className="ajudante-topo">
        <span className="ajudante-avatar" style={{ background: ajudante.cor }} aria-hidden="true">
          {ajudante.emoji}
        </span>
        <div>
          <h2>{ajudante.nome}</h2>
          <p>{ajudante.descricao}</p>
        </div>
      </header>

      <div
        className="ajudante-chat"
        ref={caixaRef}
        role="log"
        aria-live="polite"
        aria-label={`Conversa com ${ajudante.nome}`}
      >
        {mensagens.map((mensagem, indice) => (
          <div
            key={indice}
            className={`ajudante-msg ${mensagem.de === 'ajudante' ? 'is-ajudante' : 'is-utilizador'}`}
          >
            {mensagem.texto}
          </div>
        ))}
        {aEscrever && (
          <div className="ajudante-msg is-ajudante ajudante-a-escrever">
            {ajudante.nome} está a escrever…
          </div>
        )}
      </div>

      {sugestoes.length > 0 && (
        <div className="ajudante-sugestoes">
          {sugestoes.map((pergunta) => (
            <button key={pergunta} type="button" onClick={() => perguntar(pergunta)} disabled={aEscrever}>
              {pergunta}
            </button>
          ))}
        </div>
      )}

      <form
        className="ajudante-form"
        onSubmit={(evento) => {
          evento.preventDefault()
          perguntar(texto)
        }}
      >
        <input
          type="text"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          placeholder="Escreve aqui o teu problema…"
          aria-label="Escrever a pergunta"
          autoComplete="off"
          enterKeyHint="send"
        />
        <button type="submit" disabled={!texto.trim() || aEscrever}>
          Enviar
        </button>
      </form>

      <p className="ajudante-aviso">
        Assistente de ajuda da goldenstream. Responde com as dúvidas mais comuns da app.
      </p>
    </div>
  )
}
