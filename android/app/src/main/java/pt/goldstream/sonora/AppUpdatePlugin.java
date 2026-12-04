package pt.goldstream.sonora;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Atualização dentro da app: descarrega o APK publicado para a cache e abre o
 * instalador do Android com ele. Antes disto o botão mandava o utilizador ao
 * browser, que abria o ficheiro do link em vez de atualizar a app.
 *
 * `openDownload` faz o mesmo: a partir do APK, "Baixar o APK" instala em vez de
 * sair para o Chrome.
 */
@CapacitorPlugin(name = "AppUpdate")
public class AppUpdatePlugin extends Plugin {

    @PluginMethod
    public void instalar(PluginCall call) {
        comecar(call);
    }

    @PluginMethod
    public void openDownload(PluginCall call) {
        comecar(call);
    }

    private void comecar(PluginCall call) {
        final String endereco = call.getString("url");
        if (endereco == null || endereco.isEmpty()) {
            call.reject("Falta o endereço do APK");
            return;
        }

        final Context contexto = getContext();

        // O Android só deixa instalar depois de o utilizador autorizar esta app.
        if (!contexto.getPackageManager().canRequestPackageInstalls()) {
            try {
                Intent autorizar = new Intent(
                        Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + contexto.getPackageName()));
                autorizar.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                contexto.startActivity(autorizar);
            } catch (Exception semDefinicoes) {
                /* alguns aparelhos não têm este ecrã */
            }
            call.reject("Autoriza “Instalar apps desconhecidas” para a goldenstream e tenta outra vez.");
            return;
        }

        new Thread(() -> {
            try {
                File apk = descarregar(contexto, endereco);
                JSObject resposta = new JSObject();
                resposta.put("caminho", apk.getAbsolutePath());
                call.resolve(resposta);
                if (!abrirInstalador(contexto, apk)) {
                    // Sem instalador utilizável: última alternativa é o browser.
                    Intent navegador = new Intent(Intent.ACTION_VIEW, Uri.parse(endereco));
                    navegador.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    contexto.startActivity(navegador);
                }
            } catch (Exception falha) {
                String motivo = falha.getMessage() == null ? "sem ligação" : falha.getMessage();
                call.reject("Não consegui descarregar a atualização: " + motivo, falha);
            }
        }).start();
    }

    private File descarregar(Context contexto, String endereco) throws Exception {
        File pasta = new File(contexto.getCacheDir(), "atualizacao");
        //noinspection ResultOfMethodCallIgnored
        pasta.mkdirs();
        File destino = new File(pasta, "goldenstream.apk");
        if (destino.exists()) {
            //noinspection ResultOfMethodCallIgnored
            destino.delete();
        }

        HttpURLConnection ligacao = (HttpURLConnection) new URL(endereco).openConnection();
        ligacao.setConnectTimeout(20000);
        ligacao.setReadTimeout(60000);
        ligacao.setInstanceFollowRedirects(true);
        ligacao.setRequestProperty("User-Agent", "goldenstream-app");
        ligacao.setRequestProperty("Cache-Control", "no-store");

        try (InputStream entrada = ligacao.getInputStream();
             FileOutputStream saida = new FileOutputStream(destino)) {
            byte[] bloco = new byte[16384];
            int lidos;
            while ((lidos = entrada.read(bloco)) > 0) {
                saida.write(bloco, 0, lidos);
            }
        } finally {
            ligacao.disconnect();
        }

        if (destino.length() < 1024 * 1024) {
            throw new Exception("ficheiro incompleto");
        }
        return destino;
    }

    private boolean abrirInstalador(Context contexto, File apk) {
        try {
            Uri uri = FileProvider.getUriForFile(contexto, contexto.getPackageName() + ".fileprovider", apk);
            Intent instalar = new Intent(Intent.ACTION_VIEW);
            instalar.setDataAndType(uri, "application/vnd.android.package-archive");
            instalar.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            contexto.startActivity(instalar);
            return true;
        } catch (Exception falha) {
            return false;
        }
    }
}
