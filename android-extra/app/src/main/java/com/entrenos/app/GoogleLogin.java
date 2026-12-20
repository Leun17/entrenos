package com.entrenos.app;

import android.os.CancellationSignal;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import java.security.MessageDigest;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.annotation.ActivityCallback;
import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInAccount;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.CommonStatusCodes;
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
                    if (e instanceof GetCredentialCancellationException) call.reject("cancelado · " + m);
                    else call.reject(m);
                }
            });
    }

    // Método clásico de Google (el de casi todas las apps). Respaldo para celulares donde el selector nuevo se cancela solo.
    @PluginMethod
    public void entrarClasico(PluginCall call) {
        try {
            GoogleSignInOptions gso = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                .requestIdToken(WEB_CLIENT_ID).requestEmail().requestProfile().build();
            GoogleSignInClient c = GoogleSignIn.getClient(getActivity(), gso);
            c.signOut().addOnCompleteListener(t -> startActivityForResult(call, c.getSignInIntent(), "resultadoClasico"));
        } catch (Exception e) { call.reject("Clásico: " + e.getMessage()); }
    }

    @ActivityCallback
    private void resultadoClasico(PluginCall call, ActivityResult r) {
        if (call == null) return;
        try {
            GoogleSignInAccount a = GoogleSignIn.getSignedInAccountFromIntent(r.getData()).getResult(ApiException.class);
            if (a == null || a.getIdToken() == null) { call.reject("Google no regresó la cuenta"); return; }
            JSObject o = new JSObject();
            o.put("idToken", a.getIdToken());
            o.put("nombre", a.getDisplayName());
            o.put("email", a.getEmail());
            call.resolve(o);
        } catch (ApiException e) {
            int c = e.getStatusCode();
            if (c == 12501) call.reject("cancelado");
            else call.reject("Google (método clásico) código " + c + " · " + CommonStatusCodes.getStatusCodeString(c) + (c == 10 ? " · revisa el SHA-1 y el ID de cliente en Firebase · esta app: " + huellaSha1() : ""));
        } catch (Exception e) { call.reject("Clásico: " + e.getMessage()); }
    }

    // Huella SHA-1 con la que está firmada ESTA instalación (para registrarla en Firebase si Google da código 10)
    private String huellaSha1() {
        try {
            PackageManager pm = getContext().getPackageManager();
            String pkg = getContext().getPackageName();
            Signature[] firmas;
            if (android.os.Build.VERSION.SDK_INT >= 28) {
                PackageInfo pi = pm.getPackageInfo(pkg, PackageManager.GET_SIGNING_CERTIFICATES);
                firmas = pi.signingInfo.hasMultipleSigners() ? pi.signingInfo.getApkContentsSigners() : pi.signingInfo.getSigningCertificateHistory();
            } else {
                firmas = pm.getPackageInfo(pkg, PackageManager.GET_SIGNATURES).signatures;
            }
            StringBuilder todas = new StringBuilder();
            for (Signature f : firmas) {
                byte[] d = MessageDigest.getInstance("SHA-1").digest(f.toByteArray());
                StringBuilder h = new StringBuilder();
                for (int i = 0; i < d.length; i++) { if (i > 0) h.append(':'); h.append(String.format("%02X", d[i])); }
                if (todas.length() > 0) todas.append(" / ");
                todas.append(h);
            }
            return pkg + " · SHA-1 " + todas;
        } catch (Exception e) { return "huella no disponible"; }
    }

    @PluginMethod
    public void huella(PluginCall call) { JSObject o = new JSObject(); o.put("huella", huellaSha1()); call.resolve(o); }

    @PluginMethod
    public void salir(PluginCall call) {
        CredentialManager.create(getContext()).clearCredentialStateAsync(new ClearCredentialStateRequest(), new CancellationSignal(),
            ContextCompat.getMainExecutor(getContext()), new CredentialManagerCallback<Void, ClearCredentialException>() {
                @Override public void onResult(Void v) { call.resolve(); }
                @Override public void onError(ClearCredentialException e) { call.resolve(); }
            });
    }
}
