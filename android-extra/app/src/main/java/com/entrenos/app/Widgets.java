package com.entrenos.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;
import org.json.JSONObject;
import java.text.NumberFormat;
import java.util.Calendar;
import java.util.Locale;

public class Widgets {
    static String n(double v) { return NumberFormat.getIntegerInstance(Locale.US).format(Math.round(v)); }
    static int pct(double v, double m) { return m <= 0 ? 0 : (int) Math.min(100, Math.round(v / m * 100)); }

    static PendingIntent link(Context c, String url, int rq) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url), c, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, rq, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static JSONObject datos(Context c) {
        JSONObject o = NutriWidget.leer(c);
        if (!NutriWidget.hoy().equals(o.optString("fecha"))) o = NutriWidget.nuevoDia(o);
        return o;
    }

    static void refrescar(Context c, Class<?> cls) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, cls));
        if (ids.length == 0) return;
        Intent i = new Intent(c, cls).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE).putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
        c.sendBroadcast(i);
    }

    public static void refrescarTodos(Context c) {
        refrescar(c, RachaWidget.class);
        refrescar(c, ComidaWidget.class);
        refrescar(c, MacrosWidget.class);
        refrescar(c, AtajosWidget.class);
    }

    public static class RachaWidget extends AppWidgetProvider {
        @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
            JSONObject o = datos(c); int r = o.optInt("rn");
            for (int id : ids) {
                RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_racha);
                v.setTextViewText(R.id.r_num, String.valueOf(r));
                v.setFloat(R.id.r_fuego, "setAlpha", r > 0 ? 1f : 0.35f);
                v.setTextViewText(R.id.r_sub, r > 0 ? (r == 1 ? "día cumpliendo tu meta" : "días cumpliendo tu meta") : "Sin racha todavía");
                v.setTextViewText(R.id.r_btn, r > 0 ? "¡Sigue así! 💪" : "Empezar racha");
                v.setInt(R.id.r_btn, "setBackgroundResource", r > 0 ? R.drawable.pill_naranja : R.drawable.pill_gris);
                v.setTextColor(R.id.r_btn, r > 0 ? 0xFF1A1000 : 0xFFFFFFFF);
                v.setOnClickPendingIntent(R.id.r_root, link(c, "entrenos://logros", 40));
                v.setOnClickPendingIntent(R.id.r_btn, link(c, r > 0 ? "entrenos://logros" : "entrenos://comida", 41));
                m.updateAppWidget(id, v);
            }
        }
    }

    static String proximaComida() {
        int h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
        return h < 11 ? "Desayuno" : h < 16 ? "Comida" : h < 21 ? "Cena" : "Snacks";
    }

    public static class ComidaWidget extends AppWidgetProvider {
        @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
            JSONObject o = datos(c); String cm = proximaComida();
            String em = cm.equals("Desayuno") ? " 🍳" : cm.equals("Comida") ? " 🍽️" : cm.equals("Cena") ? " 🌙" : " 🍎";
            double kr = o.optDouble("meta", 2000) - o.optDouble("kcal", 0), pr = o.optDouble("pm", 0) - o.optDouble("p", 0);
            for (int id : ids) {
                RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_comida);
                v.setTextViewText(R.id.c_nom, cm + em);
                v.setTextViewText(R.id.c_txt, kr > 0 ? "Te quedan " + n(kr) + " kcal" + (pr > 0 ? " y " + n(pr) + " g de proteína" : "") : "Ya llegaste a tu meta de hoy 🎉");
                v.setOnClickPendingIntent(R.id.c_root, link(c, "entrenos://inicio", 50));
                v.setOnClickPendingIntent(R.id.c_btn, link(c, "entrenos://comida/" + cm, 51));
                m.updateAppWidget(id, v);
            }
        }
    }

    public static class MacrosWidget extends AppWidgetProvider {
        @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
            JSONObject o = datos(c);
            for (int id : ids) {
                RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_macros);
                v.setTextViewText(R.id.m_k, n(o.optDouble("kcal")) + "/" + n(o.optDouble("meta", 2000)));
                v.setProgressBar(R.id.m_kb, 100, pct(o.optDouble("kcal"), o.optDouble("meta", 2000)), false);
                v.setTextViewText(R.id.m_p, n(o.optDouble("p")) + "/" + n(o.optDouble("pm")));
                v.setProgressBar(R.id.m_pb, 100, pct(o.optDouble("p"), o.optDouble("pm")), false);
                v.setTextViewText(R.id.m_c, n(o.optDouble("c")) + "/" + n(o.optDouble("cm")));
                v.setProgressBar(R.id.m_cb, 100, pct(o.optDouble("c"), o.optDouble("cm")), false);
                v.setTextViewText(R.id.m_g, n(o.optDouble("g")) + "/" + n(o.optDouble("gm")));
                v.setProgressBar(R.id.m_gb, 100, pct(o.optDouble("g"), o.optDouble("gm")), false);
                v.setOnClickPendingIntent(R.id.m_root, link(c, "entrenos://inicio", 60));
                m.updateAppWidget(id, v);
            }
        }
    }

    public static class AtajosWidget extends AppWidgetProvider {
        @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
            JSONObject o = datos(c);
            for (int id : ids) {
                RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_atajos);
                v.setTextViewText(R.id.a_agua, "💧\n+1 vaso · " + o.optInt("agua") + "/" + o.optInt("aguaMeta", 8));
                v.setOnClickPendingIntent(R.id.a_coach, link(c, "entrenos://coach", 70));
                v.setOnClickPendingIntent(R.id.a_foto, link(c, "entrenos://foto", 71));
                v.setOnClickPendingIntent(R.id.a_voz, link(c, "entrenos://voz", 72));
                Intent ag = new Intent(c, NutriWidget.class).setAction(NutriWidget.ADD_WATER).putExtra("tok", NutriWidget.token(c));
                v.setOnClickPendingIntent(R.id.a_agua, PendingIntent.getBroadcast(c, 73, ag, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
                v.setOnClickPendingIntent(R.id.a_esc, link(c, "entrenos://escanear", 74));
                v.setOnClickPendingIntent(R.id.a_ent, link(c, "entrenos://entreno", 75));
                m.updateAppWidget(id, v);
            }
        }
    }
}
