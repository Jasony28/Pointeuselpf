package be.lespetitesfees.pointeuse;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.util.Log;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Envoie à Firestore les appuis faits sans ouvrir l'appli. Android lance ce travail dès qu'il y a du réseau
 * et le relance en cas d'échec. Même déroulé que envoyer() dans modules/pointage-actions.js.
 */
public class PointageEnvoi extends JobService {
    private static final int TRAVAIL = 4211;
    private static final String SITE = "https://jasony28.github.io/";

    static void programmer(Context c) {
        JSONObject etat = PointageMemoire.lire(c);
        JSONArray actions = etat == null ? null : etat.optJSONArray("actions");
        if (actions == null || actions.length() == 0) return;
        JobScheduler js = c.getSystemService(JobScheduler.class);
        if (Build.VERSION.SDK_INT >= 31 && js.schedule(travail(c).setExpedited(true).build()) == JobScheduler.RESULT_SUCCESS) return;
        js.schedule(travail(c).build());
    }

    private static JobInfo.Builder travail(Context c) {
        return new JobInfo.Builder(TRAVAIL, new ComponentName(c, PointageEnvoi.class))
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setBackoffCriteria(15000, JobInfo.BACKOFF_POLICY_LINEAR);
    }

    @Override
    public boolean onStartJob(JobParameters params) {
        new Thread(() -> {
            boolean recommencer = false;
            try {
                envoyer(this);
            } catch (ErreurHttp e) {
                // 4xx : session refusée ou pointage supprimé, l'appli reprendra à sa prochaine ouverture.
                // Exceptions : trop de demandes, ou pointage modifié entre-temps (FAILED_PRECONDITION / ABORTED).
                recommencer = e.code >= 500 || e.code == 408 || e.code == 409 || e.code == 429 || e.getMessage().contains("FAILED_PRECONDITION");
                Log.w(PointageMemoire.TAG, "Envoi refusé", e);
            } catch (IOException e) {
                recommencer = true;
                Log.w(PointageMemoire.TAG, "Envoi en attente du réseau", e);
            } catch (JSONException | RuntimeException e) {
                Log.e(PointageMemoire.TAG, "Envoi impossible", e);
            }
            jobFinished(params, recommencer);
        }, "pointage-envoi").start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return true; // coupé par Android : à relancer
    }

    private static void envoyer(Context c) throws IOException, JSONException {
        JSONObject etat = PointageMemoire.lire(c);
        if (etat == null || etat.isNull("base")) return;
        JSONArray actions = etat.optJSONArray("actions");
        if (actions == null || actions.length() == 0) return;
        JSONObject session = etat.getJSONObject("session");
        String docId = etat.getJSONObject("base").getString("docId");

        JSONObject jeton = appeler("POST", "https://securetoken.googleapis.com/v1/token?key=" + Uri.encode(session.getString("apiKey")), null,
            "application/x-www-form-urlencoded", "grant_type=refresh_token&refresh_token=" + Uri.encode(session.getString("refreshToken")));
        String acces = jeton.getString("id_token");
        String url = "https://firestore.googleapis.com/v1/projects/" + session.getString("projectId")
            + "/databases/(default)/documents/pointages/" + Uri.encode(docId);

        // On repart du pointage du serveur : s'il a été clôturé entre-temps (admin, autre appareil), rien n'est écrasé
        JSONObject distant = appeler("GET", url, acces, null, null);
        JSONObject p = PointageLogique.decoderChamps(distant.optJSONObject("fields"));
        boolean change = PointageLogique.appliquerTout(p, actions);
        JSONObject champs = PointageLogique.champsModifies(p);
        if (change) {
            StringBuilder params = new StringBuilder("?currentDocument.updateTime=" + Uri.encode(distant.getString("updateTime")));
            for (Iterator<String> it = champs.keys(); it.hasNext(); ) params.append("&updateMask.fieldPaths=").append(it.next());
            appeler("PATCH", url + params, acces, "application/json", new JSONObject().put("fields", PointageLogique.encoderChamps(champs)).toString());
        }

        JSONArray envoyees = new JSONArray();
        for (int i = 0; i < actions.length(); i++) envoyees.put(actions.getJSONObject(i).getString("at"));
        PointageMemoire.modifier(c, courant -> {
            if (courant == null || courant.isNull("base") || !courant.getJSONObject("base").optString("docId").equals(docId)) return courant;
            JSONObject base = courant.getJSONObject("base");
            for (Iterator<String> it = champs.keys(); it.hasNext(); ) {
                String cle = it.next();
                base.put(cle, champs.get(cle));
            }
            return courant.put("actions", PointageMemoire.sans(courant.optJSONArray("actions"), envoyees));
        });
        PointageAffichage.actualiser(c);
    }

    private static final class ErreurHttp extends IOException {
        final int code;
        ErreurHttp(int code, String message) { super(code + " " + message); this.code = code; }
    }

    private static JSONObject appeler(String methode, String url, String jeton, String type, String corps) throws IOException, JSONException {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        try {
            h.setRequestMethod(methode);
            h.setConnectTimeout(15000);
            h.setReadTimeout(20000);
            h.setRequestProperty("Referer", SITE); // la clé Firebase peut être limitée au site
            if (jeton != null) h.setRequestProperty("Authorization", "Bearer " + jeton);
            if (corps != null) {
                h.setRequestProperty("Content-Type", type);
                h.setDoOutput(true);
                try (OutputStream sortie = h.getOutputStream()) { sortie.write(corps.getBytes(StandardCharsets.UTF_8)); }
            }
            int code = h.getResponseCode();
            String reponse = texte(code < 400 ? h.getInputStream() : h.getErrorStream());
            if (code >= 400) throw new ErreurHttp(code, reponse);
            return new JSONObject(reponse);
        } finally {
            h.disconnect();
        }
    }

    private static String texte(InputStream entree) throws IOException {
        if (entree == null) return "";
        try (InputStream in = entree; ByteArrayOutputStream tout = new ByteArrayOutputStream()) {
            byte[] bloc = new byte[8192];
            for (int n; (n = in.read(bloc)) > 0; ) tout.write(bloc, 0, n);
            return tout.toString("UTF-8");
        }
    }
}
