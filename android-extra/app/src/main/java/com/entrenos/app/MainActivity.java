package com.entrenos.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WidgetBridge.class);
        registerPlugin(RestTimer.class);
        registerPlugin(GoogleLogin.class);
        registerPlugin(Haptico.class);
        registerPlugin(AppCheck.class);
        super.onCreate(savedInstanceState);
        // Sin barra de desplazamiento nativa (la línea gris a la derecha)
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().setVerticalScrollBarEnabled(false);
            getBridge().getWebView().setHorizontalScrollBarEnabled(false);
        }
    }
}
