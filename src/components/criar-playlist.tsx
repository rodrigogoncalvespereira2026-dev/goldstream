import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import "./criar-playlist.css";

const MAX_NOME = 40;

type Props = {
  /** Cria a playlist com o nome já normalizado. */
  criar: (nome: string) => void | Promise<void>;
  /** Nomes existentes, para impedir duplicados. */
  existentes?: readonly string[];
};

/**
 * Botão "Criar playlist" que abre um diálogo para escrever o nome.
 * O fluxo passa a ser: criar → nome → confirmar.
 */
export function BotaoCriarPlaylist({ criar, existentes = [] }: Props) {
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [aCriar, setACriar] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const gatilho = useRef<HTMLButtonElement>(null);
  const aCriarRef = useRef(false);
  const tituloId = useId();
  const erroId = useId();

  function fechar() {
    if (aCriarRef.current) return;
    setAberto(false);
    setNome("");
    setErro(null);
    gatilho.current?.focus();
  }

  useEffect(() => {
    if (!aberto) return;
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    campo.current?.focus();

    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") fechar();
    }

    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.body.style.overflow = overflowAnterior;
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [aberto]);

  async function submeter(evento: FormEvent) {
    evento.preventDefault();
    const limpo = nome.trim().replace(/\s+/g, " ");

    if (!limpo) {
      setErro("Escreve um nome para a playlist.");
      campo.current?.focus();
      return;
    }

    if (
      existentes.some(
        (existente) => existente.trim().toLowerCase() === limpo.toLowerCase(),
      )
    ) {
      setErro("Já tens uma playlist com esse nome.");
      campo.current?.select();
      return;
    }

    try {
      aCriarRef.current = true;
      setACriar(true);
      setErro(null);
      await criar(limpo);
      setAberto(false);
      setNome("");
      gatilho.current?.focus();
    } catch {
      setErro("Não foi possível criar a playlist. Tenta outra vez.");
    } finally {
      aCriarRef.current = false;
      setACriar(false);
    }
  }

  const valido = nome.trim().length > 0;

  return (
    <>
      <button
        ref={gatilho}
        type="button"
        className="ghost-button criar-playlist-trigger"
        onClick={() => setAberto(true)}
        aria-haspopup="dialog"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        Criar playlist
      </button>

      {aberto && (
        <div className="sheet-backdrop" onClick={fechar}>
          <div
            className="sheet criar-playlist"
            role="dialog"
            aria-modal="true"
            aria-labelledby={tituloId}
            onClick={(evento) => evento.stopPropagation()}
          >
            <div className="sheet-head">
              <div>
                <h2 id={tituloId}>Nova playlist</h2>
                <p className="criar-playlist-sub">
                  Dá um nome à playlist. Podes mudá-lo mais tarde.
                </p>
              </div>
              <button
                type="button"
                className="sheet-close"
                onClick={fechar}
                aria-label="Fechar"
              >
                ×
              </button>
            </div>

            <form className="criar-playlist-form" onSubmit={submeter} noValidate>
              <label className="criar-playlist-label" htmlFor={`${tituloId}-nome`}>
                Nome
              </label>
              <div
                className={`criar-playlist-field${erro ? " is-invalid" : ""}`}
              >
                <input
                  id={`${tituloId}-nome`}
                  ref={campo}
                  value={nome}
                  onChange={(evento) => {
                    setNome(evento.target.value);
                    if (erro) setErro(null);
                  }}
                  placeholder="Ex.: Chill de domingo"
                  aria-label="Nome da nova playlist"
                  aria-invalid={Boolean(erro)}
                  aria-describedby={erro ? erroId : undefined}
                  maxLength={MAX_NOME}
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="done"
                />
                <span className="criar-playlist-count" aria-hidden="true">
                  {nome.length}/{MAX_NOME}
                </span>
              </div>

              <p
                id={erroId}
                className="criar-playlist-erro"
                role={erro ? "alert" : undefined}
              >
                {erro}
              </p>

              <div className="criar-playlist-acoes">
                <button
                  type="button"
                  className="ghost-button"
                  onClick={fechar}
                  disabled={aCriar}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="connect-button"
                  disabled={!valido || aCriar}
                >
                  {aCriar ? "A criar…" : "Criar playlist"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
