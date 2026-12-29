package be.lespetitesfees.pointeuse;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import org.json.JSONArray;
import org.json.JSONObject;

/** Boutons de la notification et du widget ; réaffiche aussi le pointage après un redémarrage du téléphone. */
public class PointageRecepteur extends BroadcastReceiver {
    static final String PREFIXE = "be.lespetitesfees.pointeuse.";
    static final String PAUSE = PREFIXE + "pause";
    static final String REPRENDRE = PREFIXE + "reprendre";
    static final String TERMINER = PREFIXE + "demander-fin";
    static final String ANNULER = PREFIXE + "annuler";
    static final String CONFIRMER = PREFIXE + "terminer";

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = String.valueOf(intent.getAction());
        String at = PointageLogique.iso(System.currentTimeMillis());
        boolean enregistrer = action.equals(PAUSE) || action.equals(REPRENDRE) || action.equals(CONFIRMER);
        if (action.startsWith(PREFIXE)) {
            PointageMemoire.modifier(context, etat -> {
                if (etat == null) return null;
                etat.put("confirmer", action.equals(TERMINER)); // un appui par erreur ne termine rien
                if (enregistrer) {
                    JSONArray actions = etat.optJSONArray("actions");
                    if (actions == null) actions = new JSONArray();
                    actions.put(new JSONObject().put("type", action.substring(PREFIXE.length())).put("at", at));
                    etat.put("actions", actions).put("modifie", true);
                }
                return etat;
            });
        }
        PointageAffichage.actualiser(context);
        if (enregistrer || !action.startsWith(PREFIXE)) PointageEnvoi.programmer(context);
        if (enregistrer) PointagePlugin.prevenir();
    }
}
