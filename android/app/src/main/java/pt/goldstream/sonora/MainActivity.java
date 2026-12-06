package pt.goldstream.sonora;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppVersionPlugin.class);
        registerPlugin(AppUpdatePlugin.class);
        registerPlugin(YouTubeAudioPlugin.class);
        registerPlugin(PlaybackKeepAlivePlugin.class);
        super.onCreate(savedInstanceState);

        // O player do YouTube toca dentro da app (iframe). Sem isto o WebView exige
        // um toque no próprio vídeo e a música ficava parada em 0:00.
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
        }

        // No Android 13+ o cartão de música (notificação do serviço em primeiro plano)
        // só aparece com esta permissão.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, 1001);
        }
    }
}
