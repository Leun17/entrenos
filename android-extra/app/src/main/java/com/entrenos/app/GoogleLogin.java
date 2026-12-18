package com.entrenos.app;

import android.os.CancellationSignal;
import androidx.core.content.ContextCompat;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

@CapacitorPlugin(name = "GoogleLogin")
public class GoogleLogin extends Plugin {
    // ID de cliente web (tipo 3) del proyecto Firebase; no es secreto.
    private static final String WEB_CLIENT_ID = "229497000798-r0mo6vf5vk3p6pp51p58e24ai4nld7r9.apps.googleusercontent.com";

    @PluginMethod
    public void entrar(PluginCall call) {
        GetSignInWithGoogleOption op = new GetSignInWithGoogleOption.Builder(WEB_CLIENT_ID).build();
        GetCredentialRequest req = new GetCredentialRequest.Builder().addCredentialOption(op).build();
        CredentialManager cm = CredentialManager.create(getContext());
        cm.getCredentialAsync(getActivity(), req, new CancellationSignal(), ContextCompat.getMainExecutor(getContext()),
            new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                @Override public void onResult(GetCredentialResponse r) {
                    Credential c = r.getCredential();
                    if (c instanceof CustomCredential && GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType())) {
                        try {
                            GoogleIdTokenCredential g = GoogleIdTokenCredential.createFrom(c.getData());
                            JSObject o = new JSObject();
                            o.put("idToken", g.getIdToken());
                            o.put("nombre", g.getDisplayName());
                            o.put("email", g.getId());
                            call.resolve(o);
                        } catch (Exception e) { call.reject("No se pudo leer la cuenta de Google"); }
                    } else call.reject("Tipo de cuenta no soportado");
                }
                @Override public void onError(GetCredentialException e) {
                    String m = e.getClass().getSimpleName() + ": " + e.getType() + " · " + (e.getMessage() != null ? e.getMessage() : "sin mensaje");
                    if (e instanceof GetCredentialCancellationException && e.getMessage() != null && e.getMessage().toLowerCase().contains("cancelled by the user")) call.reject("cancelado");
                    else call.reject(m);
                }
            });
    }

    @PluginMethod
    public void salir(PluginCall call) {
        CredentialManager.create(getContext()).clearCredentialStateAsync(new ClearCredentialStateRequest(), new CancellationSignal(),
            ContextCompat.getMainExecutor(getContext()), new CredentialManagerCallback<Void, ClearCredentialException>() {
                @Override public void onResult(Void v) { call.resolve(); }
                @Override public void onError(ClearCredentialException e) { call.resolve(); }
            });
    }
}
