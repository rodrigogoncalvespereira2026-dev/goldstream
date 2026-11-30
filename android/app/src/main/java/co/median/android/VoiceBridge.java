package co.median.android;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognizerIntent;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.activity.result.ActivityResultLauncher;

import org.json.JSONObject;

import java.lang.ref.WeakReference;
import java.util.ArrayList;

/**
 * Pesquisa por voz dentro do APK.
 *
 * O WebView do Android não tem a API de reconhecimento de fala do browser, por isso a
 * página fala com o reconhecedor nativo do sistema: o objeto {@link #OBJECT_NAME} abre
 * a janela de voz do Android (RecognizerIntent) e o texto reconhecido volta à página
 * como {@code window.__goldstreamVozResultado({texto, erro})}.
 */
public final class VoiceBridge {
    private static final String TAG = "VoiceBridge";
    private static final String OBJECT_NAME = "GoldStreamVoz";
    /** O sítio é escrito em português europeu; o reconhecedor segue o mesmo idioma. */
    private static final String IDIOMA = "pt-PT";
    private static final String PROMPT = "Fala o nome da música";

    private static WeakReference<WebView> webViewRef = new WeakReference<>(null);
    private static WeakReference<ActivityResultLauncher<Intent>> launcherRef = new WeakReference<>(null);
    /** WebView onde o objeto já foi injetado (o Android não deixa repetir). */
    private static WeakReference<WebView> attachedTo = new WeakReference<>(null);

    private VoiceBridge() {}

    /** Chamar depois de configurar o WebView e antes de carregar a página. */
    public static void attach(Activity activity, Object webViewObject, ActivityResultLauncher<Intent> launcher) {
        if (!(webViewObject instanceof WebView)) return;
        WebView webView = (WebView) webViewObject;
        webViewRef = new WeakReference<>(webView);
        launcherRef = new WeakReference<>(launcher);
        if (attachedTo.get() == webView) return;
        attachedTo = new WeakReference<>(webView);
        try {
            webView.addJavascriptInterface(new Ponte(activity.getApplicationContext()), OBJECT_NAME);
        } catch (Exception e) {
            Log.w(TAG, "Não foi possível ligar o microfone à página", e);
        }
    }

    /**
     * Resultado do diálogo de voz. Chamar sempre que a janela devolve um resultado; devolve
     * {@code true} quando o pedido era nosso.
     */
    public static boolean handleResult(int resultCode, Intent data) {
        String texto = "";
        try {
            if (resultCode == Activity.RESULT_OK && data != null) {
                ArrayList<String> lista = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
                if (lista != null && !lista.isEmpty() && lista.get(0) != null) {
                    texto = lista.get(0).trim();
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "Resultado de voz inválido", e);
        }
        if (!texto.isEmpty()) {
            responder(texto, "");
            return true;
        }
        responder("", resultCode == Activity.RESULT_CANCELED ? "cancelado" : "vazio");
        return true;
    }

    private static boolean temReconhecedor(Context context) {
        try {
            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            return intent.resolveActivity(context.getPackageManager()) != null;
        } catch (Exception e) {
            return false;
        }
    }

    private static void iniciar(Context context) {
        final ActivityResultLauncher<Intent> launcher = launcherRef.get();
        if (launcher == null) {
            responder("", "sem_reconhecedor");
            return;
        }
        final Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, IDIOMA);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, IDIOMA);
        intent.putExtra(RecognizerIntent.EXTRA_PROMPT, PROMPT);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
        // O objeto da página é chamado fora do fio principal: a janela abre no fio da app.
        new Handler(Looper.getMainLooper()).post(() -> {
            try {
                launcher.launch(intent);
            } catch (Exception e) {
                Log.w(TAG, "Não há reconhecedor de voz", e);
                responder("", "sem_reconhecedor");
            }
        });
    }

    private static void responder(String texto, String erro) {
        final WebView webView = webViewRef.get();
        if (webView == null) return;
        final String js;
        try {
            JSONObject json = new JSONObject();
            json.put("texto", texto == null ? "" : texto);
            json.put("erro", erro == null ? "" : erro);
            js = "window.__goldstreamVozResultado && window.__goldstreamVozResultado(" + json + ");";
        } catch (Exception e) {
            return;
        }
        new Handler(Looper.getMainLooper()).post(() -> {
            try {
                webView.evaluateJavascript(js, null);
            } catch (Exception e) {
                Log.w(TAG, "Não foi possível devolver o texto à página", e);
            }
        });
    }

    /** O que a página vê em {@code window.GoldStreamVoz}. */
    private static final class Ponte {
        private final Context context;

        Ponte(Context context) {
            this.context = context;
        }

        @JavascriptInterface
        public boolean disponivel() {
            return temReconhecedor(context);
        }

        @JavascriptInterface
        public void ouvir() {
            iniciar(context);
        }
    }
}
