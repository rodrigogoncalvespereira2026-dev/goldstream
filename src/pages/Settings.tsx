import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Capacitor } from '@capacitor/core'
import { Section } from '../components/Cards'
import { Avatar } from '../components/Avatar'
import {
  DownloadIcon,
  EyeIcon,
  InfoIcon,
  PaletteIcon,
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
  carregarVersaoNativa,
  instalarAtualizacao,
  observarVersaoNativa,
  reloadApp,
  versaoConhecida,
  versaoInstalada,
  versaoNativaConhecida,
  versaoPublicada,
} from '../lib/update'
import { signOut, useAccount } from '../lib/account'
import { ADMIN_EMAIL, isAdmin } from '../lib/admin'
import { setConsentPreferences, useConsentPreferences } from '../lib/analytics'
import { accentById, useAccent } from '../lib/theme'
import { useVideoAtivo } from '../lib/videoOpcao'
import { useNpTransparente } from '../lib/npTransparente'
import { useProfile } from '../lib/profile'
import { AJUDANTES } from '../lib/ajudantes'
import { useAjudantesAtivos } from '../lib/ajudantesFlutuantes'
import { cx } from '../lib/format'
import type { Navigate } from '../lib/nav'

/** Texto comparável: sem acentos e em minúsculas, para procurar "imagem" achar "imagem". */
const normalizar = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

type IdSecao =
  | 'conta'
  | 'aparencia'
  | 'reproducao'
  | 'privacidade'
  | 'ajudantes'
  | 'app'
  | 'admin'
  | 'sobre'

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
  ajudantes: 'Ajudantes',
  app: 'App',
  admin: 'Administração',
  sobre: 'Sobre',
}

const DESCRICOES: Record<IdSecao, string> = {
  conta: 'Gostos, playlists e preferências desta conta.',
  aparencia: 'Fundo e cores da app.',
  reproducao: 'Vídeo, links e como as músicas tocam.',
  privacidade: 'O que a app pode partilhar e guardar.',
  ajudantes: 'Ajudantes que respondem às dúvidas sobre a app.',
  app: 'Atualizações, conteúdo e diagnóstico.',
  admin: 'Números da app, só para a tua conta.',
  sobre: 'Versão e informação da app.',
}

/** Uma linha das páginas das Definições: título, resumo e, se precisar, explicação. */
function Opcao({
  icone,
  titulo,
  nota,
  explicacao,
  valor,
  aoClicar,
  controlo,
  perigo,
  avatar,
}: {
  icone?: ReactNode
  titulo: string
  nota?: string
  explicacao?: string
  valor?: string
  aoClicar?: () => void
  controlo?: ReactNode
  perigo?: boolean
  avatar?: boolean
}) {
  /** Onde está o botão quando a caixa abre; a posição final é medida depois. */
  const [ancora, setAncora] = useState<{ top: number; bottom: number; right: number } | null>(null)
  const [posicao, setPosicao] = useState<{ top: number; left: number; width: number } | null>(null)
  const infoRef = useRef<HTMLButtonElement>(null)
  const caixaRef = useRef<HTMLDivElement>(null)
  const idCaixa = useId()
  const caixa = ancora
  const fecharCaixa = () => setAncora(null)

  // Mede a caixa já desenhada: se não couber em baixo, passa para cima do botão.
  useLayoutEffect(() => {
    if (!ancora) {
      setPosicao(null)
      return
    }
    const altura = caixaRef.current?.offsetHeight ?? 0
    const largura = Math.min(272, window.innerWidth - 24)
    const folga = 10
    const abaixo = ancora.bottom + 8
    const acima = ancora.top - altura - 8
    const top = abaixo + altura > window.innerHeight - folga ? acima : abaixo
    setPosicao({
      top: Math.max(folga, Math.min(top, window.innerHeight - altura - folga)),
      left: Math.max(folga, Math.min(ancora.right - largura, window.innerWidth - largura - folga)),
      width: largura,
    })
  }, [ancora])

  // A caixa sai num portal: a lista recorta o que passa dos cartões.
  useEffect(() => {
    if (!caixa) return
    const fechar = (evento: Event) => {
      const alvo = evento.target
      if (alvo instanceof Node && infoRef.current?.contains(alvo)) return
      setAncora(null)
    }
    const tecla = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setAncora(null)
    }
    document.addEventListener('pointerdown', fechar)
    document.addEventListener('keydown', tecla)
    window.addEventListener('scroll', fechar, true)
    window.addEventListener('resize', fechar)
    return () => {
      document.removeEventListener('pointerdown', fechar)
      document.removeEventListener('keydown', tecla)
      window.removeEventListener('scroll', fechar, true)
      window.removeEventListener('resize', fechar)
    }
  }, [caixa])

  const alternarCaixa = () => {
    if (caixa) {
      fecharCaixa()
      return
    }
    const rect = infoRef.current?.getBoundingClientRect()
    if (!rect) return
    setAncora({ top: rect.top, bottom: rect.bottom, right: rect.right })
  }

  const texto = (
    <>
      {icone && <span className={cx('settings-row-icon', avatar && 'is-avatar')}>{icone}</span>}
      <span className="settings-row-text">
        <strong>{titulo}</strong>
        {nota && <small>{nota}</small>}
      </span>
    </>
  )

  return (
    <div className="settings-opcao">
      <div className="settings-opcao-row">
        {aoClicar ? (
          <button
            type="button"
            className={cx('settings-opcao-main', 'is-botao', perigo && 'is-perigo')}
            onClick={aoClicar}
          >
            {texto}
          </button>
        ) : (
          <div className="settings-opcao-main">
            {texto}
            {valor && <span className="settings-opcao-valor">{valor}</span>}
          </div>
        )}
        {controlo}
        {explicacao && (
          <button
            ref={infoRef}
            type="button"
            className={cx('settings-info', caixa && 'is-aberta')}
            onClick={alternarCaixa}
            aria-expanded={Boolean(caixa)}
            aria-describedby={caixa ? idCaixa : undefined}
            aria-label={`O que é ${titulo}`}
            title="Sobre esta opção"
          >
            <InfoIcon size={16} />
          </button>
        )}
      </div>
      {caixa && explicacao
        ? createPortal(
            <div
              ref={caixaRef}
              id={idCaixa}
              className="settings-info-box"
              role="tooltip"
              style={
                posicao
                  ? { top: posicao.top, left: posicao.left, width: posicao.width }
                  : { top: 0, left: 0, width: Math.min(272, window.innerWidth - 24), visibility: 'hidden' }
              }
            >
              {explicacao}
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}

/** Título de uma página das Definições, para a barra de cima. */
export function tituloDaSecao(id?: string): string | undefined {
  return id && id in TITULOS ? TITULOS[id as IdSecao] : undefined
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
  // A versão do APK chega do plugin nativo já depois do primeiro desenho.
  useSyncExternalStore(observarVersaoNativa, versaoNativaConhecida, () => null)
  const [background] = useBackground()
  const currentBackground = BACKGROUNDS.find((item) => item.id === background)
  const [accent] = useAccent()
  const account = useAccount()
  const [profile] = useProfile()
  const consent = useConsentPreferences()
  const [videoAtivo, setVideoAtivo] = useVideoAtivo()
  const [fundoTransparente, setFundoTransparente] = useNpTransparente()
  const [ajudantesAtivos, setAjudantesAtivos] = useAjudantesAtivos()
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
      id: 'ajudantes',
      titulo: 'Ajudantes',
      valor: 'Nota, Fones e Pilha',
      icone: <SparkleIcon size={19} />,
      termos: 'ajudantes ajuda ia nota fones pilha re mi fa gemeas',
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
    ['aparencia', 'reproducao', 'privacidade', 'ajudantes'],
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
    { rotulo: 'Ajudantes de ajuda', secao: 'ajudantes', termos: 'ajudantes ajuda ia nota fones pilha' },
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
    // Sem a versão do APK instalado a comparação seria feita com a do site.
    await carregarVersaoNativa()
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

  const terminarSessao = async () => {
    // Espera pela gravação: sair apaga o token no servidor, e um
    // envio a seguir já chegaria sem sessão.
    await signOut()
    window.location.reload()
  }

  const linha = (item: Linha, aoClicar: () => void) => (
    <button key={item.id} type="button" className="settings-row" onClick={aoClicar}>
      <span className={cx('settings-row-icon', item.id === 'conta' && 'is-avatar')}>{item.icone}</span>
      <span className="settings-row-text">
        <strong>{item.titulo}</strong>
        <small>{item.valor}</small>
      </span>
    </button>
  )

  const interruptor = (ligado: boolean, aoMudar: (valor: boolean) => void, rotulo: string) => (
    <label className="switch">
      <input
        type="checkbox"
        checked={ligado}
        aria-label={rotulo}
        onChange={(event) => aoMudar(event.target.checked)}
      />
      <span className="switch-track" aria-hidden="true">
        <span className="switch-knob" />
      </span>
    </label>
  )

  const detalhe = (id: IdSecao): ReactNode => {
    switch (id) {
      case 'conta':
        return (
          <>
            <p className="settings-hint">
              {account
                ? `Olá, ${account.name}. Os teus gostos, playlists e preferências ficam nesta conta, guardada na base de dados da goldenstream.`
                : 'Sem sessão aberta.'}
            </p>
            <div className="settings-group">
              <Opcao
                icone={<Avatar name={profile.name} photo={profile.photo} />}
                avatar
                titulo={account?.name ?? 'Conta'}
                nota={account?.email ?? 'Sessão fechada'}
              />
              <Opcao
                icone={<UserIcon size={19} />}
                titulo="Terminar sessão"
                nota="Sai desta conta neste aparelho"
                perigo
                explicacao="Termina a sessão neste aparelho. Os gostos, playlists e preferências ficam guardados na conta e voltam quando entrares outra vez."
                aoClicar={terminarSessao}
              />
            </div>
          </>
        )

      case 'aparencia':
        return (
          <div className="settings-group">
            <Opcao
              icone={<SparkleIcon size={19} />}
              titulo="Fundos da tela"
              nota={currentBackground ? `Fundo atual: ${currentBackground.name}` : 'Escolhe um cenário'}
              explicacao="Cenários animados que ficam atrás das listas e, se quiseres, também no ecrã A tocar."
              aoClicar={() => navigate({ type: 'backgrounds' })}
            />
            <Opcao
              icone={<PaletteIcon size={19} />}
              titulo="Cores do tema"
              nota={`Cor atual: ${accentById(accent).name}`}
              explicacao="Muda a cor dos botões, dos títulos e dos destaques em toda a app."
              aoClicar={() => navigate({ type: 'colors' })}
            />
            <Opcao
              icone={<EyeIcon size={19} />}
              titulo="Fundo transparente no player"
              nota="O ecrã A tocar deixa ver o fundo da tela"
              explicacao="Com isto desligado, o ecrã A tocar fica com um fundo escuro liso por cima do cenário. Ligado, vê-se o cenário que escolheste."
              controlo={interruptor(fundoTransparente, setFundoTransparente, 'Fundo transparente no player')}
            />
          </div>
        )

      case 'reproducao':
        return (
          <>
            <div className="settings-group">
              <Opcao
                icone={<VideoIcon size={19} />}
                titulo="Mostrar a opção de ver vídeo"
                nota={videoAtivo ? 'Ligado' : 'Desligado'}
                explicacao="Ligado, aparece o botão “Ver vídeo” nas músicas do YouTube. Desligado, a app esconde esses botões e fica só com o áudio."
                controlo={interruptor(videoAtivo, setVideoAtivo, 'Mostrar a opção de ver vídeo')}
              />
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
          <>
            <p className="settings-hint">
              Estas opções são opcionais e ficam guardadas neste dispositivo. A app não envia
              pesquisas, nomes de músicas, dados da conta ou localização, e ainda não tem GTM nem
              pixels configurados.
            </p>
            <div className="settings-group">
              <Opcao
                icone={<ShieldIcon size={19} />}
                titulo="Analytics de utilização"
                nota={consent?.analytics ? 'Permitido' : 'Recusado'}
                explicacao="Partilha apenas eventos gerais: que tipo de página abriste e que pediste para tocar. Não envia nomes de músicas nem pesquisas."
                controlo={interruptor(
                  consent?.analytics ?? false,
                  (valor) =>
                    setConsentPreferences({ analytics: valor, retargeting: consent?.retargeting ?? false }),
                  'Analytics de utilização',
                )}
              />
              <Opcao
                icone={<ShieldIcon size={19} />}
                titulo="Retargeting e pixels"
                nota={consent?.retargeting ? 'Permitido' : 'Recusado'}
                explicacao="Permite usar os IDs de publicidade configurados para a app. Hoje não está configurado nenhum pixel, por isso não é enviado nada."
                controlo={interruptor(
                  consent?.retargeting ?? false,
                  (valor) =>
                    setConsentPreferences({ analytics: consent?.analytics ?? false, retargeting: valor }),
                  'Retargeting e pixels',
                )}
              />
            </div>
          </>
        )

      case 'ajudantes':
        return (
          <>
            <p className="settings-hint">
              Os ajudantes respondem às tuas dúvidas sobre a app. Escolhe um para abrir a página
              dele e falar como num chat.
            </p>
            <div className="settings-group">
              <Opcao
                icone={<SparkleIcon size={19} />}
                titulo="Mostrar ajudantes no ecrã"
                nota={
                  ajudantesAtivos
                    ? 'Ligado — estão a andar pela app'
                    : 'Desligado — ficam guardados nas Definições'
                }
                explicacao="Ligado, os bonequinhos aparecem por cima da app e podes falar com eles. Desligado, ficam só aqui nas Definições, sem incomodar."
                controlo={interruptor(
                  ajudantesAtivos,
                  setAjudantesAtivos,
                  'Mostrar ajudantes no ecrã',
                )}
              />
            </div>
            <div className="settings-group">
              {AJUDANTES.map((ajudante) => (
                <button
                  key={ajudante.id}
                  type="button"
                  className="settings-row"
                  onClick={() => navigate({ type: 'ajudante', id: ajudante.id })}
                >
                  <span
                    className="settings-row-icon is-ajudante"
                    style={{ background: ajudante.cor }}
                    aria-hidden="true"
                  >
                    {ajudante.emoji}
                  </span>
                  <span className="settings-row-text">
                    <strong>{ajudante.nome}</strong>
                    <small>{ajudante.papel}</small>
                  </span>
                </button>
              ))}
            </div>
          </>
        )

      case 'app':
        return (
          <>
            <div className="settings-group">
              <Opcao
                icone={<DownloadIcon size={19} />}
                titulo="Verificar atualização"
                nota="Procura uma versão nova da app"
                explicacao="Pergunta ao servidor qual é a versão mais recente e, se houver uma nova, abre o instalador do Android."
                aoClicar={atualizarApp}
              />
              <Opcao
                icone={<DownloadIcon size={19} />}
                titulo="Baixar o APK"
                nota="Instalar manualmente"
                explicacao="Abre o download do ficheiro da app. Útil quando a atualização automática não está disponível neste aparelho."
                aoClicar={guardarApk}
              />
              <Opcao
                icone={<RefreshIcon size={19} />}
                titulo="Recarregar conteúdo"
                nota="Volta a carregar o catálogo"
                explicacao="Recarrega a app com o catálogo mais recente. Os teus dados locais são preservados."
                aoClicar={reloadApp}
              />
            </div>
            {updateNote && <p className="settings-hint">{updateNote}</p>}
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
          <div className="settings-group">
            <Opcao
              icone={<UserIcon size={19} />}
              titulo="Abrir painel admin"
              nota={`Números da app, só para ${ADMIN_EMAIL}`}
              explicacao="Mostra contas, músicas mais ouvidas e utilização da app. Só esta conta tem acesso."
              aoClicar={() => navigate({ type: 'admin' })}
            />
          </div>
        )

      case 'sobre':
        return (
          <>
            <p className="settings-hint">
              A goldenstream é uma demonstração de player. O catálogo usa faixas livres do
              SoundHelix; as pesquisas consultam Audius e YouTube.
            </p>
            <div className="settings-group">
              <Opcao titulo="Versão" valor={versaoInstalada().nome} />
              <Opcao
                titulo="Áudio"
                valor={Capacitor.isPluginAvailable('NativeAudio') ? 'Nativo' : 'Navegador'}
                explicacao="Nativo usa o motor de áudio do telemóvel, que continua a tocar com a app em segundo plano. Navegador toca dentro da própria app."
              />
              <Opcao
                titulo="YouTube"
                valor={Capacitor.isPluginAvailable('YouTubeAudio') ? 'Nativo' : 'Indisponível'}
                explicacao="Indica se este aparelho consegue tocar o áudio das músicas do YouTube dentro da app."
              />
              <Opcao
                titulo="Atualização"
                valor={Capacitor.isPluginAvailable('AppUpdate') ? 'Nativa' : 'Indisponível'}
                explicacao="Nativa permite instalar versões novas sem sair da app. Indisponível obriga a usar “Baixar o APK”."
              />
            </div>
          </>
        )
    }
  }

  const secaoAtual = section && section in TITULOS ? (section as IdSecao) : null

  if (secaoAtual) {
    return (
      <div className="settings-page">
        <p className="settings-hint">{DESCRICOES[secaoAtual]}</p>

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
