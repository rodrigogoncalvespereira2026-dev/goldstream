package pt.goldstream.sonora;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.webkit.WebView;

import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;

/**
 * Mantém o processo vivo enquanto há música a tocar e publica uma MediaSession
 * com o título, o artista e a capa — é isso que faz o cartão do ecrã bloqueado
 * e a notificação mostrarem a música em vez de um cartão vazio.
 */
public class PlaybackService extends Service {

    private static final String CANAL = "reproducao";
    private static final int ID = 4711;
    private static final Map<String, Bitmap> CAPAS = new HashMap<>();

    /** Ações pedidas no cartão do sistema (play, pause, next, prev, seek). */
    public interface Ouvinte {
        void acao(String nome);
    }

    private static volatile PlaybackService instancia;
    static volatile Ouvinte ouvinte;

    /** Faixa que chegou antes de o serviço existir (aplicada logo no onCreate). */
    private static volatile String[] pendente;

    /**
     * Página da app. Fora do primeiro plano o Android estrangula o JavaScript e
     * o fim da faixa podia não chegar à app: o serviço acorda-a com um pulso.
     */
    private static volatile WebView vista;
    private static final long PULSO_MS = 1200;

    static void ligarVista(WebView nova) {
        vista = nova;
    }

    static void soltarVista(WebView velha) {
        if (vista == velha) vista = null;
    }

    /** Guarda a faixa para o serviço aplicar assim que arrancar. */
    static void guardar(String t, String a, String al, String c, boolean toca, long pos, long dur) {
        pendente = new String[] {
                t == null ? "" : t,
                a == null ? "" : a,
                al == null ? "" : al,
                c == null ? "" : c,
                String.valueOf(toca),
                String.valueOf(pos),
                String.valueOf(dur)
        };
    }

    private void aplicarPendente() {
        String[] faixa = pendente;
        if (faixa == null) return;
        pendente = null;
        try {
            atualizar(
                    faixa[0], faixa[1], faixa[2], faixa[3],
                    Boolean.parseBoolean(faixa[4]),
                    Long.parseLong(faixa[5]),
                    Long.parseLong(faixa[6]));
        } catch (Exception ignorada) {
            // Valores inválidos: fica o que já estava no cartão.
        }
    }

    private MediaSession sessao;
    private String titulo = "";
    private String artista = "";
    private String album = "";
    private String capa = "";
    private boolean aTocar = false;
    private long posicao = 0;
    private long duracao = 0;
    private Handler relogio;

    /**
     * Pergunta à página se a faixa acabou. `evaluateJavascript` executa mesmo com
     * a página em segundo plano (os temporizadores é que são travados), por isso
     * é isto que faz a música passar à seguinte com a app fechada.
     */
    private final Runnable pulso = new Runnable() {
        @Override
        public void run() {
            WebView pagina = vista;
            if (pagina != null) {
                try {
                    pagina.post(() -> {
                        try {
                            pagina.evaluateJavascript("window.__gsPulso&&window.__gsPulso()", null);
                        } catch (Exception ignorada) {
                            // Página ainda a carregar ou já destruída.
                        }
                    });
                } catch (Exception ignorada) {
                    // WebView indisponível.
                }
            }
            Handler destino = relogio;
            if (destino != null) destino.postDelayed(this, PULSO_MS);
        }
    };

    public static PlaybackService obter() {
        return instancia;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        instancia = this;
        criarCanal();

        sessao = new MediaSession(this, "goldenstream");
        sessao.setCallback(new MediaSession.Callback() {
            @Override
            public void onPlay() {
                avisar("play");
            }

            @Override
            public void onPause() {
                avisar("pause");
            }

            @Override
            public void onSkipToNext() {
                avisar("next");
            }

            @Override
            public void onSkipToPrevious() {
                avisar("prev");
            }

            @Override
            public void onSeekTo(long pos) {
                avisar("seek:" + (pos / 1000));
            }

            @Override
            public void onStop() {
                avisar("pause");
            }
        });
        sessao.setActive(true);
        publicar();
        aplicarPendente();

        relogio = new Handler(Looper.getMainLooper());
        relogio.postDelayed(pulso, PULSO_MS);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        publicar();
        aplicarPendente();
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        if (relogio != null) {
            relogio.removeCallbacksAndMessages(null);
            relogio = null;
        }
        if (sessao != null) {
            sessao.setActive(false);
            sessao.release();
            sessao = null;
        }
        instancia = null;
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    /** Recebe a faixa atual e atualiza o cartão do sistema. */
    void atualizar(String t, String a, String al, String c, boolean toca, long pos, long dur) {
        titulo = t == null ? "" : t;
        artista = a == null ? "" : a;
        album = al == null ? "" : al;
        capa = c == null ? "" : c;
        aTocar = toca;
        posicao = Math.max(0, pos);
        duracao = Math.max(0, dur);
        pedirCapa();
        publicar();
    }

    private void avisar(String nome) {
        Ouvinte destino = ouvinte;
        if (destino != null) destino.acao(nome);
    }

    private void criarCanal() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager gestor = getSystemService(NotificationManager.class);
        if (gestor != null && gestor.getNotificationChannel(CANAL) == null) {
            NotificationChannel canal = new NotificationChannel(
                    CANAL, "Reprodução", NotificationManager.IMPORTANCE_LOW);
            canal.setDescription("Mostra a música que está a tocar");
            canal.setShowBadge(false);
            gestor.createNotificationChannel(canal);
        }
    }

    /** Descarrega a capa uma vez e guarda-a; depois volta a publicar o cartão. */
    private void pedirCapa() {
        final String endereco = capa;
        if (endereco.isEmpty() || CAPAS.containsKey(endereco)) return;
        new Thread(() -> {
            try {
                HttpURLConnection ligacao = (HttpURLConnection) new URL(endereco).openConnection();
                ligacao.setConnectTimeout(8000);
                ligacao.setReadTimeout(8000);
                ligacao.setDoInput(true);
                try (InputStream entrada = ligacao.getInputStream()) {
                    Bitmap imagem = BitmapFactory.decodeStream(entrada);
                    if (imagem != null) {
                        synchronized (CAPAS) {
                            CAPAS.put(endereco, imagem);
                        }
                        publicar();
                    }
                }
            } catch (Exception ignorada) {
                // Sem capa: o cartão mostra o título e o artista na mesma.
            }
        }).start();
    }

    private Bitmap capaAtual() {
        synchronized (CAPAS) {
            return CAPAS.get(capa);
        }
    }

    private void publicar() {
        if (sessao == null) return;

        MediaMetadata.Builder dados = new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, titulo)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, artista)
                .putString(MediaMetadata.METADATA_KEY_ALBUM, album)
                .putLong(MediaMetadata.METADATA_KEY_DURATION, duracao * 1000);
        Bitmap imagem = capaAtual();
        if (imagem != null) dados.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, imagem);
        sessao.setMetadata(dados.build());

        sessao.setPlaybackState(new PlaybackState.Builder()
                .setActions(PlaybackState.ACTION_PLAY
                        | PlaybackState.ACTION_PAUSE
                        | PlaybackState.ACTION_PLAY_PAUSE
                        | PlaybackState.ACTION_SKIP_TO_NEXT
                        | PlaybackState.ACTION_SKIP_TO_PREVIOUS
                        | PlaybackState.ACTION_SEEK_TO)
                .setState(aTocar ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED,
                        posicao * 1000,
                        aTocar ? 1f : 0f)
                .build());

        Notification.Builder construtor = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(this, CANAL)
                : new Notification.Builder(this);
        construtor
                .setContentTitle(titulo.isEmpty() ? "goldenstream" : titulo)
                .setContentText(artista)
                .setSmallIcon(android.R.drawable.ic_media_play)
                .setOngoing(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setStyle(new Notification.MediaStyle().setMediaSession(sessao.getSessionToken()));
        if (imagem != null) construtor.setLargeIcon(imagem);

        Notification aviso = construtor.build();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(ID, aviso, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(ID, aviso);
        }
    }
}
