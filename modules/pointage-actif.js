// Pointage en cours hors de l'appli : notification avec Pause / Reprendre / Terminer, et widget (appli Android).
//
// - Appli Android : le plugin « Pointage » (scripts/android-pointage/) tient la notification et le widget.
// - Site installé depuis Chrome sur Android : le service worker (sw.js) affiche la notification.
// - iPhone, ordinateur : rien (iOS n'affiche pas de boutons sur les notifications d'un site).
import './pointage-actions.js';
import { getApp } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-auth.js";
import { doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-firestore.js";
import { db, currentUser, isNativeApp, navigateTo } from "../app.js";
import { getPlatform, getPushState, getPrefs } from "./push.js";

const { appliquerTout, champsModifies, modifier, lire, retirer, afficher, fermer } = globalThis.PointageActions;

const plugin = () => (isNativeApp ? window.Capacitor?.Plugins?.Pointage : null);
const surSite = () => !isNativeApp && getPlatform() === 'android' && 'serviceWorker' in navigator && 'indexedDB' in window;

/** L'appli Android installée contient-elle la notification et le widget (version recompilée) ? */
export const widgetDisponible = () => !!plugin();

let dernier = null;    // dernier pointage publié, pour ne pas réafficher une notification identique
let dernierTexte = ''; // (la personne peut l'avoir balayée)

/** Met à jour la notification et le widget. pointage : celui en cours, ou null. */
export async function publierPointage(pointage, direct = false) {
    dernier = { pointage, direct };
    const texte = JSON.stringify([pointage, direct]);
    if (texte === dernierTexte) return;
    dernierTexte = texte;
    try {
        await publier(pointage, direct);
    } catch (error) {
        dernierTexte = '';
        console.warn("Notification du pointage non mise à jour :", error);
    }
}

/** Case « Pointage en cours » cochée ou décochée dans Paramètres. */
export async function republier() {
    dernierTexte = '';
    if (dernier) await publierPointage(dernier.pointage, dernier.direct);
    else if (!getPrefs().pointage) await oublierPointage();
}

async function publier(pointage, direct) {
    const natif = plugin();
    if (!natif && !surSite()) return;
    if (!pointage || (!natif && (getPushState() !== 'enabled' || !getPrefs().pointage))) { await effacer(); return; }

    const { apiKey, projectId } = getApp().options;
    const session = { apiKey, projectId, refreshToken: getAuth().currentUser?.refreshToken || '' };
    const { docId, uid, chantier, timestamp, status = 'running', pauses = [] } = pointage;
    const base = { docId, uid, chantier: chantier || '', timestamp, endTime: null, status, pauses };
    if (natif) { await natif.publier({ session, base, direct }); return; }

    const etat = await modifier(ancien => ({
        session, base, direct, confirmer: false, modifie: false,
        actions: ancien?.base?.docId === docId ? ancien.actions : [],
    }));
    const registration = await navigator.serviceWorker.getRegistration('./');
    if (registration) await afficher(registration, etat);
}

async function effacer() {
    if (plugin()) { await plugin().effacer(); return; }
    if (!surSite()) return;
    await modifier(() => null);
    const registration = await navigator.serviceWorker.getRegistration('./');
    if (registration) await fermer(registration);
}

/** Déconnexion : plus rien de ce compte sur le téléphone. */
export async function oublierPointage() {
    dernierTexte = '';
    dernier = null;
    await effacer().catch(error => console.warn("Notification du pointage non effacée :", error));
}

/**
 * Reprend dans l'appli ce qui a été fait depuis la notification ou le widget.
 * Les actions pas encore envoyées passent par Firestore, qui les garde en attente s'il n'y a pas de réseau.
 */
export async function recupererActions() {
    const rien = { modifie: false, terminer: false };
    try {
        const natif = plugin();
        if (!natif && !surSite()) return rien;
        const etat = natif ? (await natif.lire()).etat : await lire();
        if (!etat) return rien;
        if (!etat.base || etat.base.uid !== currentUser?.uid) return { ...rien, terminer: !!etat.terminer };
        const actions = etat.actions || [];
        if (actions.length) {
            const ref = doc(db, "pointages", etat.base.docId);
            const avant = await getDoc(ref).then(d => (d.exists() ? d.data() : etat.base), () => etat.base);
            const apres = appliquerTout(avant, actions);
            if (apres !== avant) updateDoc(ref, champsModifies(apres)).catch(error => console.error("Pointage modifié depuis la notification, non enregistré :", error));
        }
        if (actions.length || etat.modifie) await (natif ? natif.retirer({ dates: actions.map(a => a.at) }) : retirer(actions));
        return { modifie: actions.length > 0 || !!etat.modifie, terminer: !!etat.terminer };
    } catch (error) {
        console.warn("Actions de la notification non relues :", error);
        return rien;
    }
}

let surveille = false;

/** À la connexion : l'écran suit ce qui est fait depuis la notification, et au retour dans l'appli. */
export function surveillerPointage() {
    if (surveille || (!plugin() && !surSite())) return;
    surveille = true;
    const verifier = async () => {
        if (document.visibilityState !== 'visible' || !currentUser) return;
        const resultat = await recupererActions();
        if (!resultat.modifie && !resultat.terminer) return;
        if (document.getElementById('live-tracker-container')) {
            window.dispatchEvent(new CustomEvent('pointage-modifie', { detail: resultat }));
        } else if (resultat.terminer) navigateTo('user-dashboard', { action: 'terminer' });
    };
    document.addEventListener('visibilitychange', verifier);
    plugin()?.addListener?.('changement', verifier);
    navigator.serviceWorker?.addEventListener('message', (event) => { if (event.data?.type === 'POINTAGE_MODIFIE') verifier(); });
}
