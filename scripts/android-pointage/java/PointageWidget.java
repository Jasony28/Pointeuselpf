package be.lespetitesfees.pointeuse;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/** Widget de l'écran d'accueil (ajout, redémarrage du téléphone, mise à jour de l'appli). */
public class PointageWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        PointageAffichage.actualiser(context);
    }
}
