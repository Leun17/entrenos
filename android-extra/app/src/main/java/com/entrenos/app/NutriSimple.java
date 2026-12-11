package com.entrenos.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PathMeasure;
import android.graphics.Shader;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.style.ForegroundColorSpan;
import android.widget.RemoteViews;
import org.json.JSONObject;
import java.text.NumberFormat;
import java.util.Locale;

public class NutriSimple extends AppWidgetProvider {

    public static void refrescar(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : m.getAppWidgetIds(new ComponentName(c, NutriSimple.class))) pintar(c, m, id);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) pintar(c, m, id);
    }

    static String n(double v) { return NumberFormat.getIntegerInstance(Locale.US).format(Math.round(v)); }

    static CharSequence macro(String letra, double v, double meta) {
        SpannableStringBuilder sb = new SpannableStringBuilder();
        sb.append(letra);
        sb.setSpan(new ForegroundColorSpan(0xFF8A8F99), 0, sb.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
        sb.append("  ").append(n(v)).append(" / ").append(n(meta)).append(" g");
        return sb;
    }

    static Bitmap arco(float pct) {
        int w = 640, h = 110;
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        Path p = new Path();
        p.moveTo(24, 92);
        p.quadTo(w / 2f, -8, w - 24, 92);
        Paint base = new Paint(Paint.ANTI_ALIAS_FLAG);
        base.setStyle(Paint.Style.STROKE);
        base.setStrokeCap(Paint.Cap.ROUND);
        base.setStrokeWidth(14);
        base.setColor(0xFF3A3D44);
        cv.drawPath(p, base);
        PathMeasure pm = new PathMeasure(p, false);
        float len = pm.getLength();
        float f = Math.max(0, Math.min(1, pct));
        if (f > 0.005f) {
            Path prog = new Path();
            pm.getSegment(0, len * f, prog, true);
            Paint fill = new Paint(base);
            fill.setShader(new LinearGradient(0, 0, w, 0, 0xFF7C5CFF, pct > 1.02f ? 0xFFFF5C7A : 0xFF22D3A6, Shader.TileMode.CLAMP));
            cv.drawPath(prog, fill);
        }
        float[] pos = new float[2];
        pm.getPosTan(len * f, pos, null);
        Paint knob = new Paint(Paint.ANTI_ALIAS_FLAG);
        knob.setColor(Color.WHITE);
        cv.drawCircle(pos[0], pos[1], 13, knob);
        Paint ring = new Paint(Paint.ANTI_ALIAS_FLAG);
        ring.setStyle(Paint.Style.STROKE);
        ring.setStrokeWidth(5);
        ring.setColor(0xFF2A2C31);
        cv.drawCircle(pos[0], pos[1], 13, ring);
        return b;
    }

    static int pct(double v, double m) { return m <= 0 ? 0 : (int) Math.min(100, Math.round(v / m * 100)); }

    static void pintar(Context c, AppWidgetManager m, int id) {
        JSONObject o = NutriWidget.leer(c);
        if (!NutriWidget.hoy().equals(o.optString("fecha"))) o = NutriWidget.nuevoDia(o);
        double kcal = o.optDouble("kcal", 0), meta = o.optDouble("meta", 2000);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_simple);
        v.setTextViewText(R.id.s_kcal, n(kcal) + " / " + n(meta));
        v.setImageViewBitmap(R.id.s_arco, arco((float) (kcal / Math.max(1, meta))));
        double p = o.optDouble("p", 0), pm = o.optDouble("pm", 1), cc = o.optDouble("c", 0), cm = o.optDouble("cm", 1), g = o.optDouble("g", 0), gm = o.optDouble("gm", 1);
        v.setTextViewText(R.id.s_p, macro("P", p, pm));
        v.setTextViewText(R.id.s_c, macro("C", cc, cm));
        v.setTextViewText(R.id.s_g, macro("G", g, gm));
        v.setProgressBar(R.id.s_p_bar, 100, pct(p, pm), false);
        v.setProgressBar(R.id.s_c_bar, 100, pct(cc, cm), false);
        v.setProgressBar(R.id.s_g_bar, 100, pct(g, gm), false);
        Intent abrir = new Intent(c, MainActivity.class);
        v.setOnClickPendingIntent(R.id.s_root, PendingIntent.getActivity(c, 10, abrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        m.updateAppWidget(id, v);
    }
}
