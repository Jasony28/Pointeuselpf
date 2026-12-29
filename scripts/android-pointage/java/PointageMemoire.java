package be.lespetitesfees.pointeuse;

import android.content.Context;
import android.util.AtomicFile;
import android.util.Log;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * État gardé sur le téléphone, le même que dans modules/pointage-actions.js :
 * { session, base, direct, actions, confirmer, modifie }.
 * Rangé hors des sauvegardes Google (il contient la session de la personne).
 */
final class PointageMemoire {
    static final String TAG = "Pointage";

    interface Modification { JSONObject appliquer(JSONObject etat) throws JSONException; }

    private PointageMemoire() {}

    private static AtomicFile fichier(Context c) {
        return new AtomicFile(new File(c.getNoBackupFilesDir(), "pointage.json"));
    }

    static synchronized JSONObject lire(Context c) {
        try {
            return new JSONObject(new String(fichier(c).readFully(), StandardCharsets.UTF_8));
        } catch (IOException | JSONException e) {
            return null; // aucun pointage
        }
    }

    /** Lit puis remplace l'état d'un seul bloc ; renvoyer null efface tout. */
    static synchronized JSONObject modifier(Context c, Modification m) {
        AtomicFile f = fichier(c);
        FileOutputStream sortie = null;
        try {
            JSONObject suivant = m.appliquer(lire(c));
            if (suivant == null) { f.delete(); return null; }
            sortie = f.startWrite();
            sortie.write(suivant.toString().getBytes(StandardCharsets.UTF_8));
            f.finishWrite(sortie);
            return suivant;
        } catch (IOException | JSONException e) {
            if (sortie != null) f.failWrite(sortie);
            Log.e(TAG, "État non enregistré", e);
            return lire(c);
        }
    }

    /** Pointage tel qu'il est maintenant, actions en attente comprises. null : aucun pointage en cours. */
    static JSONObject pointage(JSONObject etat) {
        try {
            if (etat == null || etat.isNull("base")) return null;
            JSONObject p = new JSONObject(etat.getJSONObject("base").toString());
            PointageLogique.appliquerTout(p, etat.optJSONArray("actions"));
            return PointageLogique.termine(p) ? null : p;
        } catch (JSONException | IllegalArgumentException e) {
            Log.e(TAG, "Pointage illisible", e);
            return null;
        }
    }

    /** Actions restantes une fois celles de « dates » enregistrées. */
    static JSONArray sans(JSONArray actions, JSONArray dates) {
        JSONArray reste = new JSONArray();
        for (int i = 0; actions != null && i < actions.length(); i++) {
            JSONObject a = actions.optJSONObject(i);
            boolean envoyee = false;
            for (int j = 0; dates != null && j < dates.length(); j++) envoyee |= a.optString("at").equals(dates.optString(j));
            if (!envoyee) reste.put(a);
        }
        return reste;
    }
}
