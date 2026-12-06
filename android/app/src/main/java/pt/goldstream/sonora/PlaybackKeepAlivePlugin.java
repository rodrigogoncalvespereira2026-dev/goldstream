package pt.goldstream.sonora;

import android.content.Intent;
import android.os.Build;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Liga e desliga o serviço que mantém a música a tocar quando a app está em
 * segundo plano ou o ecrã bloqueado.
 */
@CapacitorPlugin(name = "PlaybackKeepAlive")
public class PlaybackKeepAlivePlugin extends Plugin {

    @PluginMethod
    public void start(PluginCall call) {
        try {
            Intent servico = new Intent(getContext(), PlaybackService.class);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                getContext().startForegroundService(servico);
            } else {
                getContext().startService(servico);
            }
            call.resolve();
        } catch (Exception falha) {
            call.reject("Não consegui manter a música em segundo plano", falha);
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        try {
            getContext().stopService(new Intent(getContext(), PlaybackService.class));
            call.resolve();
        } catch (Exception falha) {
            call.reject("Não consegui parar o serviço de reprodução", falha);
        }
    }
}
