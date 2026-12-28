package br.com.melan.games;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import java.util.Locale;

/**
 * Voz em português. Tudo roda na thread principal.
 * Se o celular não tiver voz, espera o tempo de leitura do texto e avisa que terminou, para o jogo não travar.
 */
final class Narrador {
    private final Handler tela = new Handler(Looper.getMainLooper());
    private final Runnable aoTerminar;
    private final Runnable vigia = this::terminou;
    private TextToSpeech tts;
    private boolean respondeu, temVoz, falando;
    private String pendente;
    private int fala;

    Narrador(Context ctx, Runnable aoTerminar) {
        this.aoTerminar = aoTerminar;
        // o post garante que "tts" já foi atribuído, mesmo que o motor responda na hora
        tts = new TextToSpeech(ctx.getApplicationContext(), estado -> tela.post(() -> iniciou(estado)));
    }

    private void iniciou(int estado) {
        if (tts == null) return;
        respondeu = true;
        if (estado == TextToSpeech.SUCCESS) {
            try {
                temVoz = tts.setLanguage(new Locale("pt", "BR")) >= TextToSpeech.LANG_AVAILABLE
                        || tts.setLanguage(new Locale("pt")) >= TextToSpeech.LANG_AVAILABLE;
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { }
                    @Override public void onDone(String id) { acabou(id); }
                    @Override public void onStop(String id, boolean interrompida) { acabou(id); }
                    @Override @SuppressWarnings("deprecation") public void onError(String id) { acabou(id); }
                    @Override public void onError(String id, int codigo) { acabou(id); }
                });
            } catch (RuntimeException e) {
                temVoz = false;
            }
        }
        if (falando && pendente != null) dizer(pendente);
    }

    void falar(String texto) {
        calar();
        String t = texto == null ? "" : texto.trim();
        int max = TextToSpeech.getMaxSpeechInputLength() - 1;
        if (t.length() > max) t = t.substring(0, max);
        fala++;
        falando = true;
        if (t.isEmpty()) {
            esperar(0);
        } else if (respondeu) {
            dizer(t);
        } else {
            pendente = t;
            esperar(6000 + leitura(t));
        }
    }

    private void dizer(String t) {
        pendente = null;
        boolean foi = false;
        if (temVoz) {
            try {
                foi = tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, String.valueOf(fala)) == TextToSpeech.SUCCESS;
            } catch (RuntimeException e) {
                foi = false;
            }
        }
        // com voz é só uma rede de segurança, caso o motor nunca avise que terminou
        esperar(foi ? 8000 + 200L * t.length() : leitura(t));
    }

    void calar() {
        falando = false;
        pendente = null;
        tela.removeCallbacks(vigia);
        if (respondeu && tts != null) {
            try { tts.stop(); } catch (RuntimeException e) { /* motor caiu: nada a calar */ }
        }
    }

    void fechar() {
        calar();
        tela.removeCallbacksAndMessages(null);
        if (tts != null) {
            try { tts.shutdown(); } catch (RuntimeException e) { /* já estava fechado */ }
            tts = null;
        }
    }

    private void acabou(String id) {
        tela.post(() -> { if (String.valueOf(fala).equals(id)) terminou(); });
    }

    private void terminou() {
        if (!falando) return;
        falando = false;
        pendente = null;
        tela.removeCallbacks(vigia);
        aoTerminar.run();
    }

    private void esperar(long ms) {
        tela.removeCallbacks(vigia);
        tela.postDelayed(vigia, ms);
    }

    private static long leitura(String t) { return 1200 + 65L * t.length(); }
}
