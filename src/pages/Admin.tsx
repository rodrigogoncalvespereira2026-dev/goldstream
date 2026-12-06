import { useEffect, useMemo, useState } from 'react'
import { Avatar } from '../components/Avatar'
import { Section } from '../components/Cards'
import { SearchIcon, SettingsIcon } from '../components/Icons'
import { useAccount } from '../lib/account'
import { lerToken } from '../lib/api'
import {
  ADMIN_EMAIL,
  formatBytes,
  isAdmin,
  lerResumoServidor,
  readAdminSnapshot,
  type ResumoServidor,
} from '../lib/admin'
import { plural } from '../lib/format'
import { useBarraPagina } from '../lib/barra'
import { formatListening } from '../lib/stats'
import type { Navigate } from '../lib/nav'

const dataCurta = (valor: string | null): string => {
  if (!valor) return '—'
  const data = new Date(valor)
  return Number.isNaN(data.getTime()) ? '—' : data.toLocaleDateString('pt-PT')
}

/** Data e hora completas, para o detalhe ao pousar o dedo/rato na data. */
const dataCompleta = (valor: string | null): string => {
  if (!valor) return ''
  const data = new Date(valor)
  return Number.isNaN(data.getTime())
    ? ''
    : data.toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' })
}

/** Quando a conta foi criada, em milissegundos (sem data fica no fim). */
const criadaEm = (conta: { criadaEm: string | null }): number => {
  if (!conta.criadaEm) return 0
  const data = new Date(conta.criadaEm).getTime()
  return Number.isNaN(data) ? 0 : data
}

/** Só a palavra (o número já vem em negrito à frente, fora do plural). */
const palavra = (total: number, um: string, muitos: string): string =>
  total === 1 ? um : muitos

type Ordem = 'recentes' | 'antigas' | 'nome' | 'ouvidas'

const ORDENS: { id: Ordem; rotulo: string }[] = [
  { id: 'recentes', rotulo: 'Mais recentes' },
  { id: 'antigas', rotulo: 'Mais antigas' },
  { id: 'nome', rotulo: 'Nome A–Z' },
  { id: 'ouvidas', rotulo: 'Mais tempo ouvido' },
]

export function Admin({ navigate }: { navigate: Navigate }) {
  const account = useAccount()
  const permitido = isAdmin(account)
  const [servidor, setServidor] = useState<ResumoServidor | null>(null)
  const [erro, setErro] = useState('')
  const [aCarregar, setACarregar] = useState(true)
  const [busca, setBusca] = useState('')
  const [ordem, setOrdem] = useState<Ordem>('recentes')

  /** Contas com a procura e a ordenação aplicadas (as do servidor ficam intactas). */
  const contas = useMemo(() => {
    if (!servidor) return []
    const termo = busca.trim().toLowerCase()
    const lista = servidor.contas.filter((conta) => {
      if (!termo) return true
      return [conta.nome, conta.perfilNome ?? '', conta.email].some((valor) =>
        valor.toLowerCase().includes(termo),
      )
    })
    const ordenada = [...lista]
    if (ordem === 'nome') {
      ordenada.sort((a, b) =>
        (a.perfilNome ?? a.nome).localeCompare(b.perfilNome ?? b.nome, 'pt'),
      )
    } else if (ordem === 'ouvidas') {
      ordenada.sort((a, b) => b.segundos - a.segundos)
    } else if (ordem === 'antigas') {
      ordenada.sort((a, b) => criadaEm(a) - criadaEm(b))
    } else {
      ordenada.sort((a, b) => criadaEm(b) - criadaEm(a))
    }
    return ordenada
  }, [servidor, busca, ordem])

  useEffect(() => {
    if (!permitido) {
      setACarregar(false)
      return
    }
    const token = lerToken()
    if (!token) {
      setErro('Sessão inválida. Volta a entrar na conta.')
      setACarregar(false)
      return
    }
    let vivo = true
    lerResumoServidor(token)
      .then((dados) => {
        if (!vivo) return
        setServidor(dados)
        setErro('')
      })
      .catch((falha) => {
        if (!vivo) return
        setErro(
          falha instanceof Error ? falha.message : 'Não consegui ler a base de dados.',
        )
      })
      .finally(() => {
        if (vivo) setACarregar(false)
      })
    return () => {
      vivo = false
    }
  }, [permitido])

  useBarraPagina('Administração')

  if (!permitido) {
    return (
      <div className="settings-page">
        <p className="page-sub">Este painel está reservado à conta {ADMIN_EMAIL}.</p>
        <div className="settings-grid">
          <div className="settings-card">
            <Section title="Sem acesso" note="Conta sem permissão">
              <p className="settings-note">
                Entra com a conta de administrador para ver os números da app.
              </p>
              <div className="settings-actions">
                <button
                  type="button"
                  className="ghost-button settings-action"
                  onClick={() => navigate({ type: 'settings' })}
                >
                  <SettingsIcon size={18} />
                  Voltar às definições
                </button>
              </div>
            </Section>
          </div>
        </div>
      </div>
    )
  }

  const local = readAdminSnapshot()

  return (
    <div className="settings-page">
      <p className="page-sub">
        Números da goldenstream em todos os telemóveis. Só a conta {ADMIN_EMAIL} vê este painel.
      </p>

      {aCarregar && <p className="admin-notice">A ler a base de dados…</p>}

      {erro && !aCarregar && (
        <p className="admin-notice">
          <strong>Sem dados do servidor.</strong> {erro}
        </p>
      )}

      <div className="settings-grid">
        {servidor && (
          <>
            <div className="settings-card settings-card-wide">
              <Section title="Base de dados" note="Todas as contas">
                <div className="stat-grid">
                  <div className="stat-card">
                    <strong>{servidor.totalContas}</strong>
                    <span>
                      {plural(servidor.totalContas, 'conta inscrita', 'contas inscritas')}
                    </span>
                  </div>
                  <div className="stat-card">
                    <strong>{servidor.totalPlaylists}</strong>
                    <span>{plural(servidor.totalPlaylists, 'playlist', 'playlists')}</span>
                  </div>
                  <div className="stat-card">
                    <strong>{servidor.totalMusicas}</strong>
                    <span>{plural(servidor.totalMusicas, 'música', 'músicas')} em playlists</span>
                  </div>
                  <div className="stat-card">
                    <strong>{servidor.totalGostos}</strong>
                    <span>{plural(servidor.totalGostos, 'música curtida', 'músicas curtidas')}</span>
                  </div>
                  <div className="stat-card">
                    <strong>{servidor.totalReproducoes}</strong>
                    <span>{plural(servidor.totalReproducoes, 'reprodução', 'reproduções')}</span>
                  </div>
                  <div className="stat-card">
                    <strong>{formatListening(servidor.totalSegundos)}</strong>
                    <span>tempo ouvido</span>
                  </div>
                </div>
                <p className="settings-note">
                  Os números de cada conta atualizam-se quando essa pessoa usa a app.
                </p>
              </Section>
            </div>

            <div className="settings-card settings-card-wide">
              <Section
                title="Contas"
                note={plural(servidor.totalContas, 'conta registada', 'contas registadas')}
              >
                <div className="admin-tools">
                  <label className="search-field admin-search">
                    <SearchIcon size={16} />
                    <input
                      type="search"
                      value={busca}
                      onChange={(evento) => setBusca(evento.target.value)}
                      placeholder="Procurar por nome ou email"
                      aria-label="Procurar contas"
                    />
                  </label>
                </div>
                <div className="chips admin-chips" role="group" aria-label="Ordenar contas">
                  {ORDENS.map((opcao) => (
                    <button
                      key={opcao.id}
                      type="button"
                      className={ordem === opcao.id ? 'chip is-active' : 'chip'}
                      aria-pressed={ordem === opcao.id}
                      onClick={() => setOrdem(opcao.id)}
                    >
                      {opcao.rotulo}
                    </button>
                  ))}
                </div>
                {busca.trim() && (
                  <p className="settings-note admin-count">
                    {contas.length} de{' '}
                    {plural(servidor.totalContas, 'conta', 'contas')} —{' '}
                    <button type="button" className="admin-clear" onClick={() => setBusca('')}>
                      limpar procura
                    </button>
                  </p>
                )}
                <ul className="admin-contas">
                  {contas.map((conta) => (
                    <li key={conta.id} className="admin-conta">
                      <div className="admin-conta-topo">
                        <Avatar
                          name={conta.perfilNome ?? conta.nome}
                          photo={conta.foto ?? undefined}
                          className="admin-conta-avatar"
                        />
                        <div className="admin-conta-texto">
                          <span className="admin-conta-nome">
                            {conta.perfilNome ?? conta.nome}
                            {account && conta.id === account.id && (
                              <span className="admin-badge">sessão atual</span>
                            )}
                          </span>
                          {conta.perfilNome && conta.perfilNome !== conta.nome && (
                            <span className="admin-conta-perfil">{conta.nome}</span>
                          )}
                          <a className="admin-conta-email" href={`mailto:${conta.email}`}>
                            {conta.email}
                          </a>
                        </div>
                      </div>
                      <div className="admin-conta-numeros">
                        <span>
                          <strong>{conta.playlists}</strong>{' '}
                          {palavra(conta.playlists, 'playlist', 'playlists')}
                        </span>
                        <span>
                          <strong>{conta.gostos}</strong>{' '}
                          {palavra(conta.gostos, 'gosto', 'gostos')}
                        </span>
                        <span>
                          <strong>{conta.reproducoes}</strong>{' '}
                          {palavra(conta.reproducoes, 'reprodução', 'reproduções')}
                        </span>
                        <span>
                          <strong>{formatListening(conta.segundos)}</strong> ouvidos
                        </span>
                      </div>
                      <span className="admin-conta-data" title={dataCompleta(conta.criadaEm)}>
                        Criada a {dataCurta(conta.criadaEm)}
                      </span>
                    </li>
                  ))}
                </ul>
                {!contas.length && (
                  <p className="settings-note">
                    Nenhuma conta corresponde a “{busca.trim()}”.
                  </p>
                )}
              </Section>
            </div>
          </>
        )}

        <div className="settings-card">
          <Section title="Neste aparelho" note="Atividade">
            <div className="stat-grid">
              <div className="stat-card">
                <strong>{local.hojeMinutos}</strong>
                <span>minutos hoje</span>
              </div>
              <div className="stat-card">
                <strong>{local.semanaMinutos}</strong>
                <span>minutos nos últimos 7 dias</span>
              </div>
              <div className="stat-card">
                <strong>{local.sequencia}</strong>
                <span>{plural(local.sequencia, 'dia seguido', 'dias seguidos')}</span>
              </div>
            </div>
            <p className="settings-note">
              Playlists aqui: {local.playlists.total} · gostos: {local.gostos} ·{' '}
              {formatListening(local.estatisticas.seconds)} ouvidos.
            </p>
          </Section>
        </div>

        <div className="settings-card">
          <Section title="Catálogo" note="O que a app tem">
            <div className="settings-tech-list">
              <span>
                Faixas <strong>{local.catalogo.faixas}</strong>
              </span>
              <span>
                Álbuns <strong>{local.catalogo.albums}</strong>
              </span>
              <span>
                Playlists <strong>{local.catalogo.playlists}</strong>
              </span>
              <span>
                Géneros <strong>{local.catalogo.generos}</strong>
              </span>
            </div>
          </Section>
        </div>

        <div className="settings-card settings-card-wide">
          <Section title="Mais ouvidas" note="Top 5 neste aparelho">
            {local.topFaixas.length ? (
              <ol className="top-list">
                {local.topFaixas.map((faixa, index) => (
                  <li key={faixa.id} className="top-row">
                    <span className="top-rank">{index + 1}</span>
                    <span className="top-text">
                      <strong>{faixa.titulo}</strong>
                      <span>{faixa.artista}</span>
                    </span>
                    <span className="top-meta">
                      {plural(faixa.reproducoes, 'reprodução', 'reproduções')}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="settings-note">Ainda não há reproduções contadas.</p>
            )}
          </Section>
        </div>

        <div className="settings-card">
          <Section title="Armazenamento" note={formatBytes(local.armazenamento.total)}>
            <div className="admin-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Chave</th>
                    <th>Tamanho</th>
                  </tr>
                </thead>
                <tbody>
                  {local.armazenamento.chaves.map((item) => (
                    <tr key={item.chave}>
                      <td>{item.chave}</td>
                      <td>{formatBytes(item.bytes)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="settings-note">
              Cache local do aparelho; os dados da conta ficam também na base de dados.
            </p>
          </Section>
        </div>

        <div className="settings-card">
          <Section title="App" note="Estado da instalação">
            <div className="settings-tech-list">
              <span>
                Versão <strong>{local.app.versao}</strong>
              </span>
              <span>
                Plataforma <strong>{local.app.plataforma}</strong>
              </span>
              <span>
                Áudio <strong>{local.app.motor}</strong>
              </span>
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}
