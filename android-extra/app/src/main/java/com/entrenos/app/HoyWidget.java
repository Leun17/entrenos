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

public class HoyWidget extends AppWidgetProvider {
    public static void refrescar(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : m.getAppWidgetIds(new ComponentName(c, HoyWidget.class))) pintar(c, m, id);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) pintar(c, m, id);
    }

    static PendingIntent link(Context c, String url, int rq) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url), c, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, rq, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void pintar(Context c, AppWidgetManager m, int id) {
        JSONObject o = NutriWidget.leer(c);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_hoy);
        v.setTextViewText(R.id.h_rn, "🔥 " + o.optInt("rn") + (o.optInt("rn") == 1 ? " día" : " días"));
        v.setTextViewText(R.id.h_rg, "🏋️ " + o.optInt("rg") + (o.optInt("rg") == 1 ? " semana" : " semanas"));
        String nom = o.optString("rutNom", "");
        long rid = o.optLong("rutId", 0);
        v.setTextViewText(R.id.h_rut, nom.isEmpty() ? "Abre la app para ver tu rutina" : nom);
        v.setTextViewText(R.id.h_pct, nom.isEmpty() ? "" : o.optInt("rutPct") + "% recuperado");
        v.setOnClickPendingIntent(R.id.h_root, link(c, "entrenos://inicio", 30));
        v.setOnClickPendingIntent(R.id.h_btn, link(c, rid > 0 ? "entrenos://entreno/" + rid : "entrenos://inicio", 31));
        m.updateAppWidget(id, v);
    }
}
