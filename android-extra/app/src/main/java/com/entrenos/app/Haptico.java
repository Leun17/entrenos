package com.entrenos.app;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Vibraciones finas: toques cortos y nítidos en lugar del zumbido largo del navegador. */
@CapacitorPlugin(name = "Haptico")
public class Haptico extends Plugin {

    private Vibrator vib() {
        if (Build.VERSION.SDK_INT >= 31) {
            android.os.VibratorManager vm = (android.os.VibratorManager) getContext().getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            return vm != null ? vm.getDefaultVibrator() : null;
        }
        return (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
    }

    private VibrationEffect predef(int id, long ms, int amp) {
        if (Build.VERSION.SDK_INT >= 29) return VibrationEffect.createPredefined(id);
        return VibrationEffect.createOneShot(ms, amp);
    }

    private VibrationEffect onda(long[] t, int[] a) {
        return VibrationEffect.createWaveform(t, a, -1);
    }

    @PluginMethod
    public void h(PluginCall call) {
        String t = call.getString("t", "tick");
        try {
            Vibrator v = vib();
            if (v == null || !v.hasVibrator()) { call.resolve(); return; }
            if (Build.VERSION.SDK_INT < 26) {
                long ms = "tick".equals(t) ? 8 : "ok".equals(t) ? 20 : "error".equals(t) ? 60 : 120;
                v.vibrate(ms);
                call.resolve();
                return;
            }
            VibrationEffect e;
            switch (t) {
                case "tick":  e = predef(VibrationEffect.EFFECT_TICK, 8, 60); break;
                case "ok":    e = predef(VibrationEffect.EFFECT_CLICK, 18, 140); break;
                case "fuerte":e = predef(VibrationEffect.EFFECT_HEAVY_CLICK, 30, 255); break;
                case "doble": e = predef(VibrationEffect.EFFECT_DOUBLE_CLICK, 40, 180); break;
                case "error": e = onda(new long[]{0, 30, 60, 30}, new int[]{0, 200, 0, 200}); break;
                case "pr":    e = onda(new long[]{0, 25, 50, 25, 50, 90}, new int[]{0, 120, 0, 180, 0, 255}); break;
                case "nivel": e = onda(new long[]{0, 20, 40, 20, 40, 20, 40, 160}, new int[]{0, 90, 0, 140, 0, 200, 0, 255}); break;
                case "fin":   e = onda(new long[]{0, 200, 100, 200}, new int[]{0, 255, 0, 255}); break;
                default:      e = predef(VibrationEffect.EFFECT_TICK, 8, 60);
            }
            v.vibrate(e);
        } catch (Exception ignored) { }
        call.resolve();
    }
}
