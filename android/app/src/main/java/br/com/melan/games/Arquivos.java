package br.com.melan.games;

import android.content.res.AssetManager;
import android.webkit.WebResourceResponse;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.webkit.WebViewAssetLoader;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** Serve o site que vem dentro do APK (assets/www). O que não existir aqui devolve null e segue para a rede. */
final class Arquivos implements WebViewAssetLoader.PathHandler {
    private final AssetManager assets;

    Arquivos(AssetManager assets) { this.assets = assets; }

    @Nullable
    @Override
    public WebResourceResponse handle(@NonNull String caminho) {
        String p = caminho.isEmpty() || caminho.endsWith("/") ? caminho + "index.html" : caminho;
        if (p.contains("..")) return null;
        InputStream dados;
        try {
            dados = assets.open("www/" + p);
        } catch (IOException e) {
            return null;
        }
        String tipo = tipo(p);
        boolean texto = tipo.startsWith("text/") || tipo.contains("json") || tipo.equals("image/svg+xml");
        Map<String, String> cab = new HashMap<>();
        // depois de atualizar o app, nada da versão velha pode sobrar em cache
        cab.put("Cache-Control", "no-cache");
        return new WebResourceResponse(tipo, texto ? "utf-8" : null, 200, "OK", cab, dados);
    }

    /**
     * Áudio e vídeo pedem pedaços do arquivo (Range). O próprio WebView pula até o ponto pedido no stream,
     * então os dados continuam inteiros aqui; só o status e o Content-Range precisam ser corrigidos.
     */
    static void ajustarTrecho(WebResourceResponse r, @Nullable Map<String, String> pedido) {
        String tipo = r.getMimeType();
        if (pedido == null || r.getData() == null || tipo == null
                || !(tipo.startsWith("audio/") || tipo.startsWith("video/"))) return;
        String faixa = null;
        for (Map.Entry<String, String> e : pedido.entrySet())
            if ("range".equalsIgnoreCase(e.getKey())) faixa = e.getValue();
        if (faixa == null || !faixa.startsWith("bytes=") || faixa.contains(",")) return;
        try {
            long total = r.getData().available();
            String f = faixa.substring(6).trim();
            int i = f.indexOf('-');
            if (total <= 0 || i < 0) return;
            String a = f.substring(0, i).trim(), b = f.substring(i + 1).trim();
            long de, ate = total - 1;
            if (a.isEmpty()) {
                de = Math.max(0, total - Long.parseLong(b));
            } else {
                de = Long.parseLong(a);
                if (!b.isEmpty()) ate = Math.min(ate, Long.parseLong(b));
            }
            if (de > ate) return;
            Map<String, String> cab = new HashMap<>(r.getResponseHeaders());
            cab.put("Accept-Ranges", "bytes");
            cab.put("Content-Range", "bytes " + de + "-" + ate + "/" + total);
            r.setResponseHeaders(cab);
            r.setStatusCodeAndReasonPhrase(206, "Partial Content");
        } catch (IOException | NumberFormatException e) {
            // pedido estranho: entrega como arquivo inteiro
        }
    }

    private static String tipo(String p) {
        switch (p.substring(p.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)) {
            case "html": return "text/html";
            case "js": case "mjs": return "text/javascript";
            case "css": return "text/css";
            case "json": case "map": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "wasm": return "application/wasm";
            case "webp": return "image/webp";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "gif": return "image/gif";
            case "avif": return "image/avif";
            case "svg": return "image/svg+xml";
            case "ico": return "image/x-icon";
            case "woff2": return "font/woff2";
            case "woff": return "font/woff";
            case "ttf": return "font/ttf";
            case "mp3": return "audio/mpeg";
            case "m4a": return "audio/mp4";
            case "ogg": case "opus": return "audio/ogg";
            case "wav": return "audio/wav";
            case "mp4": return "video/mp4";
            case "webm": return "video/webm";
            case "txt": return "text/plain";
            default: return "application/octet-stream"; // .tflite, .task, .bin
        }
    }
}
