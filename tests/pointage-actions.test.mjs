import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../modules/pointage-actions.js';

const { appliquerTout, champsModifies, travailMs, contenu, encoder, decoder } = globalThis.PointageActions;
const h = (hhmm) => `2026-12-29T${hhmm}:00.000Z`;
const base = { docId: 'x', uid: 'u', chantier: 'Bureau', timestamp: h('08:00'), endTime: null, status: 'running', pauses: [] };
const pause = { type: 'pause', at: h('10:00') };
const reprendre = { type: 'reprendre', at: h('10:30') };
const terminer = { type: 'terminer', at: h('12:00') };

test('pause, reprise et fin : pauses déduites', () => {
    const p = appliquerTout(base, [pause, reprendre, terminer]);
    assert.deepEqual(champsModifies(p), {
        status: 'completed', pauses: [{ start: h('10:00'), end: h('10:30') }], endTime: h('12:00'), pauseDurationMs: 30 * 60000, notes: '',
    });
    assert.equal(travailMs(p), 3.5 * 3600000);
    assert.deepEqual(base.pauses, []); // l'original n'est pas modifié
});

test('terminer pendant une pause : la pause est close et ne compte pas comme du travail', () => {
    const p = appliquerTout(base, [pause, terminer]);
    assert.equal(p.pauses[0].end, h('12:00'));
    assert.equal(travailMs(p), 2 * 3600000);
});

test('rejouer des actions déjà enregistrées ne change rien', () => {
    const p = appliquerTout(base, [pause, reprendre]);
    assert.equal(appliquerTout(p, [pause, reprendre]), p);
    const enPause = appliquerTout(base, [pause]);
    assert.equal(appliquerTout(enPause, [pause, { type: 'pause', at: h('10:05') }]), enPause);
});

test('pointage déjà clôturé ailleurs : rien n\'est écrasé', () => {
    const clos = { ...base, endTime: h('11:00'), status: 'completed' };
    assert.equal(appliquerTout(clos, [terminer]), clos);
});

test('boutons de la notification selon l\'état', () => {
    const boutons = (etat) => contenu({ base, actions: [], ...etat }, Date.parse(h('11:00'))).actions.map(a => a.action);
    assert.deepEqual(boutons({}), ['pause', 'terminer']);
    assert.deepEqual(boutons({ actions: [pause] }), ['reprendre', 'terminer']);
    assert.deepEqual(boutons({ confirmer: true }), ['confirmer', 'annuler']);
    assert.deepEqual(boutons({ actions: [terminer] }), []);
});

test('format Firestore : aller-retour', () => {
    const p = champsModifies(appliquerTout(base, [pause]));
    assert.deepEqual(decoder(encoder(p)), p);
});
