package pt.goldstream.sonora;

import android.content.pm.PackageInfo;

import androidx.core.content.pm.PackageInfoCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Diz à página qual é a versão do APK que está mesmo instalada no telemóvel.
 * Sem isto, o WebView só conhece a versão do bundle que veio do site e o
 * "Verificar atualização" nunca encontrava nada de novo.
 */
@CapacitorPlugin(name = "AppVersion")
public class AppVersionPlugin extends Plugin {

    @PluginMethod
    public void getInfo(PluginCall call) {
        try {
            PackageInfo info = getContext()
                    .getPackageManager()
                    .getPackageInfo(getContext().getPackageName(), 0);

            JSObject resposta = new JSObject();
            resposta.put("nome", info.versionName == null ? "" : info.versionName);
            resposta.put("codigo", (int) PackageInfoCompat.getLongVersionCode(info));
            call.resolve(resposta);
        } catch (Exception falha) {
            call.reject("Não consigo ler a versão do APK", falha);
        }
    }
}
