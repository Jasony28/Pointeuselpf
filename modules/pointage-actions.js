// Pointage en cours piloté depuis la notification (Pause / Reprendre / Terminer), même appli fermée.
//
// Script classique, sans import ni export : il est chargé à la fois par le service worker (importScripts)
// et par la page (modules/pointage-actif.js). Testé dans tests/pointage-actions.test.mjs.
// L'appli Android fait la même chose en Java (scripts/android-pointage/) : garder les deux règles identiques.
//
// Chaque appui est une action datée { type: 'pause' | 'reprendre' | 'terminer', at }. Elle est gardée sur le
// téléphone jusqu'à son envoi : sans réseau, l'heure enregistrée reste celle de l'appui.
(() => {
    const TAG = 'pointage-en-cours';

    const dureePauses = (pauses) => pauses.reduce((total, p) => total + (p.end ? new Date(p.end) - new Date(p.start) : 0), 0);

    /** Pointage après une action. Rejouer une action déjà prise en compte ne change rien. */
    function appliquer(pointage, { type, at }) {
        if (pointage.endTime) return pointage;
        const pauses = (pointage.pauses || []).map(p => ({ ...p }));
        const derniere = pauses[pauses.length - 1];
        const dernierChangement = derniere ? (derniere.end || derniere.start) : pointage.timestamp;
        if (new Date(at) <= new Date(dernierChangement)) return pointage;
        const enPause = pointage.status === 'paused';

        if (type === 'pause') {
            if (enPause) return pointage;
            return { ...pointage, status: 'paused', pauses: [...pauses, { start: at, end: null }] };
        }
        if (enPause && derniere && !derniere.end) derniere.end = at;
        if (type === 'reprendre') return enPause ? { ...pointage, status: 'running', pauses } : pointage;
        if (type === 'terminer') {
            return { ...pointage, status: 'completed', pauses, endTime: at, pauseDurationMs: dureePauses(pauses), notes: pointage.notes || '' };
        }
        return pointage;
    }

    const appliquerTout = (pointage, actions = []) => actions.reduce(appliquer, pointage);

    /** Champs à écrire dans Firestore après une ou plusieurs actions. */
    function champsModifies(p) {
        const champs = { status: p.status, pauses: p.pauses || [] };
        return p.endTime ? { ...champs, endTime: p.endTime, pauseDurationMs: p.pauseDurationMs || 0, notes: p.notes || '' } : champs;
    }

    /** Temps de travail, pauses déduites (figé pendant une pause). */
    function travailMs(p, now = Date.now()) {
        const pauses = p.pauses || [];
        const ouverte = pauses.find(x => !x.end);
        const fin = p.endTime ? new Date(p.endTime) : ouverte ? new Date(ouverte.start) : now;
        return Math.max(0, fin - new Date(p.timestamp) - dureePauses(pauses));
    }

    const heure = (iso) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const duree = (ms) => {
        const minutes = Math.floor(ms / 60000);
        return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
    };

    /** Contenu de la notification. Le navigateur ne sait pas afficher un chrono : on donne les heures. */
    function contenu(etat, now = Date.now()) {
        const p = appliquerTout(etat.base, etat.actions);
        if (p.endTime) return { title: `Pointage terminé · ${duree(travailMs(p))}`, body: p.chantier, actions: [] };
        if (etat.confirmer) {
            return {
                title: 'Terminer le pointage ?', body: `${p.chantier} · ${duree(travailMs(p, now))} de travail`,
                actions: [{ action: 'confirmer', title: 'Oui, terminer' }, { action: 'annuler', title: 'Annuler' }],
            };
        }
        const terminer = { action: 'terminer', title: 'Terminer' };
        if (p.status === 'paused') {
            return {
                title: `En pause · ${p.chantier}`,
                body: `Depuis ${heure(p.pauses[p.pauses.length - 1].start)} · ${duree(travailMs(p, now))} de travail`,
                actions: [{ action: 'reprendre', title: 'Reprendre' }, terminer],
            };
        }
        const pauses = p.pauses?.length || 0;
        return {
            title: `Pointage en cours · ${p.chantier}`,
            body: `Démarré à ${heure(p.timestamp)}${pauses ? ` · ${pauses} pause${pauses > 1 ? 's' : ''} (${duree(dureePauses(p.pauses))})` : ''}`,
            actions: [{ action: 'pause', title: 'Pause' }, terminer],
        };
    }

    // --- Mémoire du téléphone, partagée entre la page et le service worker ---
    // { session: { apiKey, projectId, refreshToken }, base, direct, actions, confirmer, modifie }
    // direct : « Terminer » possible sans ouvrir l'appli (pas de fiche de contrôle à valider d'abord).
    function ouvrir() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open('pointage-en-cours', 1);
            req.onupgradeneeded = () => req.result.createObjectStore('etat');
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    /** Lit puis remplace l'état d'un seul bloc. fn(null) si vide ; renvoyer null efface tout. */
    async function modifier(fn) {
        const base = await ouvrir();
        try {
            return await new Promise((resolve, reject) => {
                const tx = base.transaction('etat', 'readwrite');
                const store = tx.objectStore('etat');
                let suivant = null;
                const lecture = store.get('courant');
                lecture.onsuccess = () => {
                    suivant = fn(lecture.result || null);
                    if (suivant) store.put(suivant, 'courant'); else store.delete('courant');
                };
                tx.oncomplete = () => resolve(suivant);
                tx.onerror = tx.onabort = () => reject(tx.error);
            });
        } finally { base.close(); }
    }

    const lire = () => modifier(etat => etat);
    const retirer = (envoyees) => modifier(etat => etat && {
        ...etat, modifie: false, actions: etat.actions.filter(a => !envoyees.some(e => e.at === a.at)),
    });

    async function fermer(registration) {
        (await registration.getNotifications({ tag: TAG })).forEach(n => n.close());
    }

    async function afficher(registration, etat) {
        if (!etat?.base) return fermer(registration);
        const { title, body, actions } = contenu(etat);
        return registration.showNotification(title, {
            body, actions, tag: TAG, silent: true, requireInteraction: actions.length > 0,
            icon: 'icons/lpf-192.png', badge: 'icons/lpf-192.png', data: { page: 'user-dashboard' },
        });
    }

    // --- Envoi à Firestore sans le SDK (le service worker n'a pas la page ouverte) ---
    const encoder = (v) => {
        if (v === null || v === undefined) return { nullValue: null };
        if (typeof v === 'number') return { integerValue: String(Math.round(v)) };
        if (Array.isArray(v)) return { arrayValue: { values: v.map(encoder) } };
        if (typeof v === 'object') return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encoder(x)])) } };
        return { stringValue: String(v) };
    };
    const decoder = (v = {}) => {
        if ('stringValue' in v) return v.stringValue;
        if ('integerValue' in v) return Number(v.integerValue);
        if ('arrayValue' in v) return (v.arrayValue.values || []).map(decoder);
        if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, decoder(x)]));
        return null;
    };

    async function verifier(reponse) {
        if (reponse.ok) return reponse.json();
        throw Object.assign(new Error(`Pointage non envoyé (${reponse.status})`), { status: reponse.status });
    }

    /**
     * Envoie les actions en attente. On repart toujours du pointage lu sur le serveur : s'il a été clôturé
     * entre-temps (par l'admin ou un autre appareil), rien n'est écrasé.
     */
    async function envoyer() {
        const etat = await lire();
        if (!etat?.base || !etat.actions.length) return etat;
        const { session, base, actions } = etat;
        const jeton = await verifier(await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(session.apiKey)}`, {
            method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: session.refreshToken }),
        }));
        const url = `https://firestore.googleapis.com/v1/projects/${session.projectId}/databases/(default)/documents/pointages/${base.docId}`;
        const headers = { Authorization: `Bearer ${jeton.id_token}`, 'Content-Type': 'application/json' };
        const distant = await verifier(await fetch(url, { headers, cache: 'no-store' }));
        const avant = decoder({ mapValue: { fields: distant.fields } });
        const apres = appliquerTout(avant, actions);
        if (apres !== avant) {
            const champs = champsModifies(apres);
            const params = new URLSearchParams(Object.keys(champs).map(k => ['updateMask.fieldPaths', k]));
            params.set('currentDocument.updateTime', distant.updateTime); // modifié entre-temps : refusé, on recommencera
            await verifier(await fetch(`${url}?${params}`, { method: 'PATCH', headers, body: JSON.stringify({ fields: encoder(champs).mapValue.fields }) }));
        }
        return modifier(courant => {
            if (courant?.base?.docId !== base.docId) return courant;
            const reste = courant.actions.filter(a => !actions.some(e => e.at === a.at));
            return { ...courant, base: { ...courant.base, ...champsModifies(apres) }, actions: reste };
        });
    }

    globalThis.PointageActions = { TAG, appliquer, appliquerTout, champsModifies, travailMs, contenu, encoder, decoder, modifier, lire, retirer, afficher, fermer, envoyer };
})();
