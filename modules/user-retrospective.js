/*
 Fichier: modules/user-retrospective.js
 Description: page « Rétrospective » : l'année de travail en chiffres (story plein écran + tableau de bord).
 Vue perso pour tout le monde, vue Équipe en plus pour l'administrateur.
 Calculs : retrospective-stats.js · Affichage : retrospective-view.js
*/
import { collection, query, where, getDocs, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-firestore.js";
import { db, currentUser, pageContent, isEffectiveAdmin } from "../app.js";
import { getAllUsers } from "./data-service.js";
import { isRegularisation, localDateKey } from "./trips.js";
import { computeRetrospective } from "./retrospective-stats.js";
import { renderRetrospective, openStory } from "./retrospective-view.js";

// Périodes proposées (la première est celle par défaut)
function periods() {
    const today = new Date();
    const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);
    const y = today.getFullYear();
    return [
        { id: 'since-dec-2025', label: 'Depuis déc. 2025', from: new Date(2025, 11, 1), to: endOfToday },
        { id: 'year', label: `Année ${y}`, from: new Date(y, 0, 1), to: endOfToday },
        { id: '12m', label: '12 derniers mois', from: new Date(y, today.getMonth() - 11, 1), to: endOfToday },
    ];
}

const state = { scope: 'me', periodId: 'since-dec-2025' };
const cache = new Map(); // `${scope}|${periodId}` → stats

function toPointage(id, p) {
    return {
        id, uid: p.uid, userName: p.userName, chantier: p.chantier,
        start: p.timestamp ? new Date(p.timestamp) : null,
        end: p.endTime ? new Date(p.endTime) : null,
        pauseMs: p.pauseDurationMs || 0,
        colleagues: Array.isArray(p.colleagues) ? p.colleagues : [],
    };
}

function toTrip(t) {
    const date = t.date_creation?.toDate ? t.date_creation.toDate() : null;
    return date ? { uid: t.id_utilisateur, km: Number(t.distance_km) || 0, minutes: Number(t.duree_min) || 0, day: localDateKey(date) } : null;
}

async function load(scope, period) {
    const range = [where("timestamp", ">=", period.from.toISOString()), where("timestamp", "<=", period.to.toISOString())];
    const tripRange = [where("date_creation", ">=", period.from), where("date_creation", "<=", period.to)];
    const mine = scope === 'me';
    const [pSnap, tSnap, users] = await Promise.all([
        getDocs(query(collection(db, "pointages"), ...(mine ? [where("uid", "==", currentUser.uid)] : []), ...range)),
        getDocs(query(collection(db, "trajets"), ...(mine ? [where("id_utilisateur", "==", currentUser.uid)] : []), ...tripRange)).catch(e => { console.warn('Trajets indisponibles', e); return { docs: [] }; }),
        mine ? getDoc(doc(db, "users", currentUser.uid)).then(s => s.exists() ? [{ id: s.id, ...s.data() }] : []) : getAllUsers(),
    ]);
    const pointages = pSnap.docs.map(d => ({ id: d.id, raw: d.data() }))
        .filter(({ raw }) => !isRegularisation(raw))
        .map(({ id, raw }) => toPointage(id, raw));
    const trips = tSnap.docs.map(d => toTrip(d.data())).filter(Boolean);
    return computeRetrospective(pointages, trips, { from: period.from, to: period.to, users, me: mine ? currentUser.uid : null });
}

function controlsHTML() {
    const admin = isEffectiveAdmin();
    return `
        ${admin ? `<div class="retro-seg" role="group" aria-label="Vue">
            <button type="button" data-scope="me" class="${state.scope === 'me' ? 'is-on' : ''}">Moi</button>
            <button type="button" data-scope="team" class="${state.scope === 'team' ? 'is-on' : ''}">Équipe</button>
        </div>` : ''}
        <select class="retro-select" id="retro-period" aria-label="Période">
            ${periods().map(p => `<option value="${p.id}" ${p.id === state.periodId ? 'selected' : ''}>${p.label}</option>`).join('')}
        </select>`;
}

async function show() {
    if (state.scope === 'team' && !isEffectiveAdmin()) state.scope = 'me';
    const period = periods().find(p => p.id === state.periodId) || periods()[0];
    const key = `${state.scope}|${period.id}`;
    if (!cache.has(key)) {
        pageContent.innerHTML = `<div class="page-loader"><div class="spinner" role="status" aria-label="Chargement"></div><p class="text-center text-sm mt-3" style="color: var(--color-text-muted);">On compte toutes vos heures…</p></div>`;
        try {
            cache.set(key, await load(state.scope, period));
        } catch (error) {
            console.error('Rétrospective :', error);
            pageContent.innerHTML = `<div class="max-w-xl mx-auto p-6 text-center"><p class="font-semibold">Impossible de charger la rétrospective.</p><p class="text-sm mt-2" style="color: var(--color-text-muted);">Vérifiez la connexion puis réessayez.</p></div>`;
            return;
        }
    }
    const container = document.createElement('div');
    pageContent.replaceChildren(container);
    renderRetrospective(container, cache.get(key), { name: currentUser.displayName, controls: controlsHTML() });

    container.querySelectorAll('[data-scope]').forEach(btn => btn.onclick = () => { state.scope = btn.dataset.scope; show(); });
    container.querySelector('#retro-period').onchange = (e) => { state.periodId = e.target.value; show(); };

    // La story se lance d'office la première fois (par personne, vue et période), ensuite via le bouton
    const stats = cache.get(key);
    const seenKey = `retroStorySeen:${currentUser.uid}:${key}`;
    let seen = true;
    try { seen = localStorage.getItem(seenKey) === '1'; localStorage.setItem(seenKey, '1'); } catch { /* stockage indisponible : pas de lancement auto */ }
    if (!seen && stats.entries) setTimeout(() => { if (container.isConnected) openStory(stats, currentUser.displayName); }, 400);
}

export async function render(params = {}) {
    cache.clear(); // données fraîches à chaque ouverture de la page
    if (params.scope === 'team' || params.scope === 'me') state.scope = params.scope; // depuis la carte des tableaux de bord
    await show();
}
