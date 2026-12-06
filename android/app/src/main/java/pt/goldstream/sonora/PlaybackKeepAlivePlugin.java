package pt.goldstream.sonora;

import android.content.Intent;
import android.os.Build;
import android.webkit.WebView;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Liga o serviço que mantém a música a tocar em segundo plano e envia-lhe a
 * faixa atual, para o cartão do sistema ter título, artista e capa. As ações
 * desse cartão (play, pause, seguinte, anterior) voltam para a página.
 */
@CapacitorPlugin(name = "PlaybackKeepAlive")
public class PlaybackKeepAlivePlugin extends Plugin {

    private static final String GATILHO =
            "window.dispatchEvent(new CustomEvent('goldstream:media',{detail:'%s'}))";

    private Intent servico() {
        return new Intent(getContext(), PlaybackService.class);
    }

    /**
     * Dá ao serviço a página da app: é por ela que o serviço pergunta, a cada
     * segundo, se a faixa acabou — mesmo com a app em segundo plano.
     */
    private void entregarPagina() {
        if (getBridge() == null) return;
        WebView pagina = getBridge().getWebView();
        if (pagina != null) PlaybackService.ligarVista(pagina);
    }

    private void arrancarServico() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            getContext().startForegroundService(servico());
        } else {
            getContext().startService(servico());
        }
    }

    @PluginMethod
    public void start(PluginCall call) {
        try {
            PlaybackService.ouvinte = this::devolverAcao;
            entregarPagina();
            try {
                arrancarServico();
            } catch (Exception ignorada) {
                // Em segundo plano o Android pode recusar; o serviço que já
                // existir continua a tocar e a próxima atualização trata do resto.
            }
            call.resolve();
        } catch (Exception falha) {
            call.reject("Não consegui manter a música em segundo plano", falha);
        }
    }

    @PluginMethod
    public void atualizar(PluginCall call) {
        try {
            PlaybackService.ouvinte = this::devolverAcao;
            entregarPagina();
            String titulo = call.getString("title", "");
            String artista = call.getString("artist", "");
            String album = call.getString("album", "");
            String capa = call.getString("cover", "");
            boolean aTocar = Boolean.TRUE.equals(call.getBoolean("playing", false));
            long posicao = call.getInt("position", 0) == null ? 0 : call.getInt("position", 0);
            long duracao = call.getInt("duration", 0) == null ? 0 : call.getInt("duration", 0);
            PlaybackService servico = PlaybackService.obter();
            if (servico != null) {
                // Com o serviço já vivo a atualização faz-se diretamente. Antes
                // tentava-se sempre arrancá-lo e, em segundo plano, o Android
                // recusa isso: a exceção deitava fora a faixa nova e o cartão
                // ficava preso na música anterior.
                servico.atualizar(titulo, artista, album, capa, aTocar, posicao, duracao);
            } else {
                PlaybackService.guardar(titulo, artista, album, capa, aTocar, posicao, duracao);
                try {
                    arrancarServico();
                } catch (Exception ignorada) {
                    // Sem permissão para arrancar agora: o serviço aplica o que
                    // ficou guardado quando voltar a existir.
                }
            }
            call.resolve();
        } catch (Exception falha) {
            call.reject("Não consegui atualizar o cartão da música", falha);
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        try {
            getContext().stopService(servico());
            call.resolve();
        } catch (Exception falha) {
            call.reject("Não consegui parar o serviço de reprodução", falha);
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (getBridge() != null) PlaybackService.soltarVista(getBridge().getWebView());
        super.handleOnDestroy();
    }

    private void devolverAcao(String nome) {
        String js = String.format(GATILHO, nome.replace("'", ""));
        if (getActivity() == null) return;
        getActivity().runOnUiThread(() -> {
            if (getBridge() != null && getBridge().getWebView() != null) {
                getBridge().getWebView().evaluateJavascript(js, null);
            }
        });
    }
}
