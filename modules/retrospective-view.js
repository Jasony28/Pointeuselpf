// Rétrospective : affichage (story plein écran + tableau de bord). Aucune dépendance à Firebase,
// pour être réutilisé tel quel par la démo. Styles : styles/app.css > « Rétrospective ».
import { fmtInt, fmtHours, fmtDay, MONTHS_FR, MONTHS_LONG_FR, WEEKDAYS_FR } from './retrospective-stats.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dec = (x, n = 1) => Number(x).toFixed(n).replace('.', ',');
const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || '';
const shortDay = (k) => { const d = new Date(`${k}T12:00:00`); return `${d.getDate()} ${MONTHS_LONG_FR[d.getMonth()]}`; };
const periodLabel = (p) => {
    const a = new Date(`${p.from}T12:00:00`), b = new Date(`${p.to}T12:00:00`);
    return `${MONTHS_LONG_FR[a.getMonth()]} ${a.getFullYear()} → ${MONTHS_LONG_FR[b.getMonth()]} ${b.getFullYear()}`;
};

// Compteur animé : <span data-count="1234" data-dec="0">0</span>
function animateCounters(root) {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    root.querySelectorAll('[data-count]').forEach(el => {
        if (el.dataset.done) return;
        el.dataset.done = '1';
        const target = Number(el.dataset.count), digits = Number(el.dataset.dec || 0);
        const show = (v) => { el.textContent = digits ? dec(v, digits) : fmtInt(v); };
        if (reduce) { show(target); return; }
        const t0 = performance.now(), dur = 1400;
        const step = (t) => {
            const k = Math.min(1, (t - t0) / dur);
            show(target * (1 - Math.pow(1 - k, 3)));
            if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    });
}
const counter = (value, digits = 0) => `<span data-count="${value}" data-dec="${digits}">0</span>`;

// ---------------------------------------------------------------------------------------------
// STORY : diapositives plein écran
// ---------------------------------------------------------------------------------------------

function storySlides(s, name) {
    const me = s.scope === 'me';
    const slides = [];
    const who = me ? (firstName(name) || 'toi') : 'l\'équipe';

    slides.push({ theme: 'intro', html: `
        <div class="retro-s-kicker">Rétrospective</div>
        <div class="retro-s-huge retro-s-gradient">${esc(periodLabel(s.period))}</div>
        <p class="retro-s-lead">${me ? `${esc(firstName(name))}, voici ton année en chiffres.` : 'Voici l\'année de toute l\'équipe en chiffres.'}</p>
        <div class="retro-s-hint">Touchez pour continuer →</div>` });

    slides.push({ theme: 'hours', html: `
        <div class="retro-s-kicker">${me ? 'Tu as travaillé' : 'Ensemble, vous avez travaillé'}</div>
        <div class="retro-s-huge">${counter(s.totalHours)}<small>heures</small></div>
        <p class="retro-s-lead">en <b>${fmtInt(s.daysWorked)}</b> jours${me ? '' : `, à <b>${s.peopleCount}</b> personnes`} et <b>${fmtInt(s.entries)}</b> pointages.</p>
        <p class="retro-s-sub">Soit ${dec(s.avgDayHours)} h en moyenne par journée.</p>` });

    if (s.bestMonth) {
        const max = Math.max(...s.months.map(m => m.hours), 1);
        slides.push({ theme: 'month', html: `
            <div class="retro-s-kicker">Le mois le plus chargé</div>
            <div class="retro-s-big">${esc(s.bestMonth.long)}</div>
            <p class="retro-s-lead"><b>${fmtHours(s.bestMonth.hours)}</b> au compteur</p>
            <div class="retro-s-bars">${s.months.map(m => `<i class="${m.key === s.bestMonth.key ? 'is-top' : ''}" style="--h:${(m.hours / max * 100).toFixed(1)}%"><em>${esc(m.label)}</em></i>`).join('')}</div>` });
    }

    if (s.chantiers.length) {
        const top = s.chantiers[0];
        slides.push({ theme: 'chantier', html: `
            <div class="retro-s-kicker">${me ? 'Ton chantier n°1' : 'Le chantier n°1'}</div>
            <div class="retro-s-big">${esc(top.name)}</div>
            <p class="retro-s-lead"><b>${fmtHours(top.hours)}</b> · ${top.visits} passages</p>
            <ol class="retro-s-list">${s.chantiers.slice(1, 5).map((c, i) => `<li><span>${i + 2}</span>${esc(c.name)}<b>${fmtHours(c.hours)}</b></li>`).join('')}</ol>
            <p class="retro-s-sub">${s.chantierCount} chantiers différents au total.</p>` });
    }

    if (me && s.colleagues.length) {
        const top = s.colleagues[0];
        slides.push({ theme: 'team', html: `
            <div class="retro-s-kicker">Ton binôme de l'année</div>
            <div class="retro-s-big">${esc(top.name)}</div>
            <p class="retro-s-lead"><b>${top.days}</b> journées ensemble · ${fmtHours(top.hours)}</p>
            <div class="retro-s-chips">${s.colleagues.slice(1, 7).map(c => `<span>${esc(c.name)} · ${c.days} j</span>`).join('')}</div>
            <p class="retro-s-sub">Tu as travaillé avec ${s.colleagueCount} collègues différents.</p>` });
    }
    if (!me && s.team.length) {
        slides.push({ theme: 'team', html: `
            <div class="retro-s-kicker">L'équipe</div>
            <div class="retro-s-huge">${counter(s.peopleCount)}<small>personnes</small></div>
            <p class="retro-s-lead">${fmtInt(s.personDays)} journées de travail cumulées</p>
            ${s.busiestDay ? `<p class="retro-s-sub">Journée record : ${esc(fmtDay(s.busiestDay.key))}, ${s.busiestDay.people} personnes sur ${s.busiestDay.chantiers} chantiers.</p>` : ''}` });
    }

    if (s.km) {
        slides.push({ theme: 'road', html: `
            <div class="retro-s-kicker">Sur la route</div>
            <div class="retro-s-huge">${counter(s.km)}<small>km</small></div>
            <p class="retro-s-lead">${fmtHours(s.driveHours)} au volant, ${fmtInt(s.tripCount)} trajets</p>
            <div class="retro-s-road"><span style="--p:${Math.min(100, s.km / 40075 * 100).toFixed(2)}%"></span></div>
            <p class="retro-s-sub">${dec(s.km / 40075 * 100)} % du tour de la Terre 🌍</p>` });
    }

    if (me && (s.longestDay || s.earliest)) {
        slides.push({ theme: 'records', html: `
            <div class="retro-s-kicker">Tes records</div>
            <div class="retro-s-records">
                ${s.longestDay ? `<div><b>${fmtHours(s.longestDay.hours)}</b><span>plus longue journée</span><em>${esc(shortDay(s.longestDay.key))}</em></div>` : ''}
                ${s.streak.length > 1 ? `<div><b>${s.streak.length} jours</b><span>de suite sans pause</span><em>${esc(shortDay(s.streak.from))} → ${esc(shortDay(s.streak.to))}</em></div>` : ''}
                ${s.earliest ? `<div><b>${esc(s.earliest.time)}</b><span>départ le plus matinal</span><em>${esc(shortDay(s.earliest.key))}</em></div>` : ''}
                ${s.latest ? `<div><b>${esc(s.latest.time)}</b><span>fin la plus tardive</span><em>${esc(shortDay(s.latest.key))}</em></div>` : ''}
            </div>` });
    }

    if (s.milestones.length > 2) {
        slides.push({ theme: 'milestones', html: `
            <div class="retro-s-kicker">Les moments forts</div>
            <ol class="retro-s-timeline">${s.milestones.slice(0, 6).map(m => `<li><span>${m.icon}</span><div><b>${esc(m.title)}</b><em>${esc(shortDay(m.key))}</em></div></li>`).join('')}</ol>` });
    }

    if (me && s.personas.length) {
        slides.push({ theme: 'persona', html: `
            <div class="retro-s-kicker">Ton profil</div>
            <div class="retro-s-persona-main"><span>${s.personas[0].icon}</span>${esc(s.personas[0].title)}</div>
            <p class="retro-s-lead">${esc(s.personas[0].text)}</p>
            <div class="retro-s-personas">${s.personas.slice(1).map(p => `<div><span>${p.icon}</span><b>${esc(p.title)}</b><em>${esc(p.text)}</em></div>`).join('')}</div>` });
    }

    slides.push({ theme: 'outro', html: `
        <div class="retro-s-kicker">En résumé</div>
        <div class="retro-s-summary">
            <div><b>${fmtInt(s.totalHours)}</b><span>heures</span></div>
            <div><b>${fmtInt(s.daysWorked)}</b><span>jours</span></div>
            <div><b>${s.chantierCount}</b><span>chantiers</span></div>
            <div><b>${fmtInt(s.km)}</b><span>km</span></div>
        </div>
        <p class="retro-s-lead">Merci ${esc(who)} pour cette année ! 💜</p>
        <button type="button" class="retro-s-close-btn" data-close>Voir tous les détails</button>` });

    return slides;
}

export function openStory(s, name) {
    const slides = storySlides(s, name);
    const DURATION = 6500;
    const overlay = document.createElement('div');
    overlay.className = 'retro-story';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Rétrospective');
    overlay.innerHTML = `
        <div class="retro-story-frame">
            <div class="retro-story-progress">${slides.map(() => '<span><i></i></span>').join('')}</div>
            <button type="button" class="retro-story-x" data-close aria-label="Fermer">✕</button>
            <div class="retro-story-stage"></div>
            <button type="button" class="retro-story-nav is-prev" aria-label="Précédent"></button>
            <button type="button" class="retro-story-nav is-next" aria-label="Suivant"></button>
        </div>`;
    document.body.appendChild(overlay);
    document.body.classList.add('retro-story-open');
    const stage = overlay.querySelector('.retro-story-stage');
    const bars = [...overlay.querySelectorAll('.retro-story-progress i')];
    let index = -1, timer = null, startedAt = 0, remaining = DURATION, paused = false;

    const close = () => {
        clearTimeout(timer);
        document.removeEventListener('keydown', onKey);
        overlay.classList.add('is-leaving');
        document.body.classList.remove('retro-story-open');
        setTimeout(() => overlay.remove(), 250);
    };
    const schedule = (ms) => { clearTimeout(timer); startedAt = performance.now(); remaining = ms; timer = setTimeout(() => go(index + 1), ms); };
    const go = (i) => {
        if (i >= slides.length) { close(); return; }
        index = Math.max(0, i);
        const slide = slides[index];
        overlay.dataset.theme = slide.theme;
        stage.innerHTML = `<div class="retro-slide">${slide.html}</div>`;
        bars.forEach((b, k) => {
            b.style.animation = 'none';
            b.style.width = k < index ? '100%' : '0';
        });
        void bars[index].offsetWidth;
        bars[index].style.animation = `retro-progress ${DURATION}ms linear forwards`;
        animateCounters(stage);
        paused = false; overlay.classList.remove('is-paused');
        if (slide.theme === 'outro') confetti(overlay.querySelector('.retro-story-frame'));
        if (index === slides.length - 1) { clearTimeout(timer); bars[index].style.animation = 'none'; bars[index].style.width = '100%'; }
        else schedule(DURATION);
    };
    const togglePause = (on) => {
        if (index === slides.length - 1) return;
        paused = on;
        overlay.classList.toggle('is-paused', on);
        if (on) { clearTimeout(timer); remaining -= performance.now() - startedAt; }
        else schedule(Math.max(300, remaining));
    };
    const onKey = (e) => {
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowRight') go(index + 1);
        else if (e.key === 'ArrowLeft') go(index - 1);
        else if (e.key === ' ') { e.preventDefault(); togglePause(!paused); }
    };
    overlay.querySelector('.is-prev').onclick = () => go(index - 1);
    overlay.querySelector('.is-next').onclick = () => go(index + 1);
    overlay.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
    // Appui long = pause (comme les stories)
    let holdTimer = null;
    overlay.addEventListener('pointerdown', (e) => { if (e.target.closest('[data-close]')) return; holdTimer = setTimeout(() => togglePause(true), 250); });
    overlay.addEventListener('pointerup', () => { clearTimeout(holdTimer); if (paused) setTimeout(() => togglePause(false), 0); });
    document.addEventListener('keydown', onKey);
    go(0);
    overlay.querySelector('.retro-story-x').focus({ preventScroll: true });
}

/** Pluie de confettis (canvas posé dans `host`, retiré tout seul) */
export function confetti(host) {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas');
    c.className = 'retro-confetti';
    host.appendChild(c);
    const W = c.width = host.clientWidth * devicePixelRatio, H = c.height = host.clientHeight * devicePixelRatio;
    const ctx = c.getContext('2d');
    const colors = ['#fde68a', '#f472b6', '#a78bfa', '#67e8f9', '#86efac', '#fff'];
    const bits = Array.from({ length: 160 }, () => ({
        x: W * Math.random(), y: -H * Math.random() * 0.6, vx: (Math.random() - 0.5) * 3 * devicePixelRatio, vy: (2 + Math.random() * 3) * devicePixelRatio,
        s: (5 + Math.random() * 6) * devicePixelRatio, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, color: colors[(Math.random() * colors.length) | 0],
    }));
    const t0 = performance.now();
    const frame = (t) => {
        ctx.clearRect(0, 0, W, H);
        for (const b of bits) {
            b.x += b.vx; b.y += b.vy; b.vy += 0.04 * devicePixelRatio; b.r += b.vr;
            ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.color; ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); ctx.restore();
        }
        if (t - t0 < 4500 && c.isConnected) requestAnimationFrame(frame); else c.remove();
    };
    requestAnimationFrame(frame);
}

/** Course de l'année : barres qui se doublent mois après mois */
function raceHTML(s) {
    if (!s.race?.names.length || s.race.frames.length < 2) return '';
    return `
        <section class="retro-card retro-span-2 retro-race-card">
            <h3>La course de l'année <small>${s.race.kind === 'personnes' ? 'heures cumulées par personne' : 'heures cumulées par chantier'}</small></h3>
            <div class="retro-race" style="--n:${s.race.names.length}">
                ${s.race.names.map((n, i) => `<div class="retro-race-row" data-name="${esc(n)}" style="--i:${i}"><span class="retro-race-name">${esc(n)}</span><div class="retro-race-track"><i class="retro-race-c${i % 6}"></i></div><b>0</b></div>`).join('')}
            </div>
            <div class="retro-race-ctrl">
                <button type="button" class="retro-race-play" aria-label="Lecture">▶</button>
                <input type="range" min="0" max="${s.race.frames.length - 1}" value="0" aria-label="Mois">
                <span class="retro-race-month" aria-live="polite"></span>
            </div>
        </section>`;
}

function bindRace(root, s) {
    const card = root.querySelector('.retro-race-card');
    if (!card) return;
    const rows = new Map([...card.querySelectorAll('.retro-race-row')].map(r => [r.dataset.name, r]));
    const monthEl = card.querySelector('.retro-race-month');
    const slider = card.querySelector('input[type=range]');
    const play = card.querySelector('.retro-race-play');
    const final = Math.max(...Object.values(s.race.frames.at(-1).values), 1);
    let frame = 0, timer = null;
    const showFrame = (k) => {
        frame = k; slider.value = k;
        const f = s.race.frames[k];
        const max = Math.max(...Object.values(f.values), final * 0.15);
        const order = [...s.race.names].sort((a, b) => f.values[b] - f.values[a]);
        order.forEach((n, pos) => {
            const row = rows.get(n);
            row.style.setProperty('--pos', pos);
            row.querySelector('i').style.width = `${(f.values[n] / max * 100).toFixed(1)}%`;
            row.querySelector('b').textContent = fmtInt(f.values[n]) + ' h';
            row.classList.toggle('is-lead', pos === 0 && f.values[n] > 0);
        });
        monthEl.textContent = f.label;
    };
    const stop = () => { clearInterval(timer); timer = null; play.textContent = '▶'; play.setAttribute('aria-label', 'Lecture'); };
    const start = () => {
        if (frame >= s.race.frames.length - 1) showFrame(0);
        play.textContent = '❚❚'; play.setAttribute('aria-label', 'Pause');
        timer = setInterval(() => { if (!card.isConnected || frame >= s.race.frames.length - 1) { stop(); return; } showFrame(frame + 1); }, 900);
    };
    play.onclick = () => (timer ? stop() : start());
    slider.oninput = () => { stop(); showFrame(Number(slider.value)); };
    showFrame(0);
    // Démarre toute seule la première fois qu'elle apparaît à l'écran
    if ('IntersectionObserver' in window) {
        const raceObserver = new IntersectionObserver((items) => { if (items[0].isIntersecting) { raceObserver.disconnect(); setTimeout(start, 500); } }, { threshold: 0.5 });
        raceObserver.observe(card);
    } else showFrame(s.race.frames.length - 1);
}

function milestonesHTML(s) {
    if (s.milestones.length < 2) return '';
    return `
        <section class="retro-card retro-span-2">
            <h3>Les moments forts</h3>
            <ol class="retro-timeline">${s.milestones.map(m => `
                <li><span class="retro-timeline-dot">${m.icon}</span><time>${esc(shortDay(m.key))} ${m.key.slice(0, 4)}</time><b>${esc(m.title)}</b><small>${esc(m.text)}</small></li>`).join('')}
            </ol>
        </section>`;
}

function seasonsHTML(s) {
    if (!s.seasons?.some(x => x.hours)) return '';
    const max = Math.max(...s.seasons.map(x => x.hours), 1);
    return `
        <section class="retro-card retro-span-2">
            <h3>Les 4 saisons</h3>
            <div class="retro-seasons">${s.seasons.map(x => `
                <div class="retro-season is-${x.id}${x.hours === max ? ' is-top' : ''}">
                    <span class="retro-season-i">${x.icon}</span>
                    <b>${esc(x.name)}</b>
                    <strong>${fmtInt(x.hours)} h</strong>
                    <div class="retro-season-bar"><i style="--w:${(x.hours / max * 100).toFixed(1)}%"></i></div>
                    <small>${x.days} ${s.scope === 'me' ? 'jours' : 'journées'} · ${dec(x.avgDay)} h / jour</small>
                    ${x.top ? `<small>Chantier phare : <em>${esc(x.top)}</em></small>` : ''}
                </div>`).join('')}
            </div>
        </section>`;
}

function monthDetailHTML(s, m) {
    const i = s.months.indexOf(m);
    const prev = s.months[i - 1];
    const diff = prev && prev.hours ? (m.hours - prev.hours) / prev.hours * 100 : null;
    return `
        <div class="retro-month-detail">
            <div class="retro-month-head"><b>${esc(m.long)}</b>${diff != null ? `<span class="${diff >= 0 ? 'is-up' : 'is-down'}">${diff >= 0 ? '▲' : '▼'} ${dec(Math.abs(diff), 0)} % vs ${esc(prev.label)}</span>` : ''}</div>
            <div class="retro-month-stats">
                <div><b>${fmtHours(m.hours)}</b><small>travaillées</small></div>
                <div><b>${m.days}</b><small>jours</small></div>
                <div><b>${m.chantierCount}</b><small>chantiers</small></div>
                <div><b>${fmtInt(m.km)}</b><small>km</small></div>
                ${s.scope === 'team' ? `<div><b>${m.people}</b><small>personnes</small></div>` : ''}
                ${m.newChantiers ? `<div><b>${m.newChantiers}</b><small>nouveaux chantiers</small></div>` : ''}
            </div>
            ${m.top.length ? `<p>Top : ${m.top.map((c, k) => `<span>${k + 1}. ${esc(c.name)} <em>${fmtHours(c.hours)}</em></span>`).join('')}</p>` : ''}
        </div>`;
}

// ---------------------------------------------------------------------------------------------
// TABLEAU DE BORD
// ---------------------------------------------------------------------------------------------

function monthsChart(s) {
    const max = Math.max(...s.months.map(m => m.hours), 1);
    return `
        <div class="retro-bars">
            ${s.months.map(m => `
                <button type="button" class="retro-bar${s.bestMonth?.key === m.key ? ' is-top' : ''}" data-month="${m.key}" title="${esc(m.long)} : ${fmtHours(m.hours)} · ${m.days} jours">
                    <b>${m.hours ? fmtInt(m.hours) : ''}</b>
                    <i style="--h:${(m.hours / max * 100).toFixed(1)}%"></i>
                    <em>${esc(m.label)}${m.key.endsWith('-01') || m === s.months[0] ? `<small>${m.year}</small>` : ''}</em>
                </button>`).join('')}
        </div>
        <div class="retro-month-slot"></div>`;
}

function calendarHeatmap(s) {
    const byDay = new Map(s.daily.map(d => [d.key, d]));
    const from = new Date(`${s.period.from}T12:00:00`), to = new Date(`${s.period.to}T12:00:00`);
    const start = new Date(from); start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    const max = Math.max(...s.daily.map(d => d.hours), 1);
    const level = (h) => !h ? 0 : Math.min(4, Math.ceil(h / max * 4));
    const weeks = [];
    const monthLabels = [];
    let lastMonth = -1;
    for (const d = new Date(start); d <= to; d.setDate(d.getDate() + 7)) {
        const cells = [];
        for (let i = 0; i < 7; i++) {
            const day = new Date(d); day.setDate(d.getDate() + i);
            const k = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
            const out = day < from || day > to;
            const info = byDay.get(k);
            cells.push(out ? '<i class="is-out"></i>' : `<i class="l${level(info?.hours)}" title="${esc(fmtDay(k))}${info ? ` : ${fmtHours(info.hours)}${s.scope === 'team' ? ` · ${info.people} pers.` : ''}` : ' : —'}"></i>`);
        }
        const mid = new Date(d); mid.setDate(d.getDate() + 3);
        if (mid.getMonth() !== lastMonth && mid >= from && mid <= to) { monthLabels.push(`<span style="grid-column:${weeks.length + 1}">${MONTHS_FR[mid.getMonth()]}</span>`); lastMonth = mid.getMonth(); }
        weeks.push(`<div class="retro-cal-week">${cells.join('')}</div>`);
    }
    return `
        <div class="retro-cal-scroll">
            <div class="retro-cal" style="--weeks:${weeks.length}">
                <div class="retro-cal-months">${monthLabels.join('')}</div>
                <div class="retro-cal-days"><span>L</span><span></span><span>M</span><span></span><span>V</span><span></span><span>D</span></div>
                <div class="retro-cal-grid">${weeks.join('')}</div>
            </div>
        </div>
        <div class="retro-legend">Moins <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> Plus</div>`;
}

function activityHeatmap(s) {
    const hours = [];
    for (let h = 5; h <= 20; h++) hours.push(h);
    const max = Math.max(...s.activity.flat(), 0.01);
    return `
        <div class="retro-act" style="--cols:${hours.length}">
            <span></span>${hours.map(h => `<span class="retro-act-h">${h % 2 ? '' : h + 'h'}</span>`).join('')}
            ${s.activity.map((row, d) => `<span class="retro-act-d">${WEEKDAYS_FR[d].slice(0, 3)}</span>${hours.map(h => {
                const v = row[h] || 0;
                return `<i style="--a:${(v / max).toFixed(3)}" title="${WEEKDAYS_FR[d]} ${h}h–${h + 1}h : ${fmtHours(v)}"></i>`;
            }).join('')}`).join('')}
        </div>`;
}

function weekdayChart(s) {
    const max = Math.max(...s.weekdays.map(w => w.hours), 1);
    return `<div class="retro-hbars">${s.weekdays.map(w => `
        <div class="retro-hbar${s.bestWeekday === w.name ? ' is-top' : ''}">
            <span>${esc(w.name)}</span><div><i style="--w:${(w.hours / max * 100).toFixed(1)}%"></i></div><b>${fmtInt(w.hours)} h</b>
        </div>`).join('')}</div>`;
}

function chantierChart(s) {
    if (!s.chantiers.length) return '<p class="retro-empty">Aucun chantier sur la période.</p>';
    const max = s.chantiers[0].hours || 1;
    return `<ol class="retro-rank">${s.chantiers.map((c, i) => `
        <li>
            <span class="retro-rank-n">${i + 1}</span>
            <div class="retro-rank-main">
                <div class="retro-rank-top"><b>${esc(c.name)}</b><span>${fmtHours(c.hours)}</span></div>
                <div class="retro-rank-bar"><i style="--w:${(c.hours / max * 100).toFixed(1)}%"></i></div>
                <small>${c.visits} jour${c.visits > 1 ? 's' : ''}${s.scope === 'team' ? ` · ${c.people} pers.` : ''} · ${dec(c.share * 100)} % du temps</small>
            </div>
        </li>`).join('')}</ol>`;
}

function donut(s) {
    const top = s.chantiers.slice(0, 5);
    const rest = Math.max(0, 1 - top.reduce((a, c) => a + c.share, 0));
    const parts = [...top.map(c => ({ name: c.name, share: c.share })), ...(rest > 0.001 ? [{ name: 'Autres', share: rest }] : [])];
    const R = 54, C = 2 * Math.PI * R;
    let offset = 0;
    const arcs = parts.map((p, i) => {
        const len = p.share * C;
        const arc = `<circle r="${R}" cx="70" cy="70" class="retro-donut-${i}" stroke-dasharray="${Math.max(0, len - 2)} ${C}" stroke-dashoffset="${-offset}"><title>${esc(p.name)} : ${dec(p.share * 100)} %</title></circle>`;
        offset += len;
        return arc;
    }).join('');
    return `
        <div class="retro-donut">
            <svg viewBox="0 0 140 140" role="img" aria-label="Répartition du temps par chantier"><g transform="rotate(-90 70 70)">${arcs}</g>
                <text x="70" y="66" text-anchor="middle" class="retro-donut-v">${s.chantierCount}</text><text x="70" y="84" text-anchor="middle" class="retro-donut-l">chantiers</text></svg>
            <ul>${parts.map((p, i) => `<li><i class="retro-donut-${i}"></i>${esc(p.name)}<b>${dec(p.share * 100, 0)} %</b></li>`).join('')}</ul>
        </div>`;
}

function kmChart(s) {
    const max = Math.max(...s.months.map(m => m.km), 1);
    const W = 600, H = 150, n = s.months.length;
    const x = (i) => n > 1 ? 20 + i * (W - 40) / (n - 1) : W / 2;
    const y = (v) => H - 24 - (v / max) * (H - 50);
    const pts = s.months.map((m, i) => [x(i), y(m.km)]);
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const area = `${line} L${x(n - 1).toFixed(1)},${H - 24} L${x(0).toFixed(1)},${H - 24} Z`;
    return `
        <svg class="retro-line" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Kilomètres par mois">
            <path class="retro-line-area" d="${area}"/><path class="retro-line-path" d="${line}"/>
            ${pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5"><title>${esc(s.months[i].long)} : ${fmtInt(s.months[i].km)} km</title></circle>`).join('')}
        </svg>
        <div class="retro-line-labels">${s.months.map(m => `<span>${esc(m.label)}</span>`).join('')}</div>`;
}

function startHistogram(s) {
    const hours = []; for (let h = 5; h <= 14; h++) hours.push(h);
    const max = Math.max(...hours.map(h => s.startHist[h]), 1);
    return `<div class="retro-mini-bars">${hours.map(h => `<div title="${s.startHist[h]} pointages commencés entre ${h}h et ${h + 1}h"><i style="--h:${(s.startHist[h] / max * 100).toFixed(1)}%"></i><em>${h}h</em></div>`).join('')}</div>`;
}

function teamTable(s) {
    if (!s.team.length) return '';
    const max = s.team[0].hours || 1;
    return `
        <section class="retro-card retro-span-2">
            <h3>Classement de l'équipe</h3>
            <div class="retro-table-wrap"><table class="retro-table">
                <thead><tr><th>#</th><th>Personne</th><th class="num">Heures</th><th class="num">Jours</th><th class="num">Chantiers</th><th class="num">km</th></tr></thead>
                <tbody>${s.team.map((p, i) => `<tr>
                    <td>${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td>
                    <td><div class="retro-table-name">${esc(p.name)}<i style="--w:${(p.hours / max * 100).toFixed(1)}%"></i></div></td>
                    <td class="num"><b>${fmtInt(p.hours)}</b></td><td class="num">${p.days}</td><td class="num">${p.chantiers}</td><td class="num">${fmtInt(p.km)}</td>
                </tr>`).join('')}</tbody>
            </table></div>
        </section>`;
}

function kpi(icon, value, label, sub = '', digits = 0) {
    return `<div class="retro-kpi"><span class="retro-kpi-i">${icon}</span><b>${counter(value, digits)}</b><span>${label}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
}

/**
 * Affiche la rétrospective dans `container`.
 * @param {HTMLElement} container
 * @param {object} s résultat de computeRetrospective
 * @param {{ name?: string, controls?: string }} o controls : HTML ajouté dans l'en-tête (choix Moi / Équipe…)
 */
export function renderRetrospective(container, s, { name = '', controls = '' } = {}) {
    const me = s.scope === 'me';
    const empty = !s.entries;
    container.innerHTML = `
        <div class="retro">
            <header class="retro-hero">
                <div class="retro-hero-bg" aria-hidden="true"><span></span><span></span><span></span></div>
                <div class="retro-hero-top">${controls}</div>
                <p class="retro-hero-kicker">Rétrospective ${me ? 'personnelle' : 'de l\'équipe'}</p>
                <h1>${esc(periodLabel(s.period))}</h1>
                <p class="retro-hero-lead">${empty ? 'Aucun pointage sur cette période.' : me
                    ? `${esc(firstName(name))}, <b>${fmtInt(s.totalHours)} heures</b> de travail, <b>${s.chantierCount} chantiers</b> et <b>${fmtInt(s.km)} km</b> parcourus.`
                    : `<b>${s.peopleCount} personnes</b>, <b>${fmtInt(s.totalHours)} heures</b> de travail sur <b>${s.chantierCount} chantiers</b>.`}</p>
                ${empty ? '' : '<button type="button" class="retro-play" data-story><span>▶</span> Lancer la story</button>'}
            </header>
            ${empty ? '' : `
            <div class="retro-kpis">
                ${kpi('⏱️', s.totalHours, 'heures travaillées', `${dec(s.avgDayHours)} h / journée`)}
                ${kpi('📅', me ? s.daysWorked : s.personDays, me ? 'jours travaillés' : 'journées-personnes', me ? `sur ${s.period.workingDays} jours ouvrables` : `${s.daysWorked} jours d'activité`)}
                ${kpi('🏠', s.chantierCount, 'chantiers', s.chantiers[0] ? `n°1 : ${esc(s.chantiers[0].name)}` : '')}
                ${kpi('🚐', s.km, 'km parcourus', `${fmtHours(s.driveHours)} de route`)}
                ${me ? kpi('🤝', s.colleagueCount, 'collègues', s.colleagues[0] ? `surtout ${esc(s.colleagues[0].name)}` : '') : kpi('👥', s.peopleCount, 'personnes', `${fmtInt(s.entries)} pointages`)}
                ${kpi('🔥', s.streak.length, 'jours d\'affilée', s.streak.from ? `du ${shortDay(s.streak.from)} au ${shortDay(s.streak.to)}` : '')}
            </div>

            <div class="retro-grid">
                <section class="retro-card retro-span-2">
                    <h3>Heures par mois <small>touchez un mois pour le détail</small></h3>
                    ${monthsChart(s)}
                </section>

                ${raceHTML(s)}

                <section class="retro-card retro-span-2">
                    <h3>Calendrier de l'année <small>${me ? 'heures par jour' : 'heures cumulées par jour'}</small></h3>
                    ${calendarHeatmap(s)}
                </section>

                <section class="retro-card">
                    <h3>Top chantiers</h3>
                    ${chantierChart(s)}
                </section>

                <section class="retro-card">
                    <h3>Répartition du temps</h3>
                    ${donut(s)}
                </section>

                <section class="retro-card">
                    <h3>Quand ${me ? 'tu travailles' : 'on travaille'} <small>jour × heure</small></h3>
                    ${activityHeatmap(s)}
                </section>

                <section class="retro-card">
                    <h3>Jours de la semaine</h3>
                    ${weekdayChart(s)}
                    <h4>Heure de début des pointages</h4>
                    ${startHistogram(s)}
                </section>

                ${milestonesHTML(s)}
                ${seasonsHTML(s)}

                ${s.km ? `<section class="retro-card retro-span-2">
                    <h3>Kilomètres par mois <small>${fmtInt(s.km)} km · ${fmtInt(s.tripCount)} trajets</small></h3>
                    ${kmChart(s)}
                </section>` : ''}

                ${me ? `
                <section class="retro-card">
                    <h3>Records</h3>
                    <ul class="retro-records">
                        ${s.longestDay ? `<li><span>💪</span><div><b>${fmtHours(s.longestDay.hours)}</b> — plus longue journée<small>${esc(fmtDay(s.longestDay.key))} · ${s.longestDay.chantiers} chantier${s.longestDay.chantiers > 1 ? 's' : ''}</small></div></li>` : ''}
                        ${s.bestWeek ? `<li><span>📈</span><div><b>${fmtHours(s.bestWeek.hours)}</b> — meilleure semaine<small>semaine du ${esc(shortDay(s.bestWeek.key))}</small></div></li>` : ''}
                        ${s.streak.length > 1 ? `<li><span>🔥</span><div><b>${s.streak.length} jours</b> d'affilée<small>du ${esc(shortDay(s.streak.from))} au ${esc(shortDay(s.streak.to))}</small></div></li>` : ''}
                        ${s.earliest ? `<li><span>🌅</span><div><b>${esc(s.earliest.time)}</b> — départ le plus tôt<small>${esc(fmtDay(s.earliest.key))}</small></div></li>` : ''}
                        ${s.latest ? `<li><span>🌙</span><div><b>${esc(s.latest.time)}</b> — fin la plus tardive<small>${esc(fmtDay(s.latest.key))}</small></div></li>` : ''}
                        ${s.avgStartMin != null ? `<li><span>⏰</span><div><b>${fmtHours(s.avgStartMin / 60)} → ${fmtHours(s.avgEndMin / 60)}</b> — journée type<small>début et fin moyens</small></div></li>` : ''}
                    </ul>
                </section>
                <section class="retro-card">
                    <h3>Mes collègues</h3>
                    ${s.colleagues.length ? `<ol class="retro-rank is-compact">${s.colleagues.map((c, i) => `<li><span class="retro-rank-n">${i + 1}</span><div class="retro-rank-main"><div class="retro-rank-top"><b>${esc(c.name)}</b><span>${c.days} j</span></div><div class="retro-rank-bar"><i style="--w:${(c.days / s.colleagues[0].days * 100).toFixed(1)}%"></i></div></div></li>`).join('')}</ol>` : '<p class="retro-empty">Toujours en solo !</p>'}
                </section>
                <section class="retro-card retro-span-2">
                    <h3>Mon profil</h3>
                    <div class="retro-personas">${s.personas.map(p => `<div><span>${p.icon}</span><b>${esc(p.title)}</b><small>${esc(p.text)}</small></div>`).join('')}</div>
                </section>` : `
                <section class="retro-card retro-span-2">
                    <h3>Records de l'équipe</h3>
                    <ul class="retro-records is-row">
                        ${s.busiestDay ? `<li><span>🏆</span><div><b>${s.busiestDay.people} personnes</b> le même jour<small>${esc(fmtDay(s.busiestDay.key))} · ${fmtHours(s.busiestDay.hours)}</small></div></li>` : ''}
                        ${s.bestWeek ? `<li><span>📈</span><div><b>${fmtHours(s.bestWeek.hours)}</b> — semaine record<small>semaine du ${esc(shortDay(s.bestWeek.key))}</small></div></li>` : ''}
                        ${s.bestMonth ? `<li><span>📆</span><div><b>${esc(s.bestMonth.long)}</b> — mois record<small>${fmtHours(s.bestMonth.hours)}</small></div></li>` : ''}
                        ${s.streak.length > 1 ? `<li><span>🔥</span><div><b>${s.streak.length} jours</b> d'activité d'affilée<small>du ${esc(shortDay(s.streak.from))} au ${esc(shortDay(s.streak.to))}</small></div></li>` : ''}
                    </ul>
                </section>
                ${teamTable(s)}`}

                ${s.fun.length ? `<section class="retro-card retro-span-2">
                    <h3>Pour se rendre compte</h3>
                    <div class="retro-fun">${s.fun.map(f => `<div><span>${f.icon}</span><b>${esc(f.value)}</b><small>${esc(f.text)}</small></div>`).join('')}</div>
                </section>` : ''}
            </div>`}
        </div>`;

    container.querySelector('[data-story]')?.addEventListener('click', () => openStory(s, name));
    // Détail d'un mois
    const slot = container.querySelector('.retro-month-slot');
    container.querySelectorAll('[data-month]').forEach(btn => btn.onclick = () => {
        const open = btn.classList.contains('is-open');
        container.querySelectorAll('[data-month]').forEach(b => { b.classList.remove('is-open'); b.setAttribute('aria-pressed', 'false'); });
        if (open) { slot.innerHTML = ''; return; }
        btn.classList.add('is-open'); btn.setAttribute('aria-pressed', 'true');
        slot.innerHTML = monthDetailHTML(s, s.months.find(m => m.key === btn.dataset.month));
    });
    bindRace(container, s);

    // Les compteurs et barres s'animent quand ils entrent à l'écran
    const root = container.querySelector('.retro');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((items) => items.forEach(it => {
            if (!it.isIntersecting) return;
            it.target.classList.add('is-visible');
            animateCounters(it.target);
            io.unobserve(it.target);
        }), { threshold: 0.15 });
        root.querySelectorAll('.retro-kpis, .retro-card').forEach(el => io.observe(el));
    } else {
        root.querySelectorAll('.retro-kpis, .retro-card').forEach(el => el.classList.add('is-visible'));
        animateCounters(root);
    }
}
