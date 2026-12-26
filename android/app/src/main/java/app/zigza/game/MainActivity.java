package app.zigza.game;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // El tamaño de letra del sistema agrandaba los textos sin agrandar fichas ni cajas y descuadraba el juego
        getBridge().getWebView().getSettings().setTextZoom(100);
    }
}
