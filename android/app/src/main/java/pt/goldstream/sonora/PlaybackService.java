package pt.goldstream.sonora;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

/**
 * Mantém o processo vivo enquanto há música a tocar. Sem isto o Android
 * congela a WebView quando a app sai do ecrã e o áudio pára a meio da faixa.
 */
public class PlaybackService extends Service {

    private static final String CANAL = "reproducao";
    private static final int ID = 4711;

    @Override
    public void onCreate() {
        super.onCreate();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager gestor = getSystemService(NotificationManager.class);
            if (gestor != null && gestor.getNotificationChannel(CANAL) == null) {
                NotificationChannel canal = new NotificationChannel(
                        CANAL, "Reprodução", NotificationManager.IMPORTANCE_LOW);
                canal.setDescription("Mantém a música a tocar com a app em segundo plano");
                canal.setShowBadge(false);
                gestor.createNotificationChannel(canal);
            }
        }

        Notification.Builder construtor = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(this, CANAL)
                : new Notification.Builder(this);
        construtor
                .setContentTitle("goldenstream")
                .setContentText("Música a tocar")
                .setSmallIcon(android.R.drawable.ic_media_play)
                .setOngoing(true);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(ID, construtor.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(ID, construtor.build());
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        return START_STICKY;
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
