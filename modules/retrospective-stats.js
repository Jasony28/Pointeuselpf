// Rétrospective : calcul de toutes les statistiques d'une période à partir des pointages et des trajets.
// Aucune dépendance à Firebase : testé dans tests/retrospective-stats.test.mjs et réutilisé par la démo.
//
// Entrées « normalisées » (la page convertit les documents Firestore) :
//   pointage : { uid, userName, chantier, start: Date, end: Date, pauseMs, colleagues: [noms] }
//   trajet   : { uid, km, minutes, day: 'AAAA-MM-JJ' }

export const MONTHS_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export const MONTHS_LONG_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const WEEKDAYS_FR = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

const HOUR = 3600000;
const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const monthKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const weekdayIndex = (d) => (d.getDay() + 6) % 7; // lundi = 0
const minutesOfDay = (d) => d.getHours() * 60 + d.getMinutes();

/** Lundi (clé de jour) de la semaine d'une date */
export function weekKey(d) {
    const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    m.setDate(m.getDate() - weekdayIndex(m));
    return dayKey(m);
}

/** Durée travaillée d'un pointage, en heures (pause déduite, jamais négative) */
export function workedHours(p) {
    if (!p.start || !p.end) return 0;
    const ms = (p.end - p.start) - (p.pauseMs || 0);
    return ms > 0 ? ms / HOUR : 0;
}

/** Jours ouvrables (lundi → vendredi) d'une période, bornes comprises */
function workingDays(from, to) {
    let n = 0;
    for (const d = new Date(from.getFullYear(), from.getMonth(), from.getDate()); d <= to; d.setDate(d.getDate() + 1)) {
        if (weekdayIndex(d) < 5) n++;
    }
    return n;
}

/** Liste des mois (clé + libellé) de la période */
function monthsOf(from, to) {
    const out = [];
    for (const d = new Date(from.getFullYear(), from.getMonth(), 1); d <= to; d.setMonth(d.getMonth() + 1)) {
        out.push({ key: monthKey(d), label: MONTHS_FR[d.getMonth()], long: `${MONTHS_LONG_FR[d.getMonth()]} ${d.getFullYear()}`, year: d.getFullYear() });
    }
    return out;
}

const round1 = (x) => Math.round(x * 10) / 10;
const topOf = (map, n, key = 'hours') => [...map.values()].sort((a, b) => b[key] - a[key] || a.name.localeCompare(b.name)).slice(0, n);

/** Plus longue série de jours ouvrables travaillés d'affilée (les week-ends ne cassent pas la série) */
function longestStreak(days) {
    const sorted = [...days].sort();
    let best = { length: 0, from: null, to: null }, cur = null;
    for (const k of sorted) {
        if (cur) {
            // Série continue si tous les jours entre le précédent et celui-ci sont des samedis / dimanches
            const d = new Date(`${cur.to}T12:00:00`);
            let onlyWeekend = true;
            for (d.setDate(d.getDate() + 1); dayKey(d) < k; d.setDate(d.getDate() + 1)) {
                if (weekdayIndex(d) < 5) { onlyWeekend = false; break; }
            }
            if (onlyWeekend) { cur.length++; cur.to = k; } else cur = null;
        }
        if (!cur) cur = { length: 1, from: k, to: k };
        if (cur.length > best.length) best = { ...cur };
    }
    return best;
}

/** Un « profil » ludique d'après les habitudes de travail */
function personas(s) {
    const out = [];
    if (s.avgStartMin != null && s.avgStartMin < 7 * 60 + 30) out.push({ icon: '🌅', title: 'Lève-tôt', text: `Début moyen à ${fmtMinutes(s.avgStartMin)}` });
    if (s.lateEndCount >= 10) out.push({ icon: '🌙', title: 'Oiseau de nuit', text: `${s.lateEndCount} journées finies après 18 h` });
    if (s.topChantierShare >= 0.3) out.push({ icon: '🏠', title: 'Fidèle', text: `${Math.round(s.topChantierShare * 100)} % du temps sur un seul chantier` });
    if (s.chantierCount >= 25) out.push({ icon: '🧭', title: 'Globe-trotter', text: `${s.chantierCount} chantiers différents` });
    if (s.km >= 5000) out.push({ icon: '🚐', title: 'Pilote', text: `${fmtInt(s.km)} km au compteur` });
    if (s.streak.length >= 15) out.push({ icon: '🔥', title: 'Inarrêtable', text: `${s.streak.length} jours de suite` });
    if (s.longestDay && s.longestDay.hours >= 10) out.push({ icon: '💪', title: 'Marathonien·ne', text: `Record : ${fmtHours(s.longestDay.hours)} en une journée` });
    if (s.teamPlayerShare >= 0.6) out.push({ icon: '🤝', title: 'Esprit d\'équipe', text: `${Math.round(s.teamPlayerShare * 100)} % des pointages en équipe` });
    if (!out.length) out.push({ icon: '⭐', title: 'Pilier', text: 'Présent·e, régulier·e, efficace' });
    return out.slice(0, 4);
}

export const fmtInt = (n) => Math.round(n).toLocaleString('fr-BE');
export const fmtHours = (h) => {
    const total = Math.round(h * 60);
    const hh = Math.floor(total / 60), mm = total % 60;
    return mm ? `${hh} h ${pad(mm)}` : `${hh} h`;
};
export const fmtMinutes = (m) => `${Math.floor(m / 60)} h ${pad(Math.round(m % 60))}`;
export const fmtDay = (k) => {
    const d = new Date(`${k}T12:00:00`);
    return `${WEEKDAYS_FR[weekdayIndex(d)].toLowerCase()} ${d.getDate()} ${MONTHS_LONG_FR[d.getMonth()]} ${d.getFullYear()}`;
};

/**
 * Calcule la rétrospective.
 * @param {object[]} pointages normalisés (voir en-tête)
 * @param {object[]} trips normalisés
 * @param {{ from: Date, to: Date, users?: object[], me?: string }} options
 *   users : documents utilisateurs (réservé ; le classement utilise le nom des pointages)
 *   me    : uid de la personne (vue perso) ; absent = vue équipe
 */
export function computeRetrospective(pointages, trips, { from, to, users = [], me = null } = {}) {
    const inRange = (d) => d >= from && d <= to;
    const list = pointages.filter(p => p.start && p.end && inRange(p.start) && workedHours(p) > 0)
        .sort((a, b) => a.start - b.start);
    const tripList = trips.filter(t => { const d = new Date(`${t.day}T12:00:00`); return inRange(d); });

    const months = monthsOf(from, to).map(m => ({ ...m, hours: 0, days: new Set(), km: 0, chantiers: new Map(), people: new Set() }));
    const monthByKey = new Map(months.map(m => [m.key, m]));
    const weekdays = WEEKDAYS_FR.map(name => ({ name, hours: 0, days: new Set() }));
    const startHist = Array(24).fill(0);          // heure de début des pointages
    const activity = Array.from({ length: 7 }, () => Array(24).fill(0)); // heures travaillées par jour × heure
    const daily = new Map();                     // jour → { hours, people:Set, first, last, chantiers:Set }
    const weekly = new Map();
    const chantiers = new Map();
    const colleagues = new Map();
    const people = new Map();
    let total = 0, withColleagues = 0, pauseMs = 0;

    for (const p of list) {
        const h = workedHours(p);
        total += h;
        pauseMs += p.pauseMs || 0;
        const dk = dayKey(p.start);
        const m = monthByKey.get(monthKey(p.start));
        if (m) {
            m.hours += h; m.days.add(dk); m.people.add(p.uid);
            const cName = (p.chantier || 'Sans chantier').trim();
            m.chantiers.set(cName, (m.chantiers.get(cName) || 0) + h);
        }
        const wd = weekdays[weekdayIndex(p.start)];
        wd.hours += h; wd.days.add(dk);
        startHist[p.start.getHours()]++;

        // Répartition heure par heure (pour la carte de chaleur jour × heure)
        let t = new Date(p.start);
        const ratio = h / ((p.end - p.start) / HOUR || 1);
        while (t < p.end) {
            const next = new Date(t); next.setMinutes(0, 0, 0); next.setHours(next.getHours() + 1);
            const slice = (Math.min(next, p.end) - t) / HOUR * ratio;
            activity[weekdayIndex(t)][t.getHours()] += slice;
            t = next;
        }

        const day = daily.get(dk) || { key: dk, hours: 0, people: new Set(), first: p.start, last: p.end, chantiers: new Set(), entries: 0 };
        day.hours += h; day.entries++;
        day.people.add(p.uid);
        day.chantiers.add(p.chantier);
        if (p.start < day.first) day.first = p.start;
        if (p.end > day.last) day.last = p.end;
        daily.set(dk, day);

        const wk = weekKey(p.start);
        weekly.set(wk, (weekly.get(wk) || 0) + h);

        const name = (p.chantier || 'Sans chantier').trim();
        const c = chantiers.get(name) || { name, hours: 0, visits: new Set(), first: dk, people: new Set() };
        c.hours += h; c.visits.add(dk); c.people.add(p.uid);
        chantiers.set(name, c);

        const mates = (p.colleagues || []).filter(n => n && n !== p.userName);
        if (mates.length) withColleagues++;
        for (const n of mates) {
            const col = colleagues.get(n) || { name: n, hours: 0, days: new Set() };
            col.hours += h; col.days.add(dk);
            colleagues.set(n, col);
        }

        const person = people.get(p.uid) || { uid: p.uid, name: p.userName || '—', hours: 0, days: new Set(), chantiers: new Set() };
        person.hours += h; person.days.add(dk); person.chantiers.add(name);
        people.set(p.uid, person);
    }

    // Trajets
    let km = 0, driveMin = 0;
    const kmByPerson = new Map();
    for (const t of tripList) {
        km += t.km || 0; driveMin += t.minutes || 0;
        const m = monthByKey.get(t.day.slice(0, 7));
        if (m) m.km += t.km || 0;
        kmByPerson.set(t.uid, (kmByPerson.get(t.uid) || 0) + (t.km || 0));
    }

    const days = [...daily.values()];
    // En vue perso, « journée » = journée de la personne ; en équipe, on garde les journées-personnes
    const personDays = [...people.values()].reduce((n, p) => n + p.days.size, 0);
    const starts = me ? days.map(d => minutesOfDay(d.first)) : [];
    const ends = me ? days.map(d => minutesOfDay(d.last)) : [];
    const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;

    const longestDay = me ? days.reduce((best, d) => (!best || d.hours > best.hours ? d : best), null) : null;
    const earliest = me ? days.reduce((best, d) => (!best || minutesOfDay(d.first) < minutesOfDay(best.first) ? d : best), null) : null;
    const latest = me ? days.reduce((best, d) => (!best || minutesOfDay(d.last) > minutesOfDay(best.last) ? d : best), null) : null;
    const busiestDay = !me ? days.reduce((best, d) => (!best || d.people.size > best.people.size || (d.people.size === best.people.size && d.hours > best.hours) ? d : best), null) : null;
    const bestMonth = months.reduce((best, m) => (!best || m.hours > best.hours ? m : best), null);
    const bestWeek = [...weekly.entries()].reduce((best, [k, h]) => (!best || h > best.hours ? { key: k, hours: h } : best), null);
    const bestWeekday = weekdays.reduce((best, w) => (!best || w.hours > best.hours ? w : best), null);

    const chantierTop = topOf(chantiers, 10).map(c => ({ name: c.name, hours: round1(c.hours), visits: c.visits.size, people: c.people.size, share: total ? c.hours / total : 0 }));
    const colleagueTop = topOf(colleagues, 8).map(c => ({ name: c.name, hours: round1(c.hours), days: c.days.size }));

    // Classement de l'équipe (vue équipe) avec km
    const teamTop = [...people.values()].map(p => ({
        uid: p.uid, name: p.name, hours: round1(p.hours), days: p.days.size, chantiers: p.chantiers.size, km: Math.round(kmByPerson.get(p.uid) || 0),
    })).sort((a, b) => b.hours - a.hours);

    // Nouveautés par mois (premiers passages sur un chantier)
    const newChantiersByMonth = new Map();
    for (const c of chantiers.values()) newChantiersByMonth.set(c.first.slice(0, 7), (newChantiersByMonth.get(c.first.slice(0, 7)) || 0) + 1);

    const s = {
        period: { from: dayKey(from), to: dayKey(to), workingDays: workingDays(from, to) },
        scope: me ? 'me' : 'team',
        totalHours: round1(total),
        entries: list.length,
        daysWorked: me ? days.length : daily.size,
        personDays,
        peopleCount: people.size,
        avgDayHours: personDays ? round1(total / personDays) : 0,
        pauseHours: round1(pauseMs / HOUR),
        chantierCount: chantiers.size,
        colleagueCount: colleagues.size,
        km: Math.round(km),
        driveHours: round1(driveMin / 60),
        tripCount: tripList.length,
        months: months.map(m => ({ key: m.key, label: m.label, long: m.long, year: m.year, hours: round1(m.hours), days: m.days.size, km: Math.round(m.km), newChantiers: newChantiersByMonth.get(m.key) || 0,
            people: m.people.size, chantierCount: m.chantiers.size,
            top: [...m.chantiers.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name, h]) => ({ name, hours: round1(h) })) })),
        race: buildRace(list, tripList, months, me),
        milestones: buildMilestones(list, tripList, me),
        seasons: buildSeasons(list, me),
        weekdays: weekdays.map(w => ({ name: w.name, hours: round1(w.hours), days: w.days.size })),
        startHist,
        activity: activity.map(row => row.map(round1)),
        daily: days.map(d => ({ key: d.key, hours: round1(d.hours), people: d.people.size })).sort((a, b) => a.key.localeCompare(b.key)),
        chantiers: chantierTop,
        colleagues: colleagueTop,
        team: teamTop,
        topChantierShare: chantierTop[0]?.share || 0,
        teamPlayerShare: list.length ? withColleagues / list.length : 0,
        avgStartMin: avg(starts),
        avgEndMin: avg(ends),
        lateEndCount: ends.filter(m => m >= 18 * 60).length,
        streak: longestStreak(daily.keys()),
        longestDay: longestDay && { key: longestDay.key, hours: round1(longestDay.hours), chantiers: longestDay.chantiers.size },
        earliest: earliest && { key: earliest.key, time: fmtMinutes(minutesOfDay(earliest.first)) },
        latest: latest && { key: latest.key, time: fmtMinutes(minutesOfDay(latest.last)) },
        busiestDay: busiestDay && { key: busiestDay.key, people: busiestDay.people.size, hours: round1(busiestDay.hours), chantiers: busiestDay.chantiers.size },
        bestMonth: bestMonth && bestMonth.hours ? { key: bestMonth.key, long: bestMonth.long, hours: round1(bestMonth.hours) } : null,
        bestWeek: bestWeek && { key: bestWeek.key, hours: round1(bestWeek.hours) },
        bestWeekday: bestWeekday && bestWeekday.hours ? bestWeekday.name : null,
    };
    s.personas = me ? personas(s) : [];
    s.fun = funFacts(s);
    return s;
}

/**
 * Course de l'année : heures cumulées mois après mois des 8 premiers (personnes en équipe, chantiers en perso).
 * Renvoie { kind, frames: [{ label, values: { nom: heures } }], names }
 */
function buildRace(list, trips, months, me) {
    const nameOf = me ? (p) => (p.chantier || 'Sans chantier').trim() : (p) => p.userName || '—';
    const totals = new Map();
    for (const p of list) totals.set(nameOf(p), (totals.get(nameOf(p)) || 0) + workedHours(p));
    const names = [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n]) => n);
    const keep = new Set(names);
    const cum = new Map(names.map(n => [n, 0]));
    const byMonth = new Map(months.map(m => [m.key, []]));
    for (const p of list) { const k = monthKey(p.start); if (byMonth.has(k)) byMonth.get(k).push(p); }
    const frames = months.map(m => {
        for (const p of byMonth.get(m.key)) { const n = nameOf(p); if (keep.has(n)) cum.set(n, cum.get(n) + workedHours(p)); }
        return { label: m.long, values: Object.fromEntries([...cum.entries()].map(([n, v]) => [n, round1(v)])) };
    });
    return { kind: me ? 'chantiers' : 'personnes', names, frames };
}

/** Moments forts : premiers pas et caps franchis (heures, km, chantiers), dans l'ordre chronologique */
function buildMilestones(list, trips, me) {
    const out = [];
    if (!list.length) return out;
    const first = list[0];
    out.push({ key: dayKey(first.start), icon: '🚀', title: 'Premier pointage de la période', text: `${first.chantier || ''}${me ? '' : ` · ${first.userName || ''}`}` });
    const hourCaps = me ? [100, 500, 1000, 1500, 2000] : [1000, 5000, 10000, 15000, 20000];
    let total = 0, ci = 0;
    const seen = new Set();
    const chantierCaps = me ? [10, 25, 50] : [10, 25, 50, 100];
    let cci = 0;
    for (const p of list) {
        total += workedHours(p);
        while (ci < hourCaps.length && total >= hourCaps[ci]) {
            out.push({ key: dayKey(p.start), icon: '⏱️', title: `${fmtInt(hourCaps[ci])}ᵉ heure`, text: `sur le chantier ${p.chantier || ''}` });
            ci++;
        }
        const c = (p.chantier || '').trim();
        if (c && !seen.has(c)) {
            seen.add(c);
            if (cci < chantierCaps.length && seen.size === chantierCaps[cci]) { out.push({ key: dayKey(p.start), icon: '🏠', title: `${chantierCaps[cci]}ᵉ chantier différent`, text: c }); cci++; }
        }
    }
    const kmCaps = me ? [1000, 2500, 5000, 10000] : [10000, 25000, 50000, 100000];
    let km = 0, ki = 0;
    for (const t of [...trips].sort((a, b) => a.day.localeCompare(b.day))) {
        km += t.km || 0;
        while (ki < kmCaps.length && km >= kmCaps[ki]) { out.push({ key: t.day, icon: '🚐', title: `${fmtInt(kmCaps[ki])}ᵉ kilomètre`, text: 'sur la route des chantiers' }); ki++; }
    }
    return out.sort((a, b) => a.key.localeCompare(b.key));
}

/** Les 4 saisons (météorologiques) : heures, jours, chantier phare */
function buildSeasons(list, me) {
    const defs = [
        { id: 'hiver', name: 'Hiver', icon: '❄️', months: [11, 0, 1] },
        { id: 'printemps', name: 'Printemps', icon: '🌷', months: [2, 3, 4] },
        { id: 'ete', name: 'Été', icon: '☀️', months: [5, 6, 7] },
        { id: 'automne', name: 'Automne', icon: '🍂', months: [8, 9, 10] },
    ];
    return defs.map(d => {
        const items = list.filter(p => d.months.includes(p.start.getMonth()));
        const days = new Set(items.map(p => `${p.uid}|${dayKey(p.start)}`));
        const hours = items.reduce((a, p) => a + workedHours(p), 0);
        const byC = new Map();
        for (const p of items) byC.set(p.chantier, (byC.get(p.chantier) || 0) + workedHours(p));
        const top = [...byC.entries()].sort((a, b) => b[1] - a[1])[0];
        const starts = me ? items.map(p => minutesOfDay(p.start)) : [];
        return { id: d.id, name: d.name, icon: d.icon, hours: round1(hours), days: days.size, top: top ? top[0] : null,
            avgDay: days.size ? round1(hours / days.size) : 0, earliest: starts.length ? fmtMinutes(Math.min(...starts)) : null };
    });
}

/** Équivalences parlantes pour les grands nombres */
function funFacts(s) {
    const out = [];
    if (s.km) {
        out.push({ icon: '🌍', value: `${(s.km / 40075 * 100).toFixed(1).replace('.', ',')} %`, text: 'du tour de la Terre' });
        out.push({ icon: '🏙️', value: fmtInt(s.km / 110), text: 'allers Marche → Bruxelles' });
    }
    if (s.totalHours) {
        out.push({ icon: '🎬', value: fmtInt(s.totalHours / 2), text: 'films de 2 heures' });
        out.push({ icon: '☕', value: fmtInt(s.personDays * 2), text: 'cafés (à 2 par journée, on estime 😉)' });
    }
    if (s.driveHours) out.push({ icon: '🎧', value: fmtInt(s.driveHours * 15), text: 'chansons écoutées sur la route' });
    return out;
}
