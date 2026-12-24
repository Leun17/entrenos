package com.entrenos.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.AudioDeviceInfo;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.util.Locale;

public class RestReceiver extends BroadcastReceiver {
    static final String PREFS = "entrenos_rest";
    static final String CH_ON = "descanso_v1";
    static final String CH_FIN = "descanso_fin_v1";
    static final String CH_FIN_VIB = "descanso_fin_vib_v1";
    static final int ID = 4201, ID_FIN = 4202;
    static final String START = ".REST_START", ADD = ".REST_ADD", STOP = ".REST_STOP", CLOSE = ".REST_CLOSE", FIN = ".REST_FIN";

    static SharedPreferences sp(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    static void canales(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm.getNotificationChannel(CH_ON) == null) {
            NotificationChannel a = new NotificationChannel(CH_ON, "Temporizador de descanso", NotificationManager.IMPORTANCE_LOW);
            a.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            a.setShowBadge(false);
            nm.createNotificationChannel(a);
        }
        if (nm.getNotificationChannel(CH_FIN) == null) {
            NotificationChannel b = new NotificationChannel(CH_FIN, "Fin del descanso", NotificationManager.IMPORTANCE_HIGH);
            b.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            b.enableVibration(true);
            b.setVibrationPattern(new long[]{0, 400, 200, 400, 200, 700});
            Uri u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
            if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            b.setSound(u, new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            nm.createNotificationChannel(b);
        }
        // Con audífonos: el celular solo vibra; la campana va por multimedia y sale únicamente en los audífonos
        if (nm.getNotificationChannel(CH_FIN_VIB) == null) {
            NotificationChannel v = new NotificationChannel(CH_FIN_VIB, "Fin del descanso con audífonos", NotificationManager.IMPORTANCE_HIGH);
            v.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            v.enableVibration(true);
            v.setVibrationPattern(new long[]{0, 400, 200, 400, 200, 700});
            v.setSound(null, null);
            nm.createNotificationChannel(v);
        }
    }

    static AudioAttributes multimedia() {
        return new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
    }

    static boolean esExterno(AudioDeviceInfo d) {
        switch (d.getType()) {
            case AudioDeviceInfo.TYPE_WIRED_HEADSET:
            case AudioDeviceInfo.TYPE_WIRED_HEADPHONES:
            case AudioDeviceInfo.TYPE_BLUETOOTH_A2DP:
            case 11: // TYPE_USB_DEVICE
            case 22: // TYPE_USB_HEADSET
            case 23: // TYPE_HEARING_AID
            case 26: // TYPE_BLE_HEADSET
            case 27: // TYPE_BLE_SPEAKER
                return true;
            default:
                return false;
        }
    }

    // ¿La música saldría ahora por audífonos o una bocina conectada?
    static boolean conAudifonos(Context c) {
        try {
            if (Build.VERSION.SDK_INT < 26) return false;
            AudioManager am = c.getSystemService(AudioManager.class);
            if (Build.VERSION.SDK_INT >= 33) {
                for (AudioDeviceInfo d : am.getAudioDevicesForAttributes(multimedia())) if (esExterno(d)) return true;
                return false;
            }
            for (AudioDeviceInfo d : am.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) if (esExterno(d)) return true;
        } catch (Exception ignored) {}
        return false;
    }

    // La persona pudo silenciar o bloquear "Fin del descanso" en los ajustes de Android: se respeta
    static boolean quiereSonido(Context c) {
        if (!NotificationManagerCompat.from(c).areNotificationsEnabled()) return false;
        NotificationChannel ch = c.getSystemService(NotificationManager.class).getNotificationChannel(CH_FIN);
        return ch == null || (ch.getSound() != null && ch.getImportance() >= NotificationManager.IMPORTANCE_DEFAULT);
    }

    // Campana en los audífonos; baja la música un momento y luego la regresa
    void campana(Context c) {
        final AudioManager am = c.getSystemService(AudioManager.class);
        final AudioFocusRequest f = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(multimedia()).build();
        MediaPlayer m = null;
        try { m = MediaPlayer.create(c, R.raw.fin_descanso, multimedia(), am.generateAudioSessionId()); } catch (Exception ignored) {}
        if (m == null) return;
        final MediaPlayer mp = m;
        final PendingResult pr = goAsync();
        final boolean[] ya = {false};
        final Runnable fin = () -> {
            if (ya[0]) return;
            ya[0] = true;
            try { mp.release(); } catch (Exception ignored) {}
            try { am.abandonAudioFocusRequest(f); } catch (Exception ignored) {}
            pr.finish();
        };
        mp.setOnCompletionListener(x -> fin.run());
        mp.setOnErrorListener((x, w, e) -> { fin.run(); return true; });
        new Handler(Looper.getMainLooper()).postDelayed(fin, 4000);
        try { am.requestAudioFocus(f); mp.start(); } catch (Exception e) { fin.run(); }
    }

    static void felicitar(Context c, String titulo, String texto) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            if (nm.getNotificationChannel("logros_v1") == null) {
                NotificationChannel ch = new NotificationChannel("logros_v1", "Rachas y logros", NotificationManager.IMPORTANCE_DEFAULT);
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                nm.createNotificationChannel(ch);
            }
        }
        Notification n = new NotificationCompat.Builder(c, "logros_v1")
                .setSmallIcon(android.R.drawable.star_on)
                .setContentTitle(titulo)
                .setContentText(texto)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(texto))
                .setColor(0xFFFF8A3D)
                .setAutoCancel(true)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setContentIntent(abrir(c))
                .build();
        notificar(c, 4300 + (int) (System.currentTimeMillis() % 1000), n);
    }

    static PendingIntent pi(Context c, String act, int rq) {
        Intent i = new Intent(c, RestReceiver.class).setAction(c.getPackageName() + act);
        return PendingIntent.getBroadcast(c, rq, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static PendingIntent abrir(Context c) {
        Intent i = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, 20, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static String fmt(int s) { return (s / 60) + ":" + String.format(Locale.US, "%02d", s % 60); }

    static void notificar(Context c, int id, Notification n) {
        try { NotificationManagerCompat.from(c).notify(id, n); } catch (SecurityException ignored) {}
    }

    static void mostrar(Context c) {
        canales(c);
        SharedPreferences s = sp(c);
        if (!s.getBoolean("activo", false)) return;
        int secs = s.getInt("secs", 90);
        long fin = s.getLong("fin", 0);
        boolean corre = fin > System.currentTimeMillis();
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_ON)
                .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setSilent(true)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
                .setColor(0xFF7C5CFF)
                .setContentIntent(abrir(c));
        if (corre) {
            b.setContentTitle("⏱️ Descansando…")
             .setContentText("Siguiente serie al terminar")
             .setUsesChronometer(true).setChronometerCountDown(true)
             .setWhen(fin).setShowWhen(true)
             .addAction(0, "+15 s", pi(c, ADD, 2))
             .addAction(0, "⏹ Detener", pi(c, STOP, 3));
        } else {
            b.setContentTitle("🏋️ Repzo · Descanso " + fmt(secs))
             .setContentText("Toca Iniciar al terminar tu serie")
             .setShowWhen(false)
             .addAction(0, "▶ Iniciar " + fmt(secs), pi(c, START, 1))
             .addAction(0, "✕ Cerrar", pi(c, CLOSE, 4));
        }
        notificar(c, ID, b.build());
    }

    static void programar(Context c, long fin) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = pi(c, FIN, 9);
        try {
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, fin, p);
            else if (Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, fin, p);
            else am.setExact(AlarmManager.RTC_WAKEUP, fin, p);
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, fin, p);
        }
    }

    static void cancelarAlarma(Context c) {
        ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).cancel(pi(c, FIN, 9));
    }

    static void iniciar(Context c, int secs) {
        SharedPreferences.Editor e = sp(c).edit();
        if (secs > 0) e.putInt("secs", secs);
        long fin = System.currentTimeMillis() + (long) (secs > 0 ? secs : sp(c).getInt("secs", 90)) * 1000L;
        e.putLong("fin", fin).putBoolean("activo", true).apply();
        NotificationManagerCompat.from(c).cancel(ID_FIN);
        programar(c, fin);
        mostrar(c);
    }

    static void sumar(Context c, int s) {
        long fin = Math.max(sp(c).getLong("fin", 0), System.currentTimeMillis()) + s * 1000L;
        sp(c).edit().putLong("fin", fin).apply();
        programar(c, fin);
        mostrar(c);
    }

    static void detener(Context c) {
        sp(c).edit().putLong("fin", 0).apply();
        cancelarAlarma(c);
        mostrar(c);
    }

    static void cerrar(Context c) {
        sp(c).edit().putLong("fin", 0).putBoolean("activo", false).apply();
        cancelarAlarma(c);
        NotificationManagerCompat.from(c).cancel(ID);
    }

    @Override
    public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (a == null) return;
        String p = c.getPackageName();
        if (a.equals(p + START)) iniciar(c, 0);
        else if (a.equals(p + ADD)) sumar(c, 15);
        else if (a.equals(p + STOP)) detener(c);
        else if (a.equals(p + CLOSE)) cerrar(c);
        else if (a.equals(p + FIN)) {
            sp(c).edit().putLong("fin", 0).apply();
            canales(c);
            boolean aud = conAudifonos(c) && quiereSonido(c);
            Notification n = new NotificationCompat.Builder(c, aud ? CH_FIN_VIB : CH_FIN)
                    .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                    .setContentTitle("¡Descanso terminado! 💪")
                    .setContentText("Vamos con la siguiente serie")
                    .setPriority(NotificationCompat.PRIORITY_MAX)
                    .setCategory(NotificationCompat.CATEGORY_ALARM)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setVibrate(new long[]{0, 400, 200, 400, 200, 700})
                    .setSound(aud ? null : RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM))
                    .setAutoCancel(true)
                    .setTimeoutAfter(60000)
                    .setContentIntent(abrir(c))
                    .build();
            notificar(c, ID_FIN, n);
            mostrar(c);
            // Con la app abierta la campana ya la toca la pantalla
            if (aud && !MainActivity.visible) campana(c);
        }
    }
}
