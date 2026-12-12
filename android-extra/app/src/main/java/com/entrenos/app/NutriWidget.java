package com.entrenos.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class NutriWidget extends AppWidgetProvider {
    static final String ADD_WATER = "com.entrenos.app.ADD_WATER";
    static final String TOGGLE_CREA = "com.entrenos.app.TOGGLE_CREA";
    static final String PREFS = "entrenos_widget";

    static String hoy() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); }

    static JSONObject leer(Context c) {
        try {
            String s = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("data", null);
            return s == null ? new JSONObject() : new JSONObject(s);
        } catch (Exception e) { return new JSONObject(); }
    }

    static void guardar(Context c, JSONObject o) {
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("data", o.toString()).apply();
    }

    static String token(Context c) {
        android.content.SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String t = sp.getString("tok", null);
        if (t == null) {
            t = java.util.UUID.randomUUID().toString();
            sp.edit().putString("tok", t).apply();
        }
        return t;
    }

    static JSONObject nuevoDia(JSONObject o) {
        try {
            o.put("fecha", hoy()); o.put("kcal", 0); o.put("p", 0); o.put("c", 0); o.put("g", 0);
            o.put("agua", 0); o.put("crea", false); o.put("widgetMod", false);
        } catch (Exception ignored) {}
        return o;
    }

    public static void refrescar(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, NutriWidget.class));
        for (int id : ids) pintar(c, m, id);
        NutriSimple.refrescar(c);
        HoyWidget.refrescar(c);
        Widgets.refrescarTodos(c);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) pintar(c, m, id);
    }

    @Override
    public void onReceive(Context c, Intent i) {
        super.onReceive(c, i);
        String a = i.getAction();
        if ((ADD_WATER.equals(a) || TOGGLE_CREA.equals(a)) && token(c).equals(i.getStringExtra("tok"))) {
            try {
                JSONObject o = leer(c);
                if (!hoy().equals(o.optString("fecha"))) o = nuevoDia(o);
                if (ADD_WATER.equals(a)) o.put("agua", o.optInt("agua") + 1);
                else o.put("crea", !o.optBoolean("crea"));
                o.put("widgetMod", true);
                guardar(c, o);
            } catch (Exception ignored) {}
            refrescar(c);
        }
    }

    static int pct(double v, double max) { return max <= 0 ? 0 : (int) Math.min(100, Math.round(v / max * 100)); }

    static void macro(RemoteViews v, int txt, int bar, String l, double val, double meta) {
        v.setTextViewText(txt, l + " " + Math.round(val) + "/" + Math.round(meta) + "g");
        v.setProgressBar(bar, 100, pct(val, meta), false);
    }

    static void pintar(Context c, AppWidgetManager m, int id) {
        JSONObject o = leer(c);
        if (!hoy().equals(o.optString("fecha"))) o = nuevoDia(o);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_nutri);
        int kcal = o.optInt("kcal"), meta = o.optInt("meta", 2000);
        boolean pasado = kcal > meta;
        v.setTextViewText(R.id.w_kcal, String.valueOf(Math.abs(meta - kcal)));
        v.setTextViewText(R.id.w_kcal_lbl, (pasado ? "kcal de más" : "kcal restantes") + " · " + kcal + "/" + meta);
        v.setProgressBar(R.id.w_kcal_bar, 100, pct(kcal, meta), false);
        macro(v, R.id.w_p, R.id.w_p_bar, "Prot", o.optDouble("p", 0), o.optDouble("pm", 1));
        macro(v, R.id.w_c, R.id.w_c_bar, "Carb", o.optDouble("c", 0), o.optDouble("cm", 1));
        macro(v, R.id.w_g, R.id.w_g_bar, "Grasa", o.optDouble("g", 0), o.optDouble("gm", 1));
        v.setTextViewText(R.id.w_agua, "💧 " + o.optInt("agua") + "/" + o.optInt("aguaMeta", 8) + " vasos  ＋");
        boolean creaOn = o.optBoolean("creaOn", true);
        v.setViewVisibility(R.id.w_crea, creaOn ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.w_crea, o.optBoolean("crea") ? "💊 Creatina ✓" : "💊 Creatina ○");

        int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        Intent abrir = new Intent(c, MainActivity.class);
        v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(c, 0, abrir, fl));
        Intent agua = new Intent(c, NutriWidget.class).setAction(ADD_WATER).putExtra("tok", token(c));
        v.setOnClickPendingIntent(R.id.w_agua, PendingIntent.getBroadcast(c, 1, agua, fl));
        Intent crea = new Intent(c, NutriWidget.class).setAction(TOGGLE_CREA).putExtra("tok", token(c));
        v.setOnClickPendingIntent(R.id.w_crea, PendingIntent.getBroadcast(c, 2, crea, fl));
        m.updateAppWidget(id, v);
    }
}
