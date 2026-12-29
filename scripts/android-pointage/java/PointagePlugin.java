package be.lespetitesfees.pointeuse;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.lang.ref.WeakReference;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Lien entre le site (modules/pointage-actif.js) et la notification / le widget. */
@CapacitorPlugin(name = "Pointage", permissions = @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS }))
public class PointagePlugin extends Plugin {
    static final String TERMINER = "pointage.terminer";
    private static WeakReference<PointagePlugin> actif = new WeakReference<>(null);
    private boolean terminer; // « Terminer » touché alors qu'il faut passer par l'appli

    @Override
    public void load() {
        actif = new WeakReference<>(this);
        lireIntent(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        lireIntent(intent);
        if (terminer) prevenir();
    }

    private void lireIntent(Intent intent) {
        // Appli rouverte depuis les applis récentes : Android redonne l'ancien intent, déjà traité
        if (intent == null || (intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        if (intent.getBooleanExtra(TERMINER, false)) {
            terminer = true;
            intent.removeExtra(TERMINER);
        }
    }

    /** Un bouton a été touché : la page ouverte se met à jour. */
    static void prevenir() {
        PointagePlugin p = actif.get();
        if (p != null) p.notifyListeners("changement", new JSObject());
    }

    @PluginMethod
    public void publier(PluginCall call) {
        JSObject session = call.getObject("session");
        JSObject base = call.getObject("base");
        if (session == null || base == null) { call.reject("Pointage manquant"); return; }
        PointageMemoire.modifier(getContext(), ancien -> {
            boolean meme = ancien != null && !ancien.isNull("base")
                && ancien.getJSONObject("base").optString("docId").equals(base.optString("docId"));
            JSONArray actions = meme ? ancien.optJSONArray("actions") : null;
            return new JSONObject().put("session", session).put("base", base).put("direct", call.getBoolean("direct", false))
                .put("actions", actions == null ? new JSONArray() : actions).put("confirmer", false).put("modifie", false);
        });
        PointageAffichage.actualiser(getContext());
        // Android 13+ : autorisation demandée une seule fois, au premier pointage
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") == PermissionState.PROMPT
            && !reglages().getBoolean("demande", false)) {
            reglages().edit().putBoolean("demande", true).apply();
            requestPermissionForAlias("notifications", call, "autorisationRecue");
            return;
        }
        call.resolve();
    }

    private android.content.SharedPreferences reglages() {
        return getContext().getSharedPreferences("pointage", Context.MODE_PRIVATE);
    }

    @PermissionCallback
    private void autorisationRecue(PluginCall call) {
        PointageAffichage.actualiser(getContext());
        call.resolve();
    }

    @PluginMethod
    public void lire(PluginCall call) throws JSONException {
        JSONObject etat = PointageMemoire.lire(getContext());
        JSObject copie = etat == null ? new JSObject() : JSObject.fromJSONObject(etat);
        copie.remove("session");
        copie.put("terminer", terminer);
        terminer = false;
        call.resolve(new JSObject().put("etat", copie));
    }

    /** Actions reprises par la page : elles n'ont plus à être envoyées d'ici. */
    @PluginMethod
    public void retirer(PluginCall call) {
        JSArray dates = call.getArray("dates");
        PointageMemoire.modifier(getContext(), etat -> etat == null ? null
            : etat.put("modifie", false).put("actions", PointageMemoire.sans(etat.optJSONArray("actions"), dates)));
        call.resolve();
    }

    @PluginMethod
    public void effacer(PluginCall call) {
        PointageMemoire.modifier(getContext(), etat -> null);
        PointageAffichage.actualiser(getContext());
        call.resolve();
    }
}
