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
    if (!isAppEmpacotada()) return
    // Espera pela versão do APK: sem ela a comparação usaria a versão do site.
    await carregarVersaoNativa()
    const publicada = await versaoPublicada()
    if (haVersaoNova(publicada)) setNova(publicada)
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

  const instalar = async () => {
    if (aInstalar) return
    setErro('')
    setAInstalar(true)
    try {
      await instalarAtualizacao()
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não consegui atualizar agora.')
    } finally {
      setAInstalar(false)
    }
  }

  return (
    <div className="update-dialog-backdrop">
      <div
        className="update-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="update-dialog-title"
        aria-describedby="update-dialog-copy"
      >
        <p className="update-banner-eyebrow">Atualização disponível</p>
        <h2 className="update-dialog-title" id="update-dialog-title">
          Versão {nova.versao} pronta a instalar
        </h2>
        <p className="update-banner-copy" id="update-dialog-copy">
          {nova.novidades.length > 0
            ? `Está na ${versaoInstalada().nome}. O que muda:`
            : `Está na ${versaoInstalada().nome}. Toca em Atualizar para instalar a versão nova.`}
        </p>
        {nova.novidades.length > 0 && (
          <ul className="update-banner-list">
            {nova.novidades.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        <div className="update-banner-actions">
          <button
            type="button"
            className="connect-button"
            onClick={instalar}
            disabled={aInstalar}
          >
            {aInstalar ? 'A instalar…' : 'Atualizar'}
          </button>
          <button
            type="button"
            className="ghost-button"
            onClick={() => setDispensada(nova.codigo)}
            disabled={aInstalar}
          >
            Mais tarde
          </button>
        </div>
        {erro && <p className="update-banner-error">{erro}</p>}
      </div>
    </div>
  )
}
