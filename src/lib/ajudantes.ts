/**
 * Ajudantes da goldenstream: personagens que ajudam quem tem um problema.
 * Respondem localmente, por palavras-chave, sem enviar dados para fora.
 */

export type AjudanteId = 'nota' | 'fones' | 'pilha' | 're' | 'mi' | 'fa' | 'gemeas'

export type Topico = {
  /** Pergunta curta que aparece como sugestão. */
  pergunta: string
  /** Frases ou palavras que fazem aparecer esta resposta. */
  termos: string[]
  resposta: string
}

export type Ajudante = {
  id: AjudanteId
  nome: string
  papel: string
  descricao: string
  emoji: string
  cor: string
  ola: string
  topicos: Topico[]
}

export const AJUDANTES: Ajudante[] = [
  {
    id: 'nota',
    nome: 'Nota',
    papel: 'Explica a app',
    descricao: 'A Nota mostra-te como a goldenstream funciona: música, géneros, playlists e definições.',
    emoji: '🎵',
    cor: '#d98e00',
    ola: 'Olá! Sou a Nota. Mostro-te como isto funciona 🎵 Escreve o teu problema ou toca numa pergunta.',
    topicos: [
      {
        pergunta: 'Como começo?',
        termos: ['como comeco', 'como uso', 'como funciona', 'o que faco', 'comecar', 'primeira vez', 'iniciar'],
        resposta:
          'Escolhe uma música na página inicial e toca nela. A barra de baixo leva-te a Início, Buscar, Biblioteca, Curtidas e Definições. Se é a primeira vez, escolheste os teus géneros e eles aparecem em "Os teus géneros".',
      },
      {
        pergunta: 'Quem são os ajudantes?',
        termos: ['quem sao', 'ajudantes', 'ajudante', 'quem e a', 'quem e o', 'irmas', 'nota', 'fones', 'pilha', 'gemeas'],
        resposta:
          'Somos os ajudantes da goldenstream: eu, a Nota, explico a app; o Fones ajuda a procurar música; o Pilha ajuda quando algo falha; e as minhas irmãs Ré, Mi, Fá e as Gémeas juntam-se à festa.',
      },
      {
        pergunta: 'Onde estão os meus géneros?',
        termos: ['generos', 'genero', 'estilos', 'synthwave', 'rock', 'fado', 'gosto musical'],
        resposta:
          'Os géneros que escolheres no primeiro acesso ficam guardados na tua conta e aparecem na página inicial, na secção "Os teus géneros".',
      },
      {
        pergunta: 'Como crio uma playlist?',
        termos: ['playlist', 'playlists', 'criar playlist', 'nova playlist', 'lista de musicas'],
        resposta:
          'Abre a Biblioteca e usa o botão para criar uma playlist. Depois podes acrescentar músicas a essa playlist.',
      },
      {
        pergunta: 'Como curto uma música?',
        termos: ['curtir', 'curtidas', 'coracao', 'favorito', 'favoritos', 'gosto'],
        resposta:
          'Toca no coração de uma música para a guardares em Curtidas. Fica na barra de baixo e na tua Biblioteca.',
      },
      {
        pergunta: 'Como mudo o fundo?',
        termos: ['fundo', 'tema', 'cores', 'aparencia', 'transparente', 'cenario'],
        resposta:
          'Em Definições → Aparência podes mudar o fundo, as cores do tema e ligar o fundo transparente no player.',
      },
      {
        pergunta: 'Como atualizo a app?',
        termos: ['atualizar', 'atualizacao', 'versao', 'nova versao', 'update', 'instalar'],
        resposta:
          'Vai a Definições → App → "Verificar atualização". Se houver uma versão nova, a app abre o instalador. Também podes usar "Baixar o APK".',
      },
      {
        pergunta: 'Onde ficam as definições?',
        termos: ['definicoes', 'opcoes', 'configuracao', 'ajustes', 'menu'],
        resposta:
          'Abre as Definições na barra de baixo. Lá encontras conta, aparência, reprodução, privacidade, atualizações e os ajudantes.',
      },
      {
        pergunta: 'Como guardo uma conta?',
        termos: ['conta', 'entrar', 'sessao', 'email', 'palavra passe', 'password', 'terminar sessao', 'sair', 'registar'],
        resposta:
          'A tua conta guarda os gostos, playlists e preferências. Podes terminar a sessão em Definições → A tua conta.',
      },
    ],
  },
  {
    id: 'fones',
    nome: 'Fones',
    papel: 'Ajuda a procurar',
    descricao: 'O Fones ajuda-te a encontrar músicas, artistas, álbuns e a tocar por link.',
    emoji: '🎧',
    cor: '#5a32c4',
    ola: 'Yo! Sou o Fones. Procuras alguma música? 🎧 Escreve o que precisas ou toca numa pergunta.',
    topicos: [
      {
        pergunta: 'Como procuro uma música?',
        termos: ['procurar', 'pesquisar', 'buscar', 'pesquisa', 'encontrar', 'nome da musica', 'nome do artista'],
        resposta:
          'Escreve o nome da música ou do artista no campo de procura, no topo. Os resultados aparecem à medida que escreves.',
      },
      {
        pergunta: 'Não encontro a música',
        termos: ['nao encontro', 'nao acho', 'nao aparece', 'sem resultado', 'nao tem', 'nao existe', 'sem sucesso'],
        resposta:
          'Experimenta escrever só uma parte do nome ou procurar pelo artista. Também podes colar um link do YouTube ou do TikTok em Definições → Reprodução → Tocar por link.',
      },
      {
        pergunta: 'Posso procurar com a voz?',
        termos: ['voz', 'falar', 'microfone', 'ditar', 'dizer o nome'],
        resposta:
          'Toca no microfone dentro do campo de procura e diz o nome da música. A app escreve o que ouvires e procura.',
      },
      {
        pergunta: 'Como toco por link?',
        termos: ['link', 'youtube', 'tiktok', 'colar', 'url'],
        resposta:
          'Vai a Definições → Reprodução → Tocar por link. Cola um link do YouTube ou do TikTok e a música começa a tocar.',
      },
      {
        pergunta: 'A pesquisa não aparece',
        termos: ['pesquisa nao', 'resultados', 'nao carrega a pesquisa', 'pesquisa lenta'],
        resposta:
          'Vê se tens internet e escreve pelo menos duas letras. Se a pesquisa continuar vazia, tenta recarregar a página.',
      },
      {
        pergunta: 'Onde encontro artistas e álbuns?',
        termos: ['artista', 'album', 'albuns', 'biblioteca', 'catalogo'],
        resposta:
          'Podes chegar aos artistas e álbuns pela pesquisa e pela Biblioteca. Na pesquisa, escreve o nome do artista ou do álbum.',
      },
      {
        pergunta: 'O que são os géneros?',
        termos: ['genero', 'generos', 'estilos'],
        resposta:
          'Os géneros que escolheres ficam em "Os teus géneros", na página inicial. Toca num deles para ouvires músicas desse estilo.',
      },
    ],
  },
  {
    id: 'pilha',
    nome: 'Pilha',
    papel: 'Ajuda quando algo falha',
    descricao: 'O Pilha resolve problemas: música que não toca, app lenta, erros e atualizações.',
    emoji: '⚡',
    cor: '#00897b',
    ola: 'Bzzz! Sou o Pilha. Algo não funciona? ⚡ Conta-me o que aconteceu ou toca numa pergunta.',
    topicos: [
      {
        pergunta: 'A música não toca',
        termos: ['nao toca', 'sem som', 'nao ouve', 'nao ouco', 'nao consigo ouvir', 'silencio', 'sem audio', 'volume', 'mudo'],
        resposta:
          'Vê se tens internet e o volume ligado. Depois vai a Definições → App → "Recarregar conteúdo". Se continuar, fecha e abre a app outra vez.',
      },
      {
        pergunta: 'A app está lenta',
        termos: ['lenta', 'lento', 'nao abre', 'nao carrega', 'preso', 'presa', 'engasga', 'bloqueia', 'demora', 'a carregar'],
        resposta:
          'Pode estar a acordar o servidor. Espera um minuto e tenta outra vez. Se continuar, recarrega o conteúdo em Definições → App.',
      },
      {
        pergunta: 'Dá erro',
        termos: ['erro', 'falha', 'falhou', 'avaria', 'problema', 'nao funciona', 'bug', 'quebrou', 'deu erro'],
        resposta:
          'Diz-me o que estavas a fazer e a mensagem que apareceu. Entretanto podes tentar recarregar o conteúdo em Definições → App.',
      },
      {
        pergunta: 'Não consigo atualizar',
        termos: ['atualizar', 'atualizacao', 'instalar', 'instalacao', 'apk', 'download', 'baixar', 'descarregar', 'versao'],
        resposta:
          'Vai a Definições → App → "Verificar atualização". Se a atualização automática não funcionar, usa "Baixar o APK" e instala o ficheiro no telemóvel.',
      },
      {
        pergunta: 'Não consigo entrar na conta',
        termos: ['conta', 'entrar', 'login', 'email', 'password', 'palavra passe', 'sessao', 'terminar sessao', 'sair'],
        resposta:
          'Confirma o email e a palavra-passe e tenta entrar outra vez. Se a conta continuar a falhar, fecha e abre a app. Podes terminar a sessão em Definições → A tua conta.',
      },
      {
        pergunta: 'A página fica em branco',
        termos: ['pagina', 'site', 'ecra', 'tela', 'branco', 'preto', 'nao aparece', 'nao vejo nada'],
        resposta:
          'Recarrega a página. Se o ecrã ficar em branco ou preto, espera um pouco e tenta outra vez; o servidor pode estar a acordar.',
      },
      {
        pergunta: 'O som sai nos auriculares',
        termos: ['auriculares', 'altifalante', 'som no telemovel', 'sem som no computador', 'silenciado'],
        resposta:
          'Vê o volume do telemóvel e se há auriculares ligados. No navegador, confirma também se o separador não está em silêncio.',
      },
      {
        pergunta: 'A música para ou salta',
        termos: ['parou', 'salta', 'corta', 'pausa', 'para no meio', 'salta de musica', 'musica para'],
        resposta:
          'Se a música parar ou saltar, verifica a internet e tenta recarregar o conteúdo em Definições → App. Com pouca rede, espera um pouco e volta a tentar.',
      },
    ],
  },
  {
    id: 're',
    nome: 'Ré',
    papel: 'Irmã semínima',
    descricao: 'A Ré é a irmã semínima. Gosta de dançar e de ajudar como a Nota.',
    emoji: '♪',
    cor: '#c2367a',
    ola: 'Olá! Eu sou a Ré, a irmã semínima. Vamos dançar! Escreve o teu problema ou toca numa pergunta.',
    topicos: [],
  },
  {
    id: 'mi',
    nome: 'Mi',
    papel: 'Irmã semicolcheia',
    descricao: 'A Mi é a irmã semicolcheia, a mais rápida do grupo.',
    emoji: '♫',
    cor: '#1479c9',
    ola: 'Sou a Mi, a irmã semicolcheia. Sou a mais rápida! Diz-me o que precisas.',
    topicos: [],
  },
  {
    id: 'fa',
    nome: 'Fá',
    papel: 'Irmã mínima',
    descricao: 'A Fá é a irmã mínima. Gosta de músicas calminhas e de ajudar com calma.',
    emoji: '♬',
    cor: '#3f9420',
    ola: 'Eu sou a Fá, a irmã mínima. Gosto de músicas calminhas. Em que posso ajudar?',
    topicos: [],
  },
  {
    id: 'gemeas',
    nome: 'Gémeas',
    papel: 'Irmãs gémeas',
    descricao: 'As Gémeas aparecem sempre que há festa — e também quando precisas de ajuda.',
    emoji: '✨',
    cor: '#7b2fc4',
    ola: 'Somos as gémeas! Onde há festa, estamos lá! Diz-nos o que precisas.',
    topicos: [],
  },
]

const normalizar = (texto: string): string =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const STOPWORDS = new Set(
  (
    'a o e os as um uma uns umas de da do das dos em no na nos nas ao aos pelo pela por para com que qual quais como onde quando ' +
    'me te se lhe nos vos meu minha teu tua seu sua esta este estes estas sou es sao ser foi era estar tenho tens tem temos ' +
    'quero queria preciso posso pode podemos ajuda ajudante ajudantes ajudame ola oi bom boa dia tarde noite obrigado obrigada ' +
    'favor ja ainda tambem mais mas muito pouco so sobre entre ate depois antes agora algo alguma algum aqui ali isso isto'
  ).split(' '),
)

const IRMAS: AjudanteId[] = ['re', 'mi', 'fa', 'gemeas']

export function getAjudante(id: string): Ajudante | undefined {
  return AJUDANTES.find((ajudante) => ajudante.id === id)
}

/** Sugestões gerais para quem ainda não tem perguntas próprias (as irmãs). */
export const PERGUNTAS_GERAIS: string[] = AJUDANTES.flatMap((ajudante) =>
  ajudante.topicos.map((topico) => topico.pergunta),
)

/** Responde à pergunta com o tópico mais parecido, por palavras-chave. */
export function responder(id: AjudanteId, pergunta: string): string {
  const texto = normalizar(pergunta)
  const palavras = new Set(texto.split(/[^a-z0-9]+/).filter((palavra) => palavra.length > 2 && !STOPWORDS.has(palavra)))

  let melhor: { score: number; dono: AjudanteId; resposta: string } | null = null

  for (const dono of AJUDANTES) {
    for (const topico of dono.topicos) {
      let score = 0
      for (const termo of topico.termos) {
        const normalizado = normalizar(termo)
        if (!normalizado) continue
        if (normalizado.includes(' ')) {
          if (texto.includes(normalizado)) score += 5
          else {
            const partes = normalizado.split(' ')
            if (partes.every((parte) => texto.includes(parte))) score += 3
          }
        } else if (texto.includes(normalizado)) {
          score += palavras.has(normalizado) ? 3 : 1.5
        }
      }
      if (score <= 0) continue
      if (dono.id === id) score += 0.75
      if (!melhor || score > melhor.score) melhor = { score, dono: dono.id, resposta: topico.resposta }
    }
  }

  if (melhor) {
    if (IRMAS.includes(id) && melhor.dono !== id) {
      const nome = getAjudante(melhor.dono)?.nome ?? 'outro ajudante'
      return `Isso é mais com o ${nome}, mas já te ajudo: ${melhor.resposta}`
    }
    return melhor.resposta
  }

  const ajudante = getAjudante(id)
  if (!ajudante) return 'Não encontrei esse ajudante.'

  if (IRMAS.includes(id)) {
    return `Sou a ${ajudante.nome} e ainda estou a aprender. Para ajuda sobre a app, fala com a Nota, o Fones ou o Pilha.`
  }
  if (id === 'pilha') {
    return 'Diz-me o que não está a funcionar: não toca, está lenta, dá erro ou não instala. Também podes tocar numa das perguntas aqui em baixo.'
  }
  return 'Não tenho a certeza de ter percebido. Podes explicar de outra forma? Também podes tocar numa das perguntas aqui em baixo.'
}
