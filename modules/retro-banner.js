// Carte « Rétrospective » des tableaux de bord (employé et admin) : ouvre la page Rétrospective.
// Styles : styles/app.css > « Rétrospective : carte des tableaux de bord ».
import { navigateTo } from "../app.js";

/** HTML de la carte. `team` : texte et ouverture sur la vue Équipe (admin). */
export function retroBannerHTML({ team = false } = {}) {
    return `
        <button type="button" class="retro-banner" data-retro-banner="${team ? 'team' : 'me'}">
            <span class="retro-banner-glow" aria-hidden="true"></span>
            <span class="retro-banner-icon" aria-hidden="true">✨</span>
            <span class="retro-banner-text">
                <b>${team ? 'La rétrospective de l\'équipe est prête' : 'Ta rétrospective est prête'}</b>
                <small>${team ? 'L\'année de toute l\'équipe depuis décembre 2025 : heures, chantiers, classement, records' : 'Ton année depuis décembre 2025 en story : heures, chantiers, km, records'}</small>
            </span>
            <span class="retro-banner-cta">Voir <span aria-hidden="true">▶</span></span>
        </button>`;
}

/** Branche le clic de la carte posée dans `root` */
export function bindRetroBanner(root) {
    const btn = root.querySelector('[data-retro-banner]');
    if (btn) btn.onclick = () => navigateTo('user-retrospective', { scope: btn.dataset.retroBanner });
}
