package be.lespetitesfees.pointeuse;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Build;
import android.os.SystemClock;
import android.text.format.DateFormat;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;
import androidx.core.app.NotificationCompat;
import java.util.Date;
import org.json.JSONObject;

/** Dessine la notification et le widget à partir du même état. */
final class PointageAffichage {
    static final String CANAL = "pointage";
    static final int NOTIFICATION = 4210;

    private PointageAffichage() {}

    static void actualiser(Context c) {
        JSONObject etat = PointageMemoire.lire(c);
        JSONObject p = PointageMemoire.pointage(etat);
        try {
            notification(c, etat, p);
        } catch (RuntimeException e) {
            Log.e(PointageMemoire.TAG, "Notification non affichée", e);
        }
        AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c, PointageWidget.class), widget(c, etat, p));
    }

    private static String heure(Context c, String iso) {
        return DateFormat.getTimeFormat(c).format(new Date(PointageLogique.ms(iso)));
    }

    private static PendingIntent action(Context c, String action) {
        Intent i = new Intent(c, PointageRecepteur.class).setAction(action);
        return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent ouvrir(Context c, boolean terminer) {
        Intent i = new Intent(c, MainActivity.class).setAction(Intent.ACTION_MAIN)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra(PointagePlugin.TERMINER, terminer);
        return PendingIntent.getActivity(c, terminer ? 2 : 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Fiche de contrôle à valider d'abord : « Terminer » ouvre l'appli au lieu de demander confirmation ici. */
    private static PendingIntent terminer(Context c, JSONObject etat) {
        return etat.optBoolean("direct") ? action(c, PointageRecepteur.TERMINER) : ouvrir(c, true);
    }

    private static void notification(Context c, JSONObject etat, JSONObject p) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (p == null) { nm.cancel(NOTIFICATION); return; }
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel canal = new NotificationChannel(CANAL, "Pointage en cours", NotificationManager.IMPORTANCE_LOW);
            canal.setDescription("Chrono du pointage avec Pause, Reprendre et Terminer");
            canal.setShowBadge(false);
            nm.createNotificationChannel(canal);
        }
        long maintenant = System.currentTimeMillis();
        long travail = PointageLogique.travailMs(p, maintenant);
        boolean enPause = PointageLogique.enPause(p);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CANAL)
            .setSmallIcon(R.drawable.pointage_ic_chrono)
            .setColor(Color.parseColor(enPause ? "#d97706" : "#16a34a"))
            .setContentTitle(p.optString("chantier"))
            .setContentIntent(ouvrir(c, false))
            .setOngoing(true).setOnlyAlertOnce(true).setSilent(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC);
        if (enPause) {
            b.setShowWhen(false).setContentText("En pause depuis " + heure(c, PointageLogique.dernierePause(p).optString("start"))
                + " · " + PointageLogique.duree(travail) + " de travail");
        } else {
            b.setShowWhen(true).setWhen(maintenant - travail).setUsesChronometer(true)
                .setContentText("Pointage en cours · démarré à " + heure(c, p.optString("timestamp")));
        }
        if (etat.optBoolean("confirmer")) {
            b.setContentText("Terminer le pointage ?")
                .addAction(0, "Oui, terminer", action(c, PointageRecepteur.CONFIRMER))
                .addAction(0, "Annuler", action(c, PointageRecepteur.ANNULER));
        } else {
            b.addAction(0, enPause ? "Reprendre" : "Pause", action(c, enPause ? PointageRecepteur.REPRENDRE : PointageRecepteur.PAUSE))
                .addAction(0, "Terminer", terminer(c, etat));
        }
        nm.notify(NOTIFICATION, b.build());
    }

    static RemoteViews widget(Context c, JSONObject etat, JSONObject p) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.pointage_widget);
        v.setOnClickPendingIntent(R.id.pointage_fond, ouvrir(c, false));
        if (p == null) {
            v.setTextViewText(R.id.pointage_etat, "Aucun pointage en cours");
            v.setTextColor(R.id.pointage_etat, Color.parseColor("#94a3b8"));
            v.setTextViewText(R.id.pointage_chantier, "Pointeuse LPF");
            v.setViewVisibility(R.id.pointage_chrono, View.GONE);
            v.setViewVisibility(R.id.pointage_secondaire, View.GONE);
            v.setTextViewText(R.id.pointage_principal, "Démarrer");
            v.setOnClickPendingIntent(R.id.pointage_principal, ouvrir(c, false));
            return v;
        }
        boolean enPause = PointageLogique.enPause(p);
        boolean confirmer = etat.optBoolean("confirmer");
        long travail = PointageLogique.travailMs(p, System.currentTimeMillis());
        v.setTextViewText(R.id.pointage_etat, confirmer ? "Terminer le pointage ?" : enPause ? "En pause" : "Pointage en cours");
        v.setTextColor(R.id.pointage_etat, Color.parseColor(enPause || confirmer ? "#fbbf24" : "#4ade80"));
        v.setTextViewText(R.id.pointage_chantier, p.optString("chantier"));
        v.setViewVisibility(R.id.pointage_chrono, View.VISIBLE);
        v.setChronometer(R.id.pointage_chrono, SystemClock.elapsedRealtime() - travail, null, !enPause);
        v.setViewVisibility(R.id.pointage_secondaire, View.VISIBLE);
        if (confirmer) {
            v.setTextViewText(R.id.pointage_principal, "Annuler");
            v.setOnClickPendingIntent(R.id.pointage_principal, action(c, PointageRecepteur.ANNULER));
            v.setTextViewText(R.id.pointage_secondaire, "Oui, terminer");
            v.setOnClickPendingIntent(R.id.pointage_secondaire, action(c, PointageRecepteur.CONFIRMER));
        } else {
            v.setTextViewText(R.id.pointage_principal, enPause ? "Reprendre" : "Pause");
            v.setOnClickPendingIntent(R.id.pointage_principal, action(c, enPause ? PointageRecepteur.REPRENDRE : PointageRecepteur.PAUSE));
            v.setTextViewText(R.id.pointage_secondaire, "Terminer");
            v.setOnClickPendingIntent(R.id.pointage_secondaire, terminer(c, etat));
        }
        return v;
    }
}
