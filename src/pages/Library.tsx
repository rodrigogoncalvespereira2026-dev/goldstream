import { useRef, useState } from 'react'
import { ALBUMS, PLAYLISTS } from '../lib/catalog'
import { HeartIcon, MusicNoteIcon, MoreIcon, PlayIcon } from '../components/Icons'
import { BotaoCriarPlaylist } from '../components/criar-playlist'
import {
  createPlaylist,
  deletePlaylist,
  renamePlaylist,
  setPlaylistCover,
  useUserPlaylists,
} from '../lib/userPlaylists'
import { useHidden } from '../lib/hidden'
import { cx, plural } from '../lib/format'
import { usePlayer } from '../lib/player'
import { photoFromFile } from '../lib/profile'
import { fecharTeclado } from '../lib/teclado'
import type { Navigate } from '../lib/nav'

type Filter = 'all' | 'playlists' | 'albums'

export function Library({ navigate }: { navigate: Navigate }) {
  const { liked, playQueue } = usePlayer()
  const mine = useUserPlaylists()
  const [filter, setFilter] = useState<Filter>('all')
  /** Playlist a pedir confirmação para apagar (a confirmação é nossa, o
   *  window.confirm não abre no WebView do APK). */
  const [deleting, setDeleting] = useState<string | null>(null)
  /** Item cujo menu de três pontos está aberto. */
  const [menu, setMenu] = useState<string | null>(null)
  /** Playlist a ser renomeada, com o nome que está a ser escrito. */
  const [renomear, setRenomear] = useState<{ id: string; nome: string } | null>(null)
  const fotoRef = useRef<HTMLInputElement | null>(null)
  const fotoAlvoRef = useRef<string | null>(null)
  const [hidden, hide, unhideAll] = useHidden()
  const catalogPlaylists = PLAYLISTS.filter((playlist) => !hidden.includes(playlist.id))
  const catalogAlbums = ALBUMS.filter((album) => !hidden.includes(album.id))

  const showPlaylists = filter !== 'albums'
  const showAlbums = filter !== 'playlists'

  /** Abre o seletor de imagens do telemóvel para a playlist indicada. */
  const escolherImagem = (id: string) => {
    fotoAlvoRef.current = id
    fotoRef.current?.click()
  }

  /** Abre/fecha o menu de um item. */
  const alternarMenu = (id: string) => setMenu((atual) => (atual === id ? null : id))

  const lixoParaApagar = (id: string) => {
    setMenu(null)
    setDeleting(id)
  }

  return (
    <div>
      <h1 className="page-title">Sua biblioteca</h1>

      {/* Uma só escolha de ficheiro para todas as playlists; o id vem da referência. */}
      <input
        ref={fotoRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          const id = fotoAlvoRef.current
          event.target.value = ''
          fotoAlvoRef.current = null
          if (!file || !id) return
          void photoFromFile(file)
            .then((capa) => setPlaylistCover(id, capa))
            .catch(() => {
              // Imagem que não abriu: fica a capa que já tinha.
            })
        }}
      />

      <div className="chips" role="group" aria-label="Filtrar biblioteca">
        {(
          [
            ['all', 'Tudo'],
            ['playlists', 'Playlists'],
            ['albums', 'Álbuns'],
          ] as [Filter, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={cx('chip', filter === value && 'is-active')}
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
          >
            {label}
          </button>
        ))}
      </div>

      {hidden.length > 0 && (
        <p className="library-hidden-note">
          {plural(hidden.length, 'item escondido', 'itens escondidos')} da biblioteca ·{' '}
          <button type="button" className="inline-link" onClick={unhideAll}>
            Mostrar tudo
          </button>
        </p>
      )}

      {showPlaylists && (
        <section className="section">
          <div className="section-head library-playlists-head">
            <h2>Playlists</h2>
            <BotaoCriarPlaylist
              existentes={mine.map((playlist) => playlist.name)}
              criar={(nome) => {
                fecharTeclado()
                const created = createPlaylist(nome)
                navigate({ type: 'mine', id: created.id })
              }}
            />
          </div>

          <div className="library-rows">
            <div
              className="library-row"
              role="button"
              tabIndex={0}
              onClick={() => navigate({ type: 'liked' })}
              onKeyDown={(event) => {
                if (event.key === 'Enter') navigate({ type: 'liked' })
              }}
            >
              <span className="liked-thumb-lg">
                <HeartIcon size={22} filled />
              </span>
              <span className="library-row-text">
                <span className="library-row-title">Músicas Curtidas</span>
                <span className="library-row-meta">
                  Playlist · {plural(liked.length, 'música', 'músicas')}
                </span>
              </span>
              <button
                type="button"
                className="library-row-play"
                aria-label="Tocar músicas curtidas"
                onClick={(event) => {
                  event.stopPropagation()
                  if (liked.length) playQueue(liked, liked[0])
                }}
              >
                <PlayIcon size={20} />
              </button>
            </div>

            {mine.map((playlist) => (
              <div
                key={playlist.id}
                className={cx('library-row', menu === playlist.id && 'is-menu-open')}
                role="button"
                tabIndex={0}
                onClick={() => navigate({ type: 'mine', id: playlist.id })}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') navigate({ type: 'mine', id: playlist.id })
                }}
              >
                {playlist.cover ? (
                  <img src={playlist.cover} alt="" loading="lazy" />
                ) : (
                  <span className="library-row-thumb mine-thumb-lg">
                    <MusicNoteIcon size={20} />
                  </span>
                )}
                <span className="library-row-text">
                  <span className="library-row-title">{playlist.name}</span>
                  <span className="library-row-meta">
                    A tua playlist · {plural(playlist.trackIds.length, 'música', 'músicas')}
                  </span>
                </span>
                {deleting === playlist.id ? (
                  <span className="library-row-confirm">
                    <button
                      type="button"
                      className="danger-button"
                      onClick={(event) => {
                        event.stopPropagation()
                        deletePlaylist(playlist.id)
                        setDeleting(null)
                      }}
                    >
                      Apagar
                    </button>
                    <button
                      type="button"
                      className="ghost-button"
                      onClick={(event) => {
                        event.stopPropagation()
                        setDeleting(null)
                      }}
                    >
                      Não
                    </button>
                  </span>
                ) : (
                  <span className="library-row-actions">
                    <button
                      type="button"
                      className="library-row-play"
                      aria-label={`Tocar ${playlist.name}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        if (playlist.trackIds.length) {
                          playQueue(playlist.trackIds, playlist.trackIds[0])
                        }
                      }}
                    >
                      <PlayIcon size={20} />
                    </button>
                    <button
                      type="button"
                      className={cx('library-row-more', menu === playlist.id && 'is-active')}
                      aria-label={`Opções de ${playlist.name}`}
                      aria-haspopup="menu"
                      aria-expanded={menu === playlist.id}
                      onClick={(event) => {
                        event.stopPropagation()
                        alternarMenu(playlist.id)
                      }}
                    >
                      <MoreIcon size={20} />
                    </button>
                  </span>
                )}

                {menu === playlist.id && (
                  <div
                    className="row-menu"
                    role="menu"
                    aria-label={`Opções de ${playlist.name}`}
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                  >
                    {playlist.trackIds.length > 0 && (
                      <button
                        type="button"
                        role="menuitem"
                        className="row-menu-item"
                        onClick={() => {
                          setMenu(null)
                          playQueue(playlist.trackIds, playlist.trackIds[0])
                        }}
                      >
                        <PlayIcon size={16} />
                        Tocar
                      </button>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      className="row-menu-item"
                      onClick={() => {
                        setMenu(null)
                        setRenomear({ id: playlist.id, nome: playlist.name })
                      }}
                    >
                      Mudar o nome
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="row-menu-item"
                      onClick={() => {
                        setMenu(null)
                        escolherImagem(playlist.id)
                      }}
                    >
                      Mudar a imagem
                    </button>
                    {playlist.cover && (
                      <button
                        type="button"
                        role="menuitem"
                        className="row-menu-item"
                        onClick={() => {
                          setMenu(null)
                          setPlaylistCover(playlist.id, null)
                        }}
                      >
                        Remover imagem
                      </button>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      className="row-menu-item is-danger"
                      onClick={() => lixoParaApagar(playlist.id)}
                    >
                      Eliminar playlist
                    </button>
                  </div>
                )}

                {renomear?.id === playlist.id && (
                  <form
                    className="library-row-edit"
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                    onSubmit={(event) => {
                      event.preventDefault()
                      fecharTeclado()
                      renamePlaylist(playlist.id, renomear.nome)
                      setRenomear(null)
                    }}
                  >
                    <input
                      autoFocus
                      value={renomear.nome}
                      maxLength={40}
                      aria-label={`Novo nome de ${playlist.name}`}
                      onChange={(event) =>
                        setRenomear({ id: playlist.id, nome: event.target.value })
                      }
                    />
                    <button type="submit" className="connect-button">
                      Guardar
                    </button>
                    <button
                      type="button"
                      className="ghost-button"
                      onClick={() => setRenomear(null)}
                    >
                      Cancelar
                    </button>
                  </form>
                )}
              </div>
            ))}

            {catalogPlaylists.map((playlist) => (
              <div
                key={playlist.id}
                className={cx('library-row', menu === playlist.id && 'is-menu-open')}
                role="button"
                tabIndex={0}
                onClick={() => navigate({ type: 'playlist', id: playlist.id })}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') navigate({ type: 'playlist', id: playlist.id })
                }}
              >
                <img src={playlist.cover} alt="" loading="lazy" />
                <span className="library-row-text">
                  <span className="library-row-title">{playlist.name}</span>
                  <span className="library-row-meta">
                    Playlist · {playlist.owner} ·{' '}
                    {plural(playlist.trackIds.length, 'música', 'músicas')}
                  </span>
                </span>
                <span className="library-row-actions">
                  <button
                    type="button"
                    className="library-row-play"
                    aria-label={`Tocar ${playlist.name}`}
                    onClick={(event) => {
                      event.stopPropagation()
                      playQueue(playlist.trackIds, playlist.trackIds[0])
                    }}
                  >
                    <PlayIcon size={20} />
                  </button>
                  <button
                    type="button"
                    className={cx('library-row-more', menu === playlist.id && 'is-active')}
                    aria-label={`Opções de ${playlist.name}`}
                    aria-haspopup="menu"
                    aria-expanded={menu === playlist.id}
                    onClick={(event) => {
                      event.stopPropagation()
                      alternarMenu(playlist.id)
                    }}
                  >
                    <MoreIcon size={20} />
                  </button>
                </span>

                {menu === playlist.id && (
                  <div
                    className="row-menu"
                    role="menu"
                    aria-label={`Opções de ${playlist.name}`}
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                  >
                    <button
                      type="button"
                      role="menuitem"
                      className="row-menu-item"
                      onClick={() => {
                        setMenu(null)
                        playQueue(playlist.trackIds, playlist.trackIds[0])
                      }}
                    >
                      <PlayIcon size={16} />
                      Tocar
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="row-menu-item is-danger"
                      onClick={() => {
                        setMenu(null)
                        hide(playlist.id)
                      }}
                    >
                      Tirar da biblioteca
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {showAlbums && (catalogAlbums.length > 0 || filter === 'albums') && (
        <section className="section">
          <div className="section-head">
            <h2>Álbuns</h2>
          </div>
          <div className="library-rows">
            {catalogAlbums.map((album) => (
              <div
                key={album.id}
                className={cx('library-row', menu === album.id && 'is-menu-open')}
                role="button"
                tabIndex={0}
                onClick={() => navigate({ type: 'album', id: album.id })}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') navigate({ type: 'album', id: album.id })
                }}
              >
                <img src={album.cover} alt="" loading="lazy" />
                <span className="library-row-text">
                  <span className="library-row-title">{album.title}</span>
                  <span className="library-row-meta">
                    Álbum · {album.artist} · {album.year}
                  </span>
                </span>
                <span className="library-row-actions">
                  <button
                    type="button"
                    className="library-row-play"
                    aria-label={`Tocar ${album.title}`}
                    onClick={(event) => {
                      event.stopPropagation()
                      playQueue(album.trackIds, album.trackIds[0])
                    }}
                  >
                    <PlayIcon size={20} />
                  </button>
                  <button
                    type="button"
                    className={cx('library-row-more', menu === album.id && 'is-active')}
                    aria-label={`Opções de ${album.title}`}
                    aria-haspopup="menu"
                    aria-expanded={menu === album.id}
                    onClick={(event) => {
                      event.stopPropagation()
                      alternarMenu(album.id)
                    }}
                  >
                    <MoreIcon size={20} />
                  </button>
                </span>

                {menu === album.id && (
                  <div
                    className="row-menu"
                    role="menu"
                    aria-label={`Opções de ${album.title}`}
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                  >
                    <button
                      type="button"
                      role="menuitem"
                      className="row-menu-item"
                      onClick={() => {
                        setMenu(null)
                        playQueue(album.trackIds, album.trackIds[0])
                      }}
                    >
                      <PlayIcon size={16} />
                      Tocar
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="row-menu-item is-danger"
                      onClick={() => {
                        setMenu(null)
                        hide(album.id)
                      }}
                    >
                      Tirar da biblioteca
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
