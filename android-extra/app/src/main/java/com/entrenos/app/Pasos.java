package com.entrenos.app;

import android.Manifest;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.google.android.gms.common.ConnectionResult;
import com.google.android.gms.common.GoogleApiAvailability;
import com.google.android.gms.fitness.FitnessLocal;
import com.google.android.gms.fitness.LocalRecordingClient;
import com.google.android.gms.fitness.data.LocalBucket;
import com.google.android.gms.fitness.data.LocalDataPoint;
import com.google.android.gms.fitness.data.LocalDataSet;
import com.google.android.gms.fitness.data.LocalDataType;
import com.google.android.gms.fitness.data.LocalField;
import com.google.android.gms.fitness.request.LocalDataReadRequest;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.TimeUnit;

/**
 * Pasos del día con el sensor del celular (Recording API de Google Play Services).
 * Todo se queda en el teléfono: no usa cuenta ni internet, y sigue contando con la app cerrada.
 */
@CapacitorPlugin(name = "Pasos", permissions = { @Permission(alias = "actividad", strings = { "android.permission.ACTIVITY_RECOGNITION" }) })
public class Pasos extends Plugin {

    private boolean permiso() {
        return Build.VERSION.SDK_INT < 29 || getPermissionState("actividad") == PermissionState.GRANTED;
    }

    private boolean disponible() {
        return GoogleApiAvailability.getInstance().isGooglePlayServicesAvailable(getContext(), LocalRecordingClient.LOCAL_RECORDING_CLIENT_MIN_VERSION_CODE) == ConnectionResult.SUCCESS
            && getContext().getPackageManager().hasSystemFeature("android.hardware.sensor.stepcounter");
    }

    @PluginMethod
    public void estado(PluginCall call) {
        JSObject r = new JSObject();
        r.put("disponible", disponible());
        r.put("permiso", permiso());
        call.resolve(r);
    }

    @PluginMethod
    public void activar(PluginCall call) {
        if (!disponible()) { call.reject("no_disponible"); return; }
        if (permiso()) suscribir(call);
        else requestPermissionForAlias("actividad", call, "trasPermiso");
    }

    @PermissionCallback
    private void trasPermiso(PluginCall call) {
        if (permiso()) suscribir(call);
        else call.reject("sin_permiso");
    }

    private void suscribir(PluginCall call) {
        FitnessLocal.getLocalRecordingClient(getContext()).subscribe(LocalDataType.TYPE_STEP_COUNT_DELTA)
            .addOnSuccessListener(v -> call.resolve())
            .addOnFailureListener(e -> call.reject("fallo"));
    }

    @PluginMethod
    public void parar(PluginCall call) {
        FitnessLocal.getLocalRecordingClient(getContext()).unsubscribe(LocalDataType.TYPE_STEP_COUNT_DELTA)
            .addOnSuccessListener(v -> call.resolve())
            .addOnFailureListener(e -> call.reject("fallo"));
    }

    /** Pasos por día de los últimos 8 días, contando cada día desde la medianoche local. */
    @PluginMethod
    public void leer(PluginCall call) {
        if (!permiso()) { call.reject("sin_permiso"); return; }
        Calendar c = Calendar.getInstance();
        long fin = c.getTimeInMillis() / 1000;
        c.set(Calendar.HOUR_OF_DAY, 0); c.set(Calendar.MINUTE, 0); c.set(Calendar.SECOND, 0); c.set(Calendar.MILLISECOND, 0);
        c.add(Calendar.DAY_OF_YEAR, -7);
        long ini = c.getTimeInMillis() / 1000;
        LocalDataReadRequest q = new LocalDataReadRequest.Builder()
            .aggregate(LocalDataType.TYPE_STEP_COUNT_DELTA)
            .bucketByTime(1, TimeUnit.HOURS)
            .setTimeRange(ini, fin, TimeUnit.SECONDS)
            .build();
        FitnessLocal.getLocalRecordingClient(getContext()).readData(q)
            .addOnSuccessListener(res -> {
                SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
                JSObject dias = new JSObject();
                for (LocalBucket b : res.getBuckets()) {
                    String d = f.format(new Date(b.getStartTime(TimeUnit.MILLISECONDS)));
                    int n = dias.optInt(d, 0);
                    for (LocalDataSet s : b.getDataSets())
                        for (LocalDataPoint p : s.getDataPoints()) n += p.getValue(LocalField.FIELD_STEPS).asInt();
                    dias.put(d, n);
                }
                JSObject r = new JSObject();
                r.put("dias", dias);
                call.resolve(r);
            })
            .addOnFailureListener(e -> call.reject("fallo"));
    }
}
