package com.entrenos.app;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.appcheck.FirebaseAppCheck;
import com.google.firebase.appcheck.playintegrity.PlayIntegrityAppCheckProviderFactory;

/** Firebase App Check con Play Integrity: demuestra que la petición viene de Repzo instalada desde Google Play. */
@CapacitorPlugin(name = "AppCheck")
public class AppCheck extends Plugin {
    private static boolean listo = false;

    private synchronized void iniciar(String apiKey, String appId, String proj) {
        if (listo) return;
        FirebaseApp app;
        try {
            app = FirebaseApp.getInstance();
        } catch (IllegalStateException e) {
            FirebaseOptions op = new FirebaseOptions.Builder().setApiKey(apiKey).setApplicationId(appId).setProjectId(proj).build();
            app = FirebaseApp.initializeApp(getContext(), op);
        }
        FirebaseAppCheck.getInstance(app).installAppCheckProviderFactory(PlayIntegrityAppCheckProviderFactory.getInstance());
        listo = true;
    }

    @PluginMethod
    public void token(PluginCall call) {
        try {
            iniciar(call.getString("apiKey", ""), call.getString("appId", ""), call.getString("proj", ""));
            FirebaseAppCheck.getInstance().getAppCheckToken(false)
                .addOnSuccessListener(t -> {
                    JSObject r = new JSObject();
                    r.put("token", t.getToken());
                    r.put("exp", t.getExpireTimeMillis());
                    call.resolve(r);
                })
                .addOnFailureListener(e -> call.reject(String.valueOf(e.getMessage())));
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }
}
