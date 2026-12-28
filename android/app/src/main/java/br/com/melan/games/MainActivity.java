package br.com.melan.games;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.Uri;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Uma tela só: um WebView que roda o Melan Games guardado dentro do APK, como se fosse o site oficial. */
public final class MainActivity extends Activity {
    private static final String DOMINIO = "lapreat0.github.io";
    private static final String PASTA = "/melan-games/";
    private static final String INICIO = "https://" + DOMINIO + PASTA;
    private static final int FUNDO = Color.rgb(0xdd, 0xf3, 0xc8);
    private static final int PEDIDO_CAMERA = 1;

    private FrameLayout raiz;
    private WebView web;
    private Narrador narrador;
    private WifiManager.MulticastLock multicast;
    private final List<PermissionRequest> camerasPendentes = new ArrayList<>();
    private int versaoWeb;
    private String versaoApp = "";

    @Override
    protected void onCreate(Bundle salvo) {
        super.onCreate(salvo);
        try {
            versaoApp = getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
        } catch (PackageManager.NameNotFoundException e) {
            versaoApp = "?";
        }
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        narrador = new Narrador(this, () -> js("window.melanFalou && window.melanFalou()"));
        prepararMulticast();

        raiz = new FrameLayout(this);
        raiz.setBackgroundColor(FUNDO);
        try {
            web = criarWeb();
        } catch (RuntimeException e) {
            // celular sem WebView, ou com ele sendo atualizado neste instante
            avisarWebView();
            return;
        }
        raiz.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        prepararJanela();
        setContentView(raiz);

        if (versaoWeb > 0 && versaoWeb < 108) avisarWebView();
        // ao voltar pelos aplicativos recentes o Android repete o convite antigo: não entrar de novo naquela sala
        String convite = salvo == null ? convite(getIntent()) : null;
        web.loadUrl(convite == null ? INICIO : INICIO + "#" + convite);
    }

    // ---------------------------------------------------------------- WebView

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private WebView criarWeb() {
        // o APK já traz tudo: service worker nunca é instalado aqui
        ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebResourceRequest pedido) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                        Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        });

        WebView w = new WebView(this);
        w.setBackgroundColor(FUNDO);
        w.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setSupportZoom(false);
        s.setTextZoom(100); // letra grande do sistema quebraria as telas dos jogos
        Matcher m = Pattern.compile("Chrome/(\\d+)").matcher(String.valueOf(s.getUserAgentString()));
        versaoWeb = m.find() ? Integer.parseInt(m.group(1)) : 0;

        WebViewAssetLoader arquivos = new WebViewAssetLoader.Builder()
                .setDomain(DOMINIO)
                .addPathHandler(PASTA, new Arquivos(getAssets()))
                .build();
        w.setWebViewClient(new Cliente(arquivos));
        w.setWebChromeClient(new Janela());
        w.addJavascriptInterface(new Ponte(), "MelanNativo");
        return w;
    }

    private static boolean nosso(Uri u) {
        String p = u.getPath();
        return "https".equalsIgnoreCase(u.getScheme()) && DOMINIO.equalsIgnoreCase(u.getHost()) && u.getPort() == -1
                && p != null && (p.startsWith(PASTA) || (p + "/").equals(PASTA));
    }

    private final class Cliente extends WebViewClient {
        private final WebViewAssetLoader arquivos;

        Cliente(WebViewAssetLoader arquivos) { this.arquivos = arquivos; }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest pedido) {
            if (!"GET".equalsIgnoreCase(pedido.getMethod())) return null;
            WebResourceResponse r = arquivos.shouldInterceptRequest(pedido.getUrl());
            if (r != null) Arquivos.ajustarTrecho(r, pedido.getRequestHeaders());
            return r;
        }

        /** Só o jogo abre aqui dentro, porque a ponte MelanNativo fica visível para a página carregada. */
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest pedido) {
            Uri u = pedido.getUrl();
            if (nosso(u)) return false;
            if (pedido.isForMainFrame()) abrirFora(u);
            return true;
        }

        /** Faltou memória e o Android matou a página: recomeça em vez de fechar o app. */
        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail detalhe) {
            if (v == web) {
                fecharWeb();
                if (!isFinishing() && !isDestroyed()) recreate();
            }
            return true;
        }
    }

    /** alert() e confirm() usam o diálogo padrão do WebView. */
    private final class Janela extends WebChromeClient {
        @Override
        public void onPermissionRequest(PermissionRequest pedido) {
            Uri o = pedido.getOrigin();
            boolean quer = false;
            for (String r : pedido.getResources())
                if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)) quer = true;
            if (!quer || !"https".equalsIgnoreCase(o.getScheme()) || !DOMINIO.equalsIgnoreCase(o.getHost())) {
                pedido.deny();
            } else if (temCamera()) {
                liberar(pedido);
            } else {
                camerasPendentes.add(pedido);
                if (camerasPendentes.size() == 1)
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, PEDIDO_CAMERA);
            }
        }

        @Override
        public void onPermissionRequestCanceled(PermissionRequest pedido) {
            camerasPendentes.remove(pedido);
        }
    }

    private boolean temCamera() {
        return checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
    }

    /** Só a câmera; se a página pedir microfone junto, ele continua negado. */
    private static void liberar(PermissionRequest pedido) {
        pedido.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
    }

    @Override
    public void onRequestPermissionsResult(int codigo, String[] permissoes, int[] respostas) {
        super.onRequestPermissionsResult(codigo, permissoes, respostas);
        if (codigo != PEDIDO_CAMERA) return;
        List<PermissionRequest> fila = new ArrayList<>(camerasPendentes);
        camerasPendentes.clear();
        for (PermissionRequest p : fila) {
            if (temCamera()) liberar(p); else p.deny();
        }
    }

    private void abrirFora(Uri u) {
        String e = u.getScheme();
        if (!"https".equalsIgnoreCase(e) && !"http".equalsIgnoreCase(e) && !"mailto".equalsIgnoreCase(e)) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException | SecurityException x) {
            // nenhum navegador instalado
        }
    }

    private void js(String codigo) {
        if (web != null) web.evaluateJavascript(codigo, null);
    }

    private void avisarWebView() {
        new AlertDialog.Builder(this)
                .setTitle("Atualize o WebView")
                .setMessage("Este celular está com o \"Android System WebView\" desatualizado ou desligado. "
                        + "Atualize-o na Play Store para os jogos funcionarem direito.")
                .setPositiveButton("Abrir a Play Store", (d, b) -> abrirFora(
                        Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.webview")))
                .setNegativeButton("Agora não", null)
                .show();
    }

    // ---------------------------------------------------------------- janela

    private void prepararJanela() {
        Window j = getWindow();
        j.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WindowCompat.setDecorFitsSystemWindows(j, false);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = j.getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            j.setAttributes(p);
        }
        if (Build.VERSION.SDK_INT >= 29) j.setNavigationBarContrastEnforced(false);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(j, raiz);
        c.setAppearanceLightStatusBars(true);
        c.setAppearanceLightNavigationBars(true);
        ViewCompat.setOnApplyWindowInsetsListener(raiz, (v, in) -> recortes(in));
    }

    /**
     * Do WebView 144 em diante, env(safe-area-inset-*) recebe barras e recorte da câmera: o jogo ocupa a tela toda.
     * Nos mais antigos a folga vira margem nativa e env() fica em zero, para não contar duas vezes.
     * O teclado sempre encolhe a página por aqui (igual ao interactive-widget=resizes-content do site).
     */
    private WindowInsetsCompat recortes(WindowInsetsCompat in) {
        int teclado = WindowInsetsCompat.Type.ime();
        int bordas = WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout();
        Insets b = in.getInsets(bordas), t = in.getInsets(teclado);
        boolean aberto = t.bottom > b.bottom;
        WindowInsetsCompat.Builder novo = new WindowInsetsCompat.Builder(in).setInsets(teclado, Insets.NONE);
        if (versaoWeb >= 144) {
            raiz.setPadding(0, 0, 0, aberto ? t.bottom : 0);
            if (aberto) novo.setInsets(bordas, Insets.of(b.left, b.top, b.right, 0));
        } else {
            raiz.setPadding(b.left, b.top, b.right, Math.max(b.bottom, t.bottom));
            novo.setInsets(bordas, Insets.NONE);
        }
        return novo.build();
    }

    // ---------------------------------------------------------------- convite por link

    /** A parte depois do # em https://lapreat0.github.io/melan-games/#ABCD, ou null. */
    private static String convite(Intent i) {
        if (i == null || !Intent.ACTION_VIEW.equals(i.getAction()) || i.getData() == null) return null;
        if ((i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0 || !nosso(i.getData())) return null;
        String f = i.getData().getEncodedFragment();
        return f == null || f.isEmpty() ? null : f;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        String c = convite(i);
        // só troca o hash (evento hashchange): recarregar derrubaria uma partida em andamento
        if (c != null) js("location.hash = " + JSONObject.quote(c));
    }

    // ---------------------------------------------------------------- vida do app

    /** Pergunta ao jogo; se ele não tratar, o app vai para segundo plano sem perder a partida. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (web == null) {
            moveTaskToBack(true);
            return;
        }
        web.evaluateJavascript(
                "(function(){try{return !!(window.melanVoltar && window.melanVoltar())}catch(e){return false}})()",
                r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }

    // De propósito, não há web.onPause() nem web.pauseTimers(): o anfitrião pode sair do app por um instante.

    private void prepararMulticast() {
        try {
            WifiManager wifi = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            multicast = wifi.createMulticastLock("melan-games");
            multicast.setReferenceCounted(false);
        } catch (RuntimeException e) {
            multicast = null; // aparelho sem Wi-Fi
        }
    }

    /** Sem esta trava o Android descarta o mDNS que o WebRTC usa para achar o outro celular no mesmo Wi-Fi. */
    @Override
    protected void onStart() {
        super.onStart();
        try { if (multicast != null) multicast.acquire(); } catch (RuntimeException e) { /* segue sem mDNS */ }
    }

    @Override
    protected void onStop() {
        try { if (multicast != null && multicast.isHeld()) multicast.release(); } catch (RuntimeException e) { /* já solta */ }
        super.onStop();
    }

    private void fecharWeb() {
        camerasPendentes.clear();
        if (web == null) return;
        WebView w = web;
        web = null;
        raiz.removeView(w);
        w.destroy();
    }

    @Override
    protected void onDestroy() {
        if (narrador != null) narrador.fechar();
        fecharWeb();
        super.onDestroy();
    }

    // ---------------------------------------------------------------- window.MelanNativo

    /** Estes métodos chegam em outra thread, por isso o runOnUiThread. */
    public final class Ponte {
        @JavascriptInterface
        public String versao() { return versaoApp; }

        @JavascriptInterface
        public void falar(String texto) { runOnUiThread(() -> narrador.falar(texto)); }

        @JavascriptInterface
        public void calar() { runOnUiThread(() -> narrador.calar()); }

        @JavascriptInterface
        public void compartilhar(String texto) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texto);
                try {
                    startActivity(Intent.createChooser(i, null));
                } catch (ActivityNotFoundException e) {
                    // nenhum app para compartilhar
                }
            });
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void vibrar(int ms) {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            if (ms <= 0) { v.cancel(); return; }
            long t = Math.min(ms, 5000);
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(t, VibrationEffect.DEFAULT_AMPLITUDE));
            else v.vibrate(t);
        }
    }
}
