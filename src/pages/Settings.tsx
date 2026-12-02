import { useState } from 'react'
import type { ReactNode } from 'react'
import { Capacitor } from '@capacitor/core'
import { Section } from '../components/Cards'
import { Avatar } from '../components/Avatar'
import {
  ChevronRightIcon,
  DownloadIcon,
  InfoIcon,
  RefreshIcon,
  ShieldIcon,
  SparkleIcon,
  UserIcon,
  VideoIcon,
} from '../components/Icons'
import { NativeDebugLog } from '../components/NativeDebugLog'
import { YouTubeLink } from '../components/YouTubeLink'
import { VoltarAoTopo } from '../components/VoltarAoTopo'
import { BACKGROUNDS, useBackground } from '../lib/backgrounds'
import {
  downloadUpdate,
  haVersaoNova,
  instalarAtualizacao,
  reloadApp,
  versaoConhecida,
  versaoInstalada,
  versaoPublicada,
} from '../lib/update'
import { signOut, useAccount } from '../lib/account'
import { ADMIN_EMAIL, isAdmin } from '../lib/admin'
import { setConsentPreferences, useConsentPreferences } from '../lib/analytics'
import { useVideoAtivo } from '../lib/videoOpcao'
import { useNpTransparente } from '../lib/npTransparente'
import { useProfile } from '../lib/profile'
import { cx } from '../lib/format'
import type { Navigate } from '../lib/nav'

/** Texto comparável: sem acentos e em minúsculas, para procurar "imagem" achar "imagem". */
const normalizar = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

type IdSecao = 'conta' | 'aparencia' | 'reproducao' | 'privacidade' | 'app' | 'admin' | 'sobre'

type Linha = {
  id: IdSecao
  titulo: string
  valor: string
  icone: ReactNode
  /** Palavras que a procura das definições encontra nesta secção. */
  termos: string
}

const TITULOS: Record<IdSecao, string> = {
  conta: 'A tua conta',
  aparencia: 'Aparência',
  reproducao: 'Reprodução',
  privacidade: 'Privacidade e dados',
  app: 'App',
  admin: 'Administração',
  sobre: 'Sobre',
}

const DESCRICOES: Record<IdSecao, string> = {
  conta: 'Gostos, playlists e preferências desta conta.',
  aparencia: 'Fundo e cores da app.',
  reproducao: 'Vídeo, links e como as músicas tocam.',
  privacidade: 'O que a app pode partilhar e guardar.',
  app: 'Atualizações, conteúdo e diagnóstico.',
  admin: 'Números da app, só para a tua conta.',
  sobre: 'Versão e informação da app.',
}

/** Definições em secções: cada linha abre a sua própria página, como num telemóvel. */
export function Settings({
  navigate,
  section,
  procura,
  aoMudarProcura,
}: {
  navigate: Navigate
  section?: string
  procura: string
  aoMudarProcura: (valor: string) => void
}) {
  const [updateNote, setUpdateNote] = useState('')
  const [background] = useBackground()
  const currentBackground = BACKGROUNDS.find((item) => item.id === background)
  const account = useAccount()
  const [profile] = useProfile()
  const consent = useConsentPreferences()
  const [videoAtivo, setVideoAtivo] = useVideoAtivo()
  const [fundoTransparente, setFundoTransparente] = useNpTransparente()
  const consentLabel = consent
    ? `Analytics ${consent.analytics ? 'permitido' : 'recusado'} · Retargeting ${consent.retargeting ? 'permitido' : 'recusado'}`
    : 'Ainda não escolhido'

  const linhas: Linha[] = [
    {
      id: 'conta',
      titulo: account?.name ?? 'Conta',
      valor: account?.email ?? 'Sessão fechada',
      icone: <Avatar name={profile.name} photo={profile.photo} />,
      termos: 'conta perfil email sessao entrar sair terminar sessao',
    },
    {
      id: 'aparencia',
      titulo: 'Aparência',
      valor: currentBackground ? `Fundo: ${currentBackground.name}` : 'Fundo e cores',
      icone: <SparkleIcon size={19} />,
      termos: 'aparencia fundo tela cores tema transparente cenario',
    },
    {
      id: 'reproducao',
      titulo: 'Reprodução',
      valor: videoAtivo ? 'Vídeo ligado' : 'Vídeo desligado',
      icone: <VideoIcon size={19} />,
      termos: 'reproducao video youtube tiktok link',
    },
    {
      id: 'privacidade',
      titulo: 'Privacidade e dados',
      valor: consentLabel,
      icone: <ShieldIcon size={19} />,
      termos: 'privacidade dados analytics retargeting pixels',
    },
    {
      id: 'app',
      titulo: 'App',
      valor: `Versão ${versaoInstalada().nome}`,
      icone: <RefreshIcon size={19} />,
      termos: 'app versao atualizar apk recarregar registo diagnostico',
    },
    ...(isAdmin(account)
      ? [
          {
            id: 'admin' as IdSecao,
            titulo: 'Administração',
            valor: ADMIN_EMAIL,
            icone: <UserIcon size={19} />,
            termos: 'administracao admin painel numeros',
          },
        ]
      : []),
    {
      id: 'sobre',
      titulo: 'Sobre',
      valor: 'Informação da app',
      icone: <InfoIcon size={19} />,
      termos: 'sobre informacao versao audio youtube',
    },
  ]

  const porId = new Map(linhas.map((linha) => [linha.id, linha]))
  const grupos: IdSecao[][] = [
    ['conta'],
    ['aparencia', 'reproducao', 'privacidade'],
    ['app', 'admin', 'sobre'],
  ]

  const atalhos: { rotulo: string; secao: IdSecao; termos: string }[] = [
    { rotulo: 'Terminar sessão', secao: 'conta', termos: 'conta sair sessao terminar' },
    { rotulo: 'Fundos da tela', secao: 'aparencia', termos: 'fundo tela cenario imagem' },
    { rotulo: 'Cores do tema', secao: 'aparencia', termos: 'cores tema acento accent' },
    {
      rotulo: 'Fundo transparente no player',
      secao: 'aparencia',
      termos: 'fundo transparente player agora tocando',
    },
    { rotulo: 'Ver vídeo', secao: 'reproducao', termos: 'video youtube ver' },
    { rotulo: 'Tocar por link', secao: 'reproducao', termos: 'tiktok link youtube colar' },
    { rotulo: 'Analytics de utilização', secao: 'privacidade', termos: 'analytics estatisticas dados' },
    { rotulo: 'Retargeting e pixels', secao: 'privacidade', termos: 'retargeting pixels publicidade' },
    { rotulo: 'Verificar atualização', secao: 'app', termos: 'atualizar versao update' },
    { rotulo: 'Baixar o APK', secao: 'app', termos: 'apk download instalar' },
    { rotulo: 'Recarregar conteúdo', secao: 'app', termos: 'recarregar conteudo catalogo' },
    ...(Capacitor.isNativePlatform()
      ? [{ rotulo: 'Registo do player', secao: 'app' as IdSecao, termos: 'registo diagnostico motor' }]
      : []),
  ]

  const alvo = normalizar(procura)
  const secoesAchadas = alvo
    ? linhas.filter((linha) => normalizar(`${linha.titulo} ${linha.valor} ${linha.termos}`).includes(alvo))
    : []
  const atalhosAchados = alvo
    ? atalhos.filter(
        (atalho) => porId.has(atalho.secao) && normalizar(`${atalho.rotulo} ${atalho.termos}`).includes(alvo),
      )
    : []

  const abrir = (id: IdSecao) => {
    aoMudarProcura('')
    navigate({ type: 'settings', id })
  }

  const atualizarApp = async () => {
    setUpdateNote('A procurar atualização…')
    const publicada = await versaoPublicada()
    if (!publicada) {
      setUpdateNote(`Sem ligação ao servidor. Está na versão ${versaoInstalada().nome}.`)
      return
    }
    const versaoServidor = publicada.versao
    if (!haVersaoNova(publicada)) {
      // Sem a ponte nativa (APK antigo) não se sabe a versão instalada:
      // dizer "já tem a mais recente" seria mentira.
      setUpdateNote(
        versaoConhecida()
          ? `Já tem a ${versaoInstalada().nome}, que é a mais recente.`
          : `Não consigo confirmar a versão instalada neste aparelho. A mais recente é a ${versaoServidor} — usa "Baixar o APK" para a instalar.`,
      )
      return
    }
    setUpdateNote(`A instalar a ${publicada.versao}…`)
    try {
      await instalarAtualizacao()
      setUpdateNote('Instalador aberto. Confirma a instalação para terminar.')
    } catch (falha) {
      setUpdateNote(falha instanceof Error ? falha.message : 'Não consegui atualizar agora.')
    }
  }

  const guardarApk = async () => {
    setUpdateNote('A abrir o download do APK…')
    try {
      await downloadUpdate()
      setUpdateNote('Download iniciado. Quando terminar, abre a notificação para instalar.')
    } catch {
      setUpdateNote('Não consegui abrir o download. Tenta de novo daqui a pouco.')
    }
  }

  const linha = (item: Linha, aoClicar: () => void, nota?: string, chave?: string) => (
    <button key={chave ?? item.id + item.titulo} type="button" className="settings-row" onClick={aoClicar}>
      <span className={cx('settings-row-icon', item.id === 'conta' && 'is-avatar')}>{item.icone}</span>
      <span className="settings-row-text">
        <strong>{item.titulo}</strong>
        <small>{nota ?? item.valor}</small>
      </span>
      <ChevronRightIcon size={18} className="settings-row-chevron" />
    </button>
  )

  const detalhe = (id: IdSecao): ReactNode => {
    switch (id) {
      case 'conta':
        return (
          <div className="settings-card">
            <Section title="Conta" note={account?.email ?? 'Sessão fechada'}>
              <p className="settings-note">
                {account
                  ? `Olá, ${account.name}. Os teus gostos, playlists e preferências ficam na tua conta, guardada na base de dados da goldenstream.`
                  : 'Sem sessão aberta.'}
              </p>
              <div className="settings-actions">
                <button
                  type="button"
                  className="ghost-button settings-action"
                  onClick={async () => {
                    // Espera pela gravação: sair apaga o token no servidor, e um
                    // envio a seguir já chegaria sem sessão.
                    await signOut()
                    window.location.reload()
                  }}
                >
                  Terminar sessão
                </button>
              </div>
            </Section>
          </div>
        )

      case 'aparencia':
        return (
          <div className="settings-card">
            <Section title="Fundo e cores" note={currentBackground ? currentBackground.name : 'Predefinido'}>
              <p className="settings-note">Escolhe um cenário e ajusta as cores da goldenstream.</p>
              <div className="settings-actions">
                <button
                  type="button"
                  className="connect-button settings-action"
                  onClick={() => navigate({ type: 'backgrounds' })}
                >
                  <SparkleIcon size={18} />
                  Fundos da tela
                </button>
                <button
                  type="button"
                  className="ghost-button settings-action"
                  onClick={() => navigate({ type: 'colors' })}
                >
                  Cores do tema
                </button>
              </div>
              <div className="privacy-settings-options">
                <div className="settings-toggle-row">
                  <span className="settings-toggle-text">
                    <strong>Fundo transparente no player</strong>
                    <small>
                      O ecrã "Agora tocando" deixa ver o fundo da tela em vez de ficar escuro.
                    </small>
                  </span>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={fundoTransparente}
                      aria-label="Fundo transparente no player"
                      onChange={(event) => setFundoTransparente(event.target.checked)}
                    />
                    <span className="switch-track" aria-hidden="true">
                      <span className="switch-knob" />
                    </span>
                  </label>
                </div>
              </div>
              {currentBackground && (
                <p className="settings-current-value">Fundo atual: {currentBackground.name}</p>
              )}
            </Section>
          </div>
        )

      case 'reproducao':
        return (
          <>
            <div className="settings-card">
              <Section title="Vídeo" note={videoAtivo ? 'Ligado' : 'Desligado'}>
                <p className="settings-note">
                  Ligado, aparece o botão "Ver vídeo" nas músicas do YouTube. Desligado, a app
                  esconde esses botões e fica só com o áudio.
                </p>
                <div className="privacy-settings-options">
                  <div className="settings-toggle-row">
                    <span className="settings-toggle-text">
                      <strong>Mostrar a opção de ver vídeo</strong>
                      <small>Mostra o botão "Ver vídeo" no player e nas listas de músicas.</small>
                    </span>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={videoAtivo}
                        onChange={(event) => setVideoAtivo(event.target.checked)}
                        aria-label="Mostrar a opção de ver vídeo"
                      />
                      <span className="switch-track" aria-hidden="true">
                        <span className="switch-knob" />
                      </span>
                    </label>
                  </div>
                </div>
              </Section>
            </div>
            <div className="settings-card">
              <Section title="Tocar por link" note="Experimental">
                <p className="settings-note">Cola um link do YouTube ou do TikTok para ouvir já.</p>
                <YouTubeLink />
              </Section>
            </div>
          </>
        )

      case 'privacidade':
        return (
          <div className="settings-card">
            <Section title="Privacidade e dados" note={consentLabel}>
              <p className="settings-note">
                Estas opções são opcionais e ficam guardadas neste dispositivo. Analytics partilha
                apenas eventos gerais; retargeting disponibiliza IDs de pixels quando configurados.
                A app não envia pesquisas, nomes de músicas, dados da conta ou localização e ainda
                não tem GTM nem pixels configurados.
              </p>
              <div className="privacy-settings-options">
                <div className="settings-toggle-row">
                  <span className="settings-toggle-text">
                    <strong>Analytics de utilização</strong>
                    <small>Tipo de página e pedidos de reprodução, sem identificar faixas.</small>
                  </span>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={consent?.analytics ?? false}
                      aria-label="Analytics de utilização"
                      onChange={(event) =>
                        setConsentPreferences({
                          analytics: event.target.checked,
                          retargeting: consent?.retargeting ?? false,
                        })
                      }
                    />
                    <span className="switch-track" aria-hidden="true">
                      <span className="switch-knob" />
                    </span>
                  </label>
                </div>
                <div className="settings-toggle-row">
                  <span className="settings-toggle-text">
                    <strong>Retargeting e pixels</strong>
                    <small>Permite usar IDs de publicidade configurados para a app.</small>
                  </span>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={consent?.retargeting ?? false}
                      aria-label="Retargeting e pixels"
                      onChange={(event) =>
                        setConsentPreferences({
                          analytics: consent?.analytics ?? false,
                          retargeting: event.target.checked,
                        })
                      }
                    />
                    <span className="switch-track" aria-hidden="true">
                      <span className="switch-knob" />
                    </span>
                  </label>
                </div>
              </div>
            </Section>
          </div>
        )

      case 'app':
        return (
          <>
            <div className="settings-card">
              <Section title="Atualizar app" note={`Versão ${versaoInstalada().nome}`}>
                <p className="settings-note">
                  Atualiza a instalação ou recarrega o catálogo. Os teus dados locais são
                  preservados.
                </p>
                <div className="settings-actions">
                  <button type="button" className="connect-button settings-action" onClick={atualizarApp}>
                    <DownloadIcon size={18} />
                    Verificar atualização
                  </button>
                  <button type="button" className="ghost-button settings-action" onClick={guardarApk}>
                    <DownloadIcon size={18} />
                    Baixar o APK
                  </button>
                  <button type="button" className="ghost-button settings-action" onClick={reloadApp}>
                    <RefreshIcon size={18} />
                    Recarregar conteúdo
                  </button>
                </div>
                {updateNote && <p className="settings-note-update">{updateNote}</p>}
              </Section>
            </div>
            {Capacitor.isNativePlatform() && (
              <div className="settings-card">
                <Section title="Registo do player" note="Diagnóstico no telemóvel">
                  <p className="settings-note">
                    O que o motor nativo está a fazer: estado, tempo, duração e erros de cada troca
                    de faixa. É apagado ao fechar a app.
                  </p>
                  <NativeDebugLog />
                </Section>
              </div>
            )}
          </>
        )

      case 'admin':
        return (
          <div className="settings-card">
            <Section title="Administração" note="Acesso restrito">
              <p className="settings-note">Números da app, só para a conta {ADMIN_EMAIL}.</p>
              <div className="settings-actions">
                <button
                  type="button"
                  className="connect-button settings-action"
                  onClick={() => navigate({ type: 'admin' })}
                >
                  <UserIcon size={18} />
                  Abrir painel admin
                </button>
              </div>
            </Section>
          </div>
        )

      case 'sobre':
        return (
          <div className="settings-card">
            <Section title="Sobre" note={versaoInstalada().nome}>
              <p className="settings-note">
                A goldenstream é uma demonstração de player. O catálogo usa faixas livres do
                SoundHelix; as pesquisas consultam Audius e YouTube.
              </p>
              <div className="settings-tech-list">
                <span>
                  Versão <strong>{versaoInstalada().nome}</strong>
                </span>
                <span>
                  Áudio{' '}
                  <strong>
                    {Capacitor.isPluginAvailable('NativeAudio') ? 'Nativo' : 'Navegador'}
                  </strong>
                </span>
                <span>
                  YouTube{' '}
                  <strong>
                    {Capacitor.isPluginAvailable('YouTubeAudio') ? 'Nativo' : 'Indisponível'}
                  </strong>
                </span>
                <span>
                  Atualização{' '}
                  <strong>
                    {Capacitor.isPluginAvailable('AppUpdate') ? 'Nativa' : 'Indisponível'}
                  </strong>
                </span>
              </div>
            </Section>
          </div>
        )
    }
  }

  const secaoAtual = section && section in TITULOS ? (section as IdSecao) : null

  if (secaoAtual) {
    return (
      <div className="settings-page">
        <header className="settings-intro">
          <span className="settings-eyebrow">DEFINIÇÕES</span>
          <h1 className="page-title">{TITULOS[secaoAtual]}</h1>
          <p>{DESCRICOES[secaoAtual]}</p>
        </header>

        <div className="settings-detail">{detalhe(secaoAtual)}</div>

        <VoltarAoTopo />
      </div>
    )
  }

  return (
    <div className="settings-page">
      <header className="settings-intro">
        <span className="settings-eyebrow">GOLDENSTREAM</span>
        <h1 className="page-title">Definições</h1>
        <p>Personaliza a app, gere a tua conta e escolhe como os teus dados são usados.</p>
      </header>

      {alvo ? (
        <div className="settings-list">
          {atalhosAchados.length > 0 ? (
            <div className="settings-group">
              {atalhosAchados.map((atalho) => {
                const dono = porId.get(atalho.secao)
                if (!dono) return null
                return (
                  <button
                    key={`${atalho.secao}-${atalho.rotulo}`}
                    type="button"
                    className="settings-row"
                    onClick={() => abrir(atalho.secao)}
                  >
                    <span className="settings-row-icon">{dono.icone}</span>
                    <span className="settings-row-text">
                      <strong>{atalho.rotulo}</strong>
                      <small>{TITULOS[atalho.secao]}</small>
                    </span>
                    <ChevronRightIcon size={18} className="settings-row-chevron" />
                  </button>
                )
              })}
            </div>
          ) : secoesAchadas.length > 0 ? (
            <div className="settings-group">
              {secoesAchadas.map((item) => linha(item, () => abrir(item.id)))}
            </div>
          ) : (
            <p className="settings-note">Nada nas definições corresponde a "{procura}".</p>
          )}
        </div>
      ) : (
        <div className="settings-list">
          {grupos.map((grupo, indice) => {
            const itens = grupo.map((id) => porId.get(id)).filter((item): item is Linha => Boolean(item))
            if (!itens.length) return null
            return (
              <div key={indice} className="settings-group">
                {itens.map((item) => linha(item, () => abrir(item.id)))}
              </div>
            )
          })}
        </div>
      )}

      <VoltarAoTopo />
    </div>
  )
}
