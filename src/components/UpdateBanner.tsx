import { useCallback, useEffect, useState } from 'react'
import {
  carregarVersaoNativa,
  haVersaoNova,
  instalarAtualizacao,
  isAppEmpacotada,
  versaoInstalada,
  versaoPublicada,
  type VersaoPublicada,
} from '../lib/update'

/**
 * Pergunta de versão nova, só dentro do APK: o site é sempre o que está no servidor,
 * por isso não faz sentido comparar a versão consigo própria no navegador.
 *
 * Aparece como mensagem no centro do ecrã com o botão Atualizar e volta a procurar
 * versão nova quando a app regressa ao primeiro plano (e de vez em quando enquanto
 * está aberta), para não ser preciso fechá-la para descobrir uma atualização.
 */
export function UpdateBanner() {
  const [nova, setNova] = useState<VersaoPublicada | null>(null)
  const [dispensada, setDispensada] = useState<number | null>(null)
  const [aInstalar, setAInstalar] = useState(false)
  const [erro, setErro] = useState('')

  const procurar = useCallback(async () => {
    // No APK comparamos a versão instalada com a publicada. No site (browser) não
    // há versão instalada: mostramos a atualização a quem visita, para que possa
    // ver e instalar a app.
    await carregarVersaoNativa()
    const publicada = await versaoPublicada()
    if (!publicada) return
    if (isAppEmpacotada() && !haVersaoNova(publicada)) return
    setNova(publicada)
  }, [])

  useEffect(() => {
    void procurar()
    const aoVoltar = () => {
      if (document.visibilityState === 'visible') void procurar()
    }
    document.addEventListener('visibilitychange', aoVoltar)
    window.addEventListener('focus', aoVoltar)
    const relogio = window.setInterval(() => void procurar(), 15 * 60 * 1000)
    return () => {
      document.removeEventListener('visibilitychange', aoVoltar)
      window.removeEventListener('focus', aoVoltar)
      window.clearInterval(relogio)
    }
  }, [procurar])

  // "Mais tarde" cala só esta versão: uma ainda mais recente volta a perguntar.
  if (!nova || nova.codigo === dispensada) return null

  const instalada = versaoInstalada()
  const instalar = async () => {
    if (aInstalar) return
    setErro('')
    setAInstalar(true)
    try {
      await instalarAtualizacao()
      // Depois de atualizar a caixa desaparece.
      setDispensada(nova.codigo)
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não consegui atualizar agora.')
    } finally {
      setAInstalar(false)
    }
  }

  const novidades =
    nova.novidades.length > 0
      ? nova.novidades
      : [
          'Novo design e melhorias visuais.',
          'Melhor desempenho da aplicação.',
          'Novas funcionalidades musicais.',
          'Correção de erros e otimizações.',
        ]

  return (
    <div className="update-dialog-backdrop">
      <div className="update-dialog" role="alertdialog" aria-modal="true" aria-labelledby="update-dialog-title">
        <div className="update-logo">♫</div>

        <h1 className="update-title">
          Golden <span className="update-gold">Stream</span>
        </h1>

        <p className="update-description">
          Mantém a tua experiência musical sempre atualizada. Descobre as novidades da versão mais recente.
        </p>

        <div className="update-card" id="updateCard">
          <div className="update-version-info">
            {isAppEmpacotada() && (
              <div className="update-version-box">
                <small>Versão instalada</small>
                <strong>{instalada.nome}</strong>
              </div>
            )}
            <div className="update-version-box">
              <small>{isAppEmpacotada() ? 'Nova versão' : 'Versão publicada'}</small>
              <strong>{nova.versao}</strong>
            </div>
          </div>

          <h3 className="update-features-title">✦ Novidades desta atualização</h3>

          <ul className="update-features">
            {novidades.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <button
            type="button"
            className="update-button"
            onClick={instalar}
            disabled={aInstalar}
          >
            {aInstalar ? 'A instalar…' : isAppEmpacotada() ? '⬇ Atualizar agora' : '⬇ Descarregar APK'}
          </button>

          {aInstalar && (
            <div className="update-progress-area">
              <div className="update-progress-info">
                <span>A instalar…</span>
                <span>…</span>
              </div>
              <div className="update-progress-bar">
                <div className="update-progress-fill update-progress-indeterminate" />
              </div>
              <div className="update-status">A preparar a atualização…</div>
            </div>
          )}

          {!aInstalar && (
            <button
              type="button"
              className="update-later"
              onClick={() => setDispensada(nova.codigo)}
            >
              Mais tarde
            </button>
          )}

          {erro && <p className="update-error">{erro}</p>}
        </div>
      </div>
    </div>
  )
}
