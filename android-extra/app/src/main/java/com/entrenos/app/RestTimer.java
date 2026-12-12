package com.entrenos.app;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "RestTimer")
public class RestTimer extends Plugin {
    private android.speech.tts.TextToSpeech tts;
    private boolean ttsListo = false;

    @PluginMethod
    public void hablar(PluginCall call) {
        final String texto = call.getString("texto", "");
        if (tts == null) {
            tts = new android.speech.tts.TextToSpeech(getContext(), st -> {
                ttsListo = st == android.speech.tts.TextToSpeech.SUCCESS;
                if (ttsListo) {
                    tts.setLanguage(new java.util.Locale("es", "MX"));
                    tts.speak(texto, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "e");
                }
            });
        } else if (ttsListo) {
            tts.speak(texto, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "e");
        }
        call.resolve();
    }

    @PluginMethod
    public void callar(PluginCall call) {
        if (tts != null) tts.stop();
        call.resolve();
    }


    @PluginMethod
    public void show(PluginCall call) {
        int secs = call.getInt("secs", 90);
        RestReceiver.sp(getContext()).edit().putInt("secs", secs).putBoolean("activo", true).apply();
        RestReceiver.mostrar(getContext());
        call.resolve();
    }

    @PluginMethod
    public void config(PluginCall call) {
        RestReceiver.sp(getContext()).edit().putInt("secs", call.getInt("secs", 90)).apply();
        RestReceiver.mostrar(getContext());
        call.resolve();
    }

    @PluginMethod
    public void start(PluginCall call) {
        RestReceiver.iniciar(getContext(), call.getInt("secs", 0));
        call.resolve();
    }

    @PluginMethod
    public void add(PluginCall call) {
        RestReceiver.sumar(getContext(), call.getInt("secs", 15));
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        RestReceiver.detener(getContext());
        call.resolve();
    }

    @PluginMethod
    public void hide(PluginCall call) {
        RestReceiver.cerrar(getContext());
        call.resolve();
    }

    @PluginMethod
    public void get(PluginCall call) {
        JSObject r = new JSObject();
        r.put("fin", RestReceiver.sp(getContext()).getLong("fin", 0));
        r.put("activo", RestReceiver.sp(getContext()).getBoolean("activo", false));
        r.put("notificaciones", NotificationManagerCompat.from(getContext()).areNotificationsEnabled());
        boolean exacta = true;
        if (Build.VERSION.SDK_INT >= 31) {
            android.app.AlarmManager am = (android.app.AlarmManager) getContext().getSystemService(android.content.Context.ALARM_SERVICE);
            exacta = am.canScheduleExactAlarms();
        }
        r.put("exacta", exacta);
        call.resolve(r);
    }

    @PluginMethod
    public void abrirUrl(PluginCall call) {
        String u = call.getString("url", "");
        if (u.startsWith("https://github.com/Leun17/entrenos/")) {
            try {
                Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(u));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
            } catch (Exception ignored) {}
        }
        call.resolve();
    }

    @PluginMethod
    public void felicitar(PluginCall call) {
        RestReceiver.felicitar(getContext(), call.getString("titulo", "¡Racha!"), call.getString("texto", ""));
        call.resolve();
    }

    @PluginMethod
    public void pedirNotificaciones(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(getContext(), "android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(getActivity(), new String[]{"android.permission.POST_NOTIFICATIONS"}, 4203);
        }
        call.resolve();
    }

    @PluginMethod
    public void abrirAjustesAlarma(PluginCall call) {
        try {
            Intent i;
            if (Build.VERSION.SDK_INT >= 31) {
                i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getContext().getPackageName()));
            } else {
                i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()));
            }
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        } catch (Exception ignored) {}
        call.resolve();
    }

    @PluginMethod
    public void abrirAjustesApp(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        } catch (Exception ignored) {}
        call.resolve();
    }
}
