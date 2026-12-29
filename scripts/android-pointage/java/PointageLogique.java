package be.lespetitesfees.pointeuse;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Iterator;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Mêmes règles que modules/pointage-actions.js (à garder identiques) : pause, reprise, fin, format Firestore. */
final class PointageLogique {
    private PointageLogique() {}

    private static SimpleDateFormat format(String modele) {
        SimpleDateFormat f = new SimpleDateFormat(modele, Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("UTC"));
        return f;
    }

    /** Même écriture que toISOString() en JavaScript. */
    static String iso(long ms) {
        return format("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'").format(new Date(ms));
    }

    static long ms(String iso) {
        try {
            return format(iso.contains(".") ? "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'" : "yyyy-MM-dd'T'HH:mm:ss'Z'").parse(iso).getTime();
        } catch (ParseException e) {
            throw new IllegalArgumentException(e);
        }
    }

    static String texte(JSONObject o, String cle) {
        return o == null || o.isNull(cle) ? "" : o.optString(cle);
    }

    static boolean termine(JSONObject p) { return !texte(p, "endTime").isEmpty(); }
    static boolean enPause(JSONObject p) { return "paused".equals(p.optString("status")); }

    static JSONArray pauses(JSONObject p) {
        JSONArray a = p.optJSONArray("pauses");
        return a == null ? new JSONArray() : a;
    }

    static JSONObject dernierePause(JSONObject p) {
        JSONArray a = pauses(p);
        return a.length() == 0 ? null : a.optJSONObject(a.length() - 1);
    }

    private static long dureePauses(JSONObject p) {
        long total = 0;
        JSONArray a = pauses(p);
        for (int i = 0; i < a.length(); i++) {
            JSONObject x = a.optJSONObject(i);
            if (!texte(x, "end").isEmpty()) total += ms(texte(x, "end")) - ms(texte(x, "start"));
        }
        return total;
    }

    /** Applique une action au pointage. Renvoie false si elle ne change rien (déjà prise en compte, pointage clos). */
    static boolean appliquer(JSONObject p, JSONObject action) throws JSONException {
        if (termine(p)) return false;
        String type = action.getString("type");
        String at = action.getString("at");
        JSONObject derniere = dernierePause(p);
        String changement = derniere == null ? texte(p, "timestamp")
            : texte(derniere, "end").isEmpty() ? texte(derniere, "start") : texte(derniere, "end");
        if (ms(at) <= ms(changement)) return false;
        boolean enPause = enPause(p);

        if (type.equals("pause")) {
            if (enPause) return false;
            JSONArray pauses = pauses(p);
            pauses.put(new JSONObject().put("start", at).put("end", JSONObject.NULL));
            p.put("pauses", pauses).put("status", "paused");
            return true;
        }
        if (type.equals("reprendre") && !enPause) return false;
        if (enPause && derniere != null && texte(derniere, "end").isEmpty()) derniere.put("end", at);
        if (type.equals("reprendre")) {
            p.put("status", "running");
            return true;
        }
        if (type.equals("terminer")) {
            p.put("status", "completed").put("endTime", at).put("pauseDurationMs", dureePauses(p)).put("notes", texte(p, "notes"));
            return true;
        }
        return false;
    }

    static boolean appliquerTout(JSONObject p, JSONArray actions) throws JSONException {
        boolean change = false;
        for (int i = 0; actions != null && i < actions.length(); i++) change |= appliquer(p, actions.getJSONObject(i));
        return change;
    }

    static long travailMs(JSONObject p, long maintenant) {
        JSONObject derniere = dernierePause(p);
        long fin = termine(p) ? ms(texte(p, "endTime"))
            : enPause(p) && derniere != null ? ms(texte(derniere, "start")) : maintenant;
        return Math.max(0, fin - ms(texte(p, "timestamp")) - dureePauses(p));
    }

    static String duree(long ms) {
        long minutes = ms / 60000;
        return minutes < 60 ? minutes + " min" : String.format(Locale.FRANCE, "%d h %02d", minutes / 60, minutes % 60);
    }

    static JSONObject champsModifies(JSONObject p) throws JSONException {
        JSONObject champs = new JSONObject().put("status", p.optString("status", "running")).put("pauses", pauses(p));
        if (termine(p)) {
            champs.put("endTime", texte(p, "endTime")).put("pauseDurationMs", p.optLong("pauseDurationMs")).put("notes", texte(p, "notes"));
        }
        return champs;
    }

    // --- Format de l'API Firestore ---
    static JSONObject encoder(Object v) throws JSONException {
        JSONObject r = new JSONObject();
        if (v == null || v == JSONObject.NULL) return r.put("nullValue", JSONObject.NULL);
        if (v instanceof Number) return r.put("integerValue", String.valueOf(((Number) v).longValue()));
        if (v instanceof JSONArray) {
            JSONArray valeurs = new JSONArray();
            for (int i = 0; i < ((JSONArray) v).length(); i++) valeurs.put(encoder(((JSONArray) v).get(i)));
            return r.put("arrayValue", new JSONObject().put("values", valeurs));
        }
        if (v instanceof JSONObject) return r.put("mapValue", new JSONObject().put("fields", encoderChamps((JSONObject) v)));
        return r.put("stringValue", String.valueOf(v));
    }

    static JSONObject encoderChamps(JSONObject o) throws JSONException {
        JSONObject champs = new JSONObject();
        for (Iterator<String> it = o.keys(); it.hasNext(); ) {
            String cle = it.next();
            champs.put(cle, encoder(o.get(cle)));
        }
        return champs;
    }

    static Object decoder(JSONObject v) throws JSONException {
        if (v.has("stringValue")) return v.getString("stringValue");
        if (v.has("integerValue")) return Long.parseLong(v.getString("integerValue"));
        if (v.has("arrayValue")) {
            JSONArray r = new JSONArray();
            JSONArray valeurs = v.getJSONObject("arrayValue").optJSONArray("values");
            for (int i = 0; valeurs != null && i < valeurs.length(); i++) r.put(decoder(valeurs.getJSONObject(i)));
            return r;
        }
        if (v.has("mapValue")) return decoderChamps(v.getJSONObject("mapValue").optJSONObject("fields"));
        return JSONObject.NULL;
    }

    static JSONObject decoderChamps(JSONObject champs) throws JSONException {
        JSONObject r = new JSONObject();
        if (champs == null) return r;
        for (Iterator<String> it = champs.keys(); it.hasNext(); ) {
            String cle = it.next();
            r.put(cle, decoder(champs.getJSONObject(cle)));
        }
        return r;
    }
}
