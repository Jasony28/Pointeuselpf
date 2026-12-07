// Rétrospective (modules/retrospective-stats.js) : totaux, séries, records, classement
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeRetrospective, workedHours, weekKey } from '../modules/retrospective-stats.js';

const P = (uid, day, start, end, chantier, colleagues = [], pauseMin = 0) => ({
    uid, userName: uid === 'leo' ? 'Léo' : 'Ana', chantier, colleagues,
    start: new Date(`${day}T${start}:00`), end: new Date(`${day}T${end}:00`), pauseMs: pauseMin * 60000,
});
const from = new Date(2025, 11, 1), to = new Date(2026, 0, 31, 23, 59, 59);

const pointages = [
    P('leo', '2025-12-01', '07:00', '12:00', 'Gîte A', ['Ana']),
    P('leo', '2025-12-01', '13:00', '17:00', 'Bureau B'),
    P('leo', '2025-12-02', '08:00', '12:00', 'Gîte A', ['Ana'], 30),
    P('leo', '2025-12-05', '06:15', '18:30', 'Gîte A'),          // vendredi : record
    P('leo', '2025-12-08', '08:00', '10:00', 'Bureau B'),       // lundi suivant : série 3→ continue
    P('ana', '2025-12-01', '07:00', '12:00', 'Gîte A', ['Léo']),
    P('leo', '2026-03-01', '08:00', '12:00', 'Hors période'),
];
const trips = [{ uid: 'leo', km: 42.4, minutes: 35, day: '2025-12-01' }, { uid: 'ana', km: 10, minutes: 9, day: '2025-12-01' }];
const users = [{ id: 'leo', displayName: 'Léo' }];

test('durée : pause déduite, jamais négative', () => {
    assert.equal(workedHours(P('x', '2025-12-01', '08:00', '12:00', 'A', [], 30)), 3.5);
    assert.equal(workedHours({ start: new Date(), end: null }), 0);
});

test('vue perso : totaux, chantiers, collègues, km', () => {
    const s = computeRetrospective(pointages.filter(p => p.uid === 'leo'), trips.filter(t => t.uid === 'leo'), { from, to, users, me: 'leo' });
    assert.equal(s.totalHours, 26.8); // 26,75 h arrondi au dixième
    assert.equal(s.daysWorked, 4);
    assert.equal(s.chantierCount, 2);
    assert.equal(s.chantiers[0].name, 'Gîte A');
    assert.equal(s.colleagues[0].name, 'Ana');
    assert.equal(s.colleagues[0].days, 2);
    assert.equal(s.km, 42);
    assert.equal(s.longestDay.key, '2025-12-05');
    assert.equal(s.earliest.time, '6 h 15');
    assert.equal(s.bestMonth.key, '2025-12');
    assert.equal(s.months.length, 2);
});

test('série : les week-ends ne cassent pas la série, un jour ouvrable manqué oui', () => {
    const s = computeRetrospective(pointages.filter(p => p.uid === 'leo'), [], { from, to, me: 'leo' });
    // 1, 2 déc. (série 2), 3 et 4 manqués, puis 5 (ven.) + 8 (lun.) = 2
    assert.equal(s.streak.length, 2);
    assert.equal(s.streak.from, '2025-12-01');
});

test('vue équipe : classement, journée la plus chargée', () => {
    const s = computeRetrospective(pointages, trips, { from, to, users });
    assert.equal(s.scope, 'team');
    assert.equal(s.peopleCount, 2);
    assert.equal(s.team[0].uid, 'leo');
    assert.equal(s.team[0].km, 42);
    assert.equal(s.busiestDay.key, '2025-12-01');
    assert.equal(s.busiestDay.people, 2);
    assert.equal(s.personas.length, 0);
});

test('semaine : clé du lundi', () => {
    assert.equal(weekKey(new Date('2025-12-07T10:00:00')), '2025-12-01');
    assert.equal(weekKey(new Date('2025-12-08T10:00:00')), '2025-12-08');
});
