import { updatesLog } from './modules/updates-data.js';
import { installNativeFileSaving } from './modules/native-files.js';

const APP_VERSION = 'v4.21.0';

// Appli Android / iPhone : PDF et CSV proposés dans le menu « Partager » du téléphone
installNativeFileSaving();

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-app.js";
import { getAuth, initializeAuth, indexedDBLocalPersistence, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-auth.js";
import { getFirestore, doc, getDoc, getDocFromCache, setDoc, serverTimestamp, updateDoc, deleteField, initializeFirestore, CACHE_SIZE_UNLIMITED, persistentLocalCache, persistentMultipleTabManager, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-firestore.js";

// L'événement d'installation (beforeinstallprompt) est capturé dans index.html, avant le chargement de Firebase.

// --- THÈMES ---
// Chaque thème pilote une ambiance complète : couleurs, typographie, arrondis, ombres et décor (voir styles/app.css > 11).
// - group 'color'    : thème de couleur, suit le mode clair / sombre choisi
// - group 'ambiance' : univers complet avec son propre mode, ignore le réglage clair / sombre
// - cat            : thème Chat (illustrations dans themes/chat), suit le mode clair / sombre avec ses couleurs de nuit
// - skin             : posé sur <html data-skin="…"> pour les effets propres au thème (fonds animés, néons…)
// - fonts            : polices Google chargées à la demande, uniquement quand le thème est choisi
// Les clés sont conservées pour rester compatibles avec le choix déjà enregistré par chaque utilisateur.
const lightBase = { '--color-background': '#f5f6f8', '--color-surface': '#ffffff', '--color-text-base': '#0f172a', '--color-text-muted': '#64748b', '--color-border': '#e4e7ec' };

// Les url() posées dans des variables CSS se résolvent depuis styles/app.css : on passe donc des adresses absolues
const asset = file => new URL(file, document.baseURI).href;

// Personnalité d'un thème de couleur : police des titres + échelle d'arrondi
const colorTheme = (name, tagline, primary, hover, display, radius, fonts = []) => ({
    name, tagline, preview: primary, group: 'color', skin: 'color', fonts,
    colors: {
        ...lightBase,
        '--color-primary': primary,
        '--color-primary-hover': hover,
        '--font-display': display,
        '--radius-scale': radius,
    }
});

export const themes = {
    neutre:   colorTheme('Indigo',   'Sobre et net',     '#4f46e5', '#4338ca', "'Inter', sans-serif", '1'),
    ocean:    colorTheme('Océan',    'Doux et arrondi',  '#0e7490', '#155e75', "'Manrope', sans-serif", '1.4', ['Manrope:wght@600;700;800']),
    limonade: colorTheme('Émeraude', 'Frais et naturel', '#047857', '#065f46', "'DM Sans', sans-serif", '1.1', ['DM+Sans:wght@500;600;700']),
    violette: colorTheme('Violet',   'Moderne',          '#7c3aed', '#6d28d9', "'Sora', sans-serif", '1.2', ['Sora:wght@500;600;700']),
    magenta:  colorTheme('Prune',    'Élégant',          '#a21caf', '#86198f', "'Fraunces', serif", '1.3', ['Fraunces:opsz,wght@9..144,600;9..144,700']),
    rubis:    colorTheme('Rubis',    'Tranchant',        '#be123c', '#9f1239', "'Space Grotesk', sans-serif", '0.5', ['Space+Grotesk:wght@500;600;700']),
    soleil:   colorTheme('Ambre',    'Chaleureux',       '#c2410c', '#9a3412', "'Outfit', sans-serif", '1', ['Outfit:wght@500;600;700']),
    carbone:  {
        name: 'Sombre', tagline: 'Toujours sombre', preview: '#0f172a', dark: true, group: 'color', skin: 'color',
        colors: { '--color-primary': '#6366f1', '--color-primary-hover': '#818cf8', '--color-background': '#0b1120', '--color-surface': '#111827', '--color-text-base': '#e5e7eb', '--color-text-muted': '#94a3b8', '--color-border': '#1f2937' }
    },
    // Thème « Chat » : illustrations dans themes/chat (scripts/theme-chat.py), suit le mode Clair / Sombre
    chat: {
        name: 'Chat',
        tagline: 'Jour roux, nuit noire',
        preview: '#E9965A',
        previewBackground: `#FBEBD8 url("${asset('./themes/chat/chat-coucou-jour.svg')}") center 22% / 230% no-repeat`,
        group: 'ambiance',
        cat: true,
        colors: {
            '--color-primary': '#B45F25',
            '--color-primary-hover': '#984D1C',
            '--color-background': '#FBF3E8',
            '--color-surface': 'rgba(255, 252, 247, 0.88)',
            '--color-text-base': '#3B2416',
            '--color-text-muted': '#86624C',
            '--color-border': 'rgba(150, 100, 60, 0.2)',
            '--glass-blur': 'blur(10px)',
        },
        darkColors: {
            '--color-primary': '#7C6BD6',
            '--color-primary-hover': '#9787EA',
            '--color-background': '#14151F',
            '--color-surface': 'rgba(30, 32, 46, 0.88)',
            '--color-text-base': '#ECE9F5',
            '--color-text-muted': '#A6A9C4',
            '--color-border': 'rgba(160, 165, 210, 0.16)',
            '--glass-blur': 'blur(10px)',
        }
    },
    cyber: {
        name: 'Cyber',
        tagline: 'Minimal, néon vert',
        preview: '#22e584',
        group: 'ambiance',
        skin: 'cyber',
        dark: true,
        fonts: ['Space+Grotesk:wght@400;500;600;700'],
        previewBackground: 'linear-gradient(rgba(34, 229, 132, 0.08) 1px, transparent 1px) 0 0 / 10px 10px, linear-gradient(90deg, rgba(34, 229, 132, 0.08) 1px, transparent 1px) 0 0 / 10px 10px, #08090b',
        colors: {
            '--color-primary': '#22e584',
            '--color-primary-hover': '#5cffaa',
            '--color-on-primary': '#04140b',
            '--color-background': '#08090b',
            '--color-surface': '#0f1114',
            '--color-text-base': '#e6e8eb',
            '--color-text-muted': '#7d858f',
            '--color-border': '#1d2126',
            '--sidebar-bg': '#050607',
            '--sidebar-bg-2': '#14171b',
            '--sidebar-active-bg': 'rgba(34, 229, 132, 0.08)',
            '--font-sans': "'Space Grotesk', 'Inter', sans-serif",
            '--font-display': "'JetBrains Mono', monospace",
            '--radius-scale': '0.25',
        }
    },
    nuit: {
        name: 'Nuit Étoilée',
        tagline: 'Ciel, étoiles, verre',
        preview: '#6d7dff',
        group: 'ambiance',
        skin: 'nuit',
        dark: true,
        glass: true,
        fonts: ['Sora:wght@400;500;600;700'],
        previewBackground: 'radial-gradient(1.5px 1.5px at 20% 30%, #fff, transparent), radial-gradient(1px 1px at 70% 20%, #fff, transparent), radial-gradient(1px 1px at 45% 70%, #ffd479, transparent), radial-gradient(1.5px 1.5px at 85% 60%, #fff, transparent), radial-gradient(120% 80% at 80% 0%, #2a1f6b, transparent 60%), linear-gradient(180deg, #0a0f2c, #05071a)',
        colors: {
            '--color-primary': '#6d7dff',
            '--color-primary-hover': '#8a97ff',
            '--color-background': '#05071a',
            '--color-surface': 'rgba(18, 24, 62, 0.62)',
            '--color-text-base': '#eef0ff',
            '--color-text-muted': '#9aa3cf',
            '--color-border': 'rgba(150, 165, 255, 0.16)',
            '--sidebar-bg': '#070a24',
            '--sidebar-bg-2': '#151b4a',
            '--sidebar-active-bg': 'rgba(109, 125, 255, 0.16)',
            '--glass-blur': 'blur(14px)',
            '--font-sans': "'Sora', 'Inter', sans-serif",
            '--font-display': "'Sora', sans-serif",
            '--radius-scale': '1.6',
        }
    },
    arcade: {
        name: 'Arcade 8-bit',
        tagline: 'Rétro, pixels, néons',
        preview: '#ff2e88',
        group: 'ambiance',
        skin: 'arcade',
        dark: true,
        fonts: ['Press+Start+2P', 'Pixelify+Sans:wght@500;600;700'],
        previewBackground: 'repeating-linear-gradient(90deg, rgba(0, 240, 255, 0.35) 0 1px, transparent 1px 12px) 0 100% / 100% 40% no-repeat, linear-gradient(transparent 58%, rgba(255, 46, 136, 0.6) 58%, rgba(255, 46, 136, 0.6) 60%, transparent 60%), linear-gradient(180deg, #12022e, #2b0645)',
        colors: {
            '--color-primary': '#ff2e88',
            '--color-primary-hover': '#ff5ca3',
            '--color-background': '#0d0221',
            '--color-surface': '#1a0838',
            '--color-text-base': '#f6f0ff',
            '--color-text-muted': '#b39ddb',
            '--color-border': '#3b1a6e',
            '--color-success': '#2ee87a',
            '--color-warning': '#ffb020',
            '--color-danger': '#ff3b5c',
            '--sidebar-bg': '#08011a',
            '--sidebar-bg-2': '#22094a',
            '--sidebar-active-bg': 'rgba(0, 240, 255, 0.1)',
            '--font-display': "'Pixelify Sans', monospace",
            '--font-pixel': "'Press Start 2P', monospace",
            '--radius-scale': '0',
        }
    },
    carnet: {
        name: 'Carnet',
        tagline: 'Papier quadrillé, encre bleue',
        preview: '#2449a8',
        group: 'ambiance',
        skin: 'carnet',
        fonts: ['Kalam:wght@400;700'],
        previewBackground: 'linear-gradient(90deg, transparent 14px, rgba(220, 60, 60, 0.45) 14px, rgba(220, 60, 60, 0.45) 15px, transparent 15px), linear-gradient(rgba(70, 110, 190, 0.18) 1px, transparent 1px) 0 0 / 8px 8px, linear-gradient(90deg, rgba(70, 110, 190, 0.18) 1px, transparent 1px) 0 0 / 8px 8px, #fbf8ef',
        colors: {
            '--color-primary': '#2449a8',
            '--color-primary-hover': '#1b3887',
            '--color-background': '#fbf8ef',
            '--color-surface': '#fffdf6',
            '--color-text-base': '#1d2742',
            '--color-text-muted': '#6b6a62',
            '--color-border': '#e2dac4',
            '--sidebar-bg': '#1d2742',
            '--sidebar-bg-2': '#2c3a5e',
            '--sidebar-active-bg': 'rgba(255, 255, 255, 0.1)',
            '--font-display': "'Kalam', cursive",
            '--radius-scale': '0.6',
        }
    },
    aurore: {
        name: 'Aurore boréale',
        tagline: 'Voiles verts et violets',
        preview: '#3ee6b0',
        group: 'ambiance',
        skin: 'aurore',
        dark: true,
        glass: true,
        fonts: ['Outfit:wght@400;500;600;700'],
        previewBackground: 'radial-gradient(60% 40% at 30% 30%, rgba(62, 230, 176, 0.55), transparent 70%), radial-gradient(50% 40% at 75% 25%, rgba(150, 90, 255, 0.5), transparent 70%), linear-gradient(180deg, #071526, #03070f)',
        colors: {
            '--color-primary': '#3ee6b0',
            '--color-primary-hover': '#72f2c9',
            '--color-on-primary': '#03140e',
            '--color-background': '#03070f',
            '--color-surface': 'rgba(14, 26, 44, 0.6)',
            '--color-text-base': '#e8f4f2',
            '--color-text-muted': '#8fa9b8',
            '--color-border': 'rgba(120, 220, 200, 0.14)',
            '--sidebar-bg': '#040a16',
            '--sidebar-bg-2': '#10213a',
            '--sidebar-active-bg': 'rgba(62, 230, 176, 0.12)',
            '--glass-blur': 'blur(16px)',
            '--font-sans': "'Outfit', 'Inter', sans-serif",
            '--font-display': "'Outfit', sans-serif",
            '--radius-scale': '1.4',
        }
    },
    sakura: {
        name: 'Sakura',
        tagline: 'Rose pâle, pétales qui tombent',
        preview: '#d6457a',
        group: 'ambiance',
        skin: 'sakura',
        fonts: ['Zen+Maru+Gothic:wght@500;700'],
        previewBackground: 'radial-gradient(4px 2.5px at 20% 30%, #f4a6c0, transparent), radial-gradient(4px 2.5px at 70% 55%, #f7b9cd, transparent), radial-gradient(3px 2px at 45% 80%, #f4a6c0, transparent), radial-gradient(90% 60% at 100% 0%, #ffd9e5, transparent 70%), #fff6f8',
        colors: {
            '--color-primary': '#c73a6d',
            '--color-primary-hover': '#a82d5a',
            '--color-background': '#fff6f8',
            '--color-surface': 'rgba(255, 255, 255, 0.86)',
            '--color-text-base': '#3d1f2b',
            '--color-text-muted': '#8f6676',
            '--color-border': '#f3d9e2',
            '--sidebar-bg': '#4a2234',
            '--sidebar-bg-2': '#6b3249',
            '--sidebar-active-bg': 'rgba(255, 190, 215, 0.16)',
            '--font-display': "'Zen Maru Gothic', sans-serif",
            '--radius-scale': '1.5',
        }
    },
    // Thème « Esprit de Noël » (clé « hiver » gardée) : illustrations dans themes/noel, traîneau et lutins qui traversent l'écran
    hiver: {
        name: 'Esprit de Noël',
        tagline: 'Père Noël, lutins et neige',
        preview: '#d93848',
        group: 'ambiance',
        skin: 'hiver',
        decor: 'noel',
        dark: true,
        fonts: ['Fredoka:wght@500;600;700'],
        previewBackground: `url("${asset('./themes/noel/traineau.svg')}") 50% 30% / 92% no-repeat, url("${asset('./themes/noel/paysage.svg')}") bottom / 160% no-repeat, radial-gradient(1.5px 1.5px at 15% 20%, #fff, transparent), radial-gradient(2px 2px at 60% 75%, #fff, transparent), radial-gradient(1.5px 1.5px at 85% 15%, #fff, transparent), linear-gradient(180deg, #0c2340, #12395f)`,
        colors: {
            '--color-primary': '#d93848',
            '--color-primary-hover': '#ec5462',
            '--color-background': '#0a1d33',
            '--color-surface': '#10294a',
            '--color-text-base': '#f1f6fc',
            '--color-text-muted': '#9db3cc',
            '--color-border': '#1d3c62',
            '--color-success': '#3cc47c',
            '--sidebar-bg': '#071629',
            '--sidebar-bg-2': '#123257',
            '--sidebar-active-bg': 'rgba(60, 196, 124, 0.14)',
            '--font-display': "'Fredoka', sans-serif",
            '--radius-scale': '1.2',
        }
    },
    // Thème « Motocross Yamaha » : YZ450F bleue (illustrations dans themes/motocross), sauts, course et panneau de stand
    motocross: {
        name: 'Motocross Yamaha',
        tagline: 'YZ450F, bleu racing, terre et damier',
        preview: '#2f6bff',
        group: 'ambiance',
        skin: 'motocross',
        decor: 'motocross',
        dark: true,
        fonts: ['Russo+One'],
        previewBackground: `url("${asset('./themes/motocross/moto.svg')}") 62% 34% / 74% no-repeat, url("${asset('./themes/motocross/piste.svg')}") bottom / 220% no-repeat, radial-gradient(90% 70% at 80% 0%, rgba(47, 107, 255, 0.55), transparent 70%), linear-gradient(180deg, #081033, #050a1f)`,
        colors: {
            '--color-primary': '#2f6bff',
            '--color-primary-hover': '#5b8cff',
            '--color-background': '#050a1f',
            '--color-surface': '#0c1638',
            '--color-text-base': '#eef3ff',
            '--color-text-muted': '#93a4d1',
            '--color-border': '#1c2b63',
            '--sidebar-bg': '#040817',
            '--sidebar-bg-2': '#132260',
            '--sidebar-active-bg': 'rgba(47, 107, 255, 0.2)',
            '--font-display': "'Russo One', sans-serif",
            '--radius-scale': '0.7',
        }
    },
    // Thème « Motocross Honda » : même décor que la Yamaha, en rouge Honda (illustrations dans themes/honda)
    honda: {
        name: 'Motocross Honda',
        tagline: 'CRF450R, rouge, blanc et terre',
        preview: '#ee1c2e',
        group: 'ambiance',
        skin: 'honda',
        decor: 'honda',
        dark: true,
        fonts: ['Russo+One'],
        previewBackground: `url("${asset('./themes/honda/moto.svg')}") 62% 34% / 74% no-repeat, url("${asset('./themes/honda/piste.svg')}") bottom / 220% no-repeat, radial-gradient(90% 70% at 80% 0%, rgba(238, 28, 46, 0.5), transparent 70%), linear-gradient(180deg, #21090d, #0c0c0e)`,
        colors: {
            '--color-primary': '#ee1c2e',
            '--color-primary-hover': '#ff4152',
            '--color-background': '#0c0c0e',
            '--color-surface': '#19191c',
            '--color-text-base': '#faf5f5',
            '--color-text-muted': '#b5a9ab',
            '--color-border': '#3d272b',
            '--sidebar-bg': '#09090a',
            '--sidebar-bg-2': '#380d14',
            '--sidebar-active-bg': 'rgba(238, 28, 46, 0.2)',
            '--font-display': "'Russo One', sans-serif",
            '--radius-scale': '0.7',
        }
    },
    // Thème « Super RGB » : tout change de couleur en continu. La teinte --rgb-h (styles/app.css) tourne de 0 à 360°,
    // les couleurs ci-dessous en découlent. oklch : même luminosité quelle que soit la teinte, donc toujours lisible.
    rgb: {
        name: 'Super RGB',
        tagline: 'Du RGB partout, mais partout',
        preview: '#ff3df2',
        group: 'ambiance',
        skin: 'rgb',
        decor: 'rgb',
        dark: true,
        fonts: ['Orbitron:wght@600;700;800'],
        previewBackground: 'conic-gradient(from 20deg at 60% 50%, #ff2d55, #ffb300, #3dff6e, #00e5ff, #5b5bff, #ff3df2, #ff2d55)',
        colors: {
            '--color-primary': 'oklch(0.8 0.19 var(--rgb-h, 320))',
            '--color-primary-hover': 'oklch(0.87 0.15 var(--rgb-h, 320))',
            '--color-on-primary': '#07070d',
            '--color-background': '#07070d',
            '--color-surface': '#0e0e18',
            '--color-text-base': '#f5f5ff',
            '--color-text-muted': '#adb0cc',
            '--color-border': 'oklch(0.72 0.19 calc(var(--rgb-h, 320) + 120) / 0.45)',
            '--color-border-strong': 'oklch(0.76 0.19 calc(var(--rgb-h, 320) + 200) / 0.7)',
            '--chart-border': '#2c2c44',
            '--sidebar-bg': '#08080f',
            '--sidebar-bg-2': '#1c1c30',
            '--sidebar-text-muted': '#8f93b5',
            '--sidebar-active-bg': 'oklch(0.8 0.19 var(--rgb-h, 320) / 0.16)',
            '--font-display': "'Orbitron', 'Inter', sans-serif",
            '--radius-scale': '1.1',
        }
    }
};

// Toutes les variables qu'un thème peut poser : on les retire avant d'appliquer le suivant
const themeVariables = [...new Set(Object.values(themes).flatMap(theme => [...Object.keys(theme.colors), ...Object.keys(theme.darkColors || {})]))];

// Polices propres aux thèmes, chargées une seule fois et seulement si le thème est utilisé
const loadedFonts = new Set();
function loadThemeFonts(fonts = []) {
    const missing = fonts.filter(font => !loadedFonts.has(font));
    if (!missing.length) return;
    missing.forEach(font => loadedFonts.add(font));
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${missing.map(font => `family=${font}`).join('&')}&display=swap`;
    document.head.appendChild(link);
}

// Page Paramètres : charge d'un coup les polices de tous les thèmes pour les aperçus
export function preloadThemeFonts() {
    loadThemeFonts(Object.values(themes).flatMap(theme => theme.fonts || []));
}

// Décor des thèmes Motocross : la moto qui saute, puis qui roule avec un concurrent derrière, et le panneau de stand
const motoDecor = (moto) => `
        <img class="decor-mx-jump" src="${asset(moto)}" alt="">
        <img class="decor-mx-ride" src="${asset(moto)}" alt="">
        <img class="decor-mx-ride decor-mx-rival" src="${asset(moto)}" alt="">
        <div class="decor-mx-board"><span class="decor-mx-board-text"></span></div>`;

// Décors animés posés devant l'appli (ils passent même devant les données, sans jamais capter le toucher)
const decors = {
    noel: () => `
        <img class="decor-baubles" src="${asset('./themes/noel/boules.svg')}" alt="">
        <img class="decor-sleigh" src="${asset('./themes/noel/traineau.svg')}" alt="">
        <img class="decor-parachute" src="${asset('./themes/noel/cadeau-parachute.svg')}" alt="">
        <img class="decor-elf decor-elf-gift" src="${asset('./themes/noel/lutin-cadeau.svg')}" alt="">
        <img class="decor-elf decor-elf-cane" src="${asset('./themes/noel/lutin-sucre-orge.svg')}" alt="">
        <img class="decor-banner" src="${asset('./themes/noel/lutins-banniere.svg')}" alt="">
        <div class="decor-santa-peek"><span class="decor-sign">${christmasCountdown()}</span><img src="${asset('./themes/noel/pere-noel-coucou.svg')}" alt=""></div>`,
    motocross: () => motoDecor('./themes/motocross/moto.svg'),
    honda: () => motoDecor('./themes/honda/moto.svg'),
    // Bandeau LED tout autour de l'écran : une bande fine par côté
    rgb: () => '<div class="decor-rgb-frame"><i></i><i></i><i></i><i></i></div>',
};

// Panneau de stand : un nouveau message à chaque apparition
const pitBoardMessages = {
    motocross: ['P1 · YAMAHA', 'GAZ !', 'HOLESHOT !', '+2.4 s', 'YZ450F N° 1', 'DERNIER TOUR'],
    honda: ['RIDE RED', 'P1 · HONDA', 'GAZ !', 'HOLESHOT !', '+2.4 s', 'CRF450R N° 1', 'DERNIER TOUR'],
};
let pitBoardIndex = 0;
const pitBoardMessage = (decor) => pitBoardMessages[decor][pitBoardIndex++ % pitBoardMessages[decor].length];

// Pancarte du Père Noël : « J-12 avant Noël », remise à jour à chaque apparition
function christmasCountdown(now = new Date()) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let christmas = new Date(now.getFullYear(), 11, 25);
    if (today > christmas && now.getMonth() === 11) return 'Joyeuses fêtes ! ✨';
    if (today > christmas) christmas = new Date(now.getFullYear() + 1, 11, 25);
    const days = Math.round((christmas - today) / 86400000);
    if (days === 0) return 'Joyeux Noël ! 🎁';
    if (days === 1) return "C'est ce soir ! 🎅";
    return `J-${days} avant Noël 🎄`;
}

function applyDecor(name) {
    const current = document.getElementById('theme-decor');
    if (current?.dataset.decor === name) return;
    current?.remove();
    if (!name || !decors[name]) return;
    const layer = document.createElement('div');
    layer.id = 'theme-decor';
    layer.className = `theme-decor decor-${name}`;
    layer.dataset.decor = name;
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = decors[name]();
    layer.querySelector('.decor-santa-peek')?.addEventListener('animationiteration', () => {
        layer.querySelector('.decor-sign').textContent = christmasCountdown();
    });
    const pitBoard = layer.querySelector('.decor-mx-board-text');
    if (pitBoard) {
        pitBoardIndex = 0;
        const showMessage = () => { pitBoard.textContent = pitBoardMessage(name); };
        showMessage();
        pitBoard.parentElement.addEventListener('animationiteration', showMessage);
    }
    document.body.appendChild(layer);
}

// Mode clair / sombre, indépendant de la couleur choisie ('light' | 'dark' | 'auto' = réglage du téléphone)
const darkBase = { '--color-background': '#0b1120', '--color-surface': '#111827', '--color-text-base': '#e5e7eb', '--color-text-muted': '#94a3b8', '--color-border': '#1f2937' };
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

export function getAppMode() {
    return localStorage.getItem('appMode') || 'light';
}

export function setAppMode(mode) {
    localStorage.setItem('appMode', mode);
    applyTheme(localStorage.getItem('appTheme') || 'neutre');
}

systemDark.addEventListener('change', () => {
    if (getAppMode() === 'auto') applyTheme(localStorage.getItem('appTheme') || 'neutre');
});

// Thème Super RGB : la teinte --rgb-h des couleurs unies fait un tour en 36 s. Les pas (2°) sont trop petits pour se voir :
// plus grands, ça clignote ; plus fréquents, toute la page est recalculée trop souvent. Le mouvement vif (dégradés,
// contours) est animé à part dans styles/app.css.
// À l'arrêt quand l'appli n'est pas à l'écran, ou si le téléphone demande moins d'animations.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let rgbTimer = null;
let rgbHue = 320;
function startRgbCycle(active) {
    clearInterval(rgbTimer);
    rgbTimer = null;
    if (!active) {
        document.documentElement.style.removeProperty('--rgb-h');
        return;
    }
    rgbTimer = setInterval(() => {
        if (document.hidden || reducedMotion.matches) return;
        rgbHue = (rgbHue + 2) % 360;
        document.documentElement.style.setProperty('--rgb-h', rgbHue);
    }, 200);
}

// Thèmes retirés : ceux qui les avaient choisis passent sur le plus proche
const removedThemes = { chat_clair: 'chat', chat_sombre: 'chat' };

export function applyTheme(themeName) {
    if (!themes[themeName]) themeName = removedThemes[themeName] || 'neutre';
    const theme = themes[themeName];
    const root = document.documentElement;
    const mode = getAppMode();
    const wantsDark = mode === 'dark' || (mode === 'auto' && systemDark.matches);
    // Les ambiances gardent leur propre mode ; les thèmes de couleur suivent le mode choisi
    // (le thème Chat suit aussi le mode, avec ses propres couleurs de nuit)
    const dark = (theme.group === 'ambiance' && !theme.cat) ? !!theme.dark : (theme.dark || wantsDark);
    const colors = theme.cat
        ? (dark ? theme.darkColors : theme.colors)
        : (dark && !theme.dark) ? { ...theme.colors, ...darkBase } : theme.colors;

    loadThemeFonts(theme.fonts);
    themeVariables.forEach(key => root.style.removeProperty(key));
    for (const [key, value] of Object.entries(colors)) {
        root.style.setProperty(key, value);
    }
    root.classList.toggle('dark', dark);
    root.classList.toggle('glass', !!theme.glass || !!theme.cat);
    root.classList.toggle('cat', !!theme.cat);
    if (theme.skin) root.dataset.skin = theme.skin;
    else delete root.dataset.skin;
    applyDecor(theme.decor);
    startRgbCycle(theme.skin === 'rgb');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors['--color-background'] || '#0f172a');

    applyChartDefaults();
    localStorage.setItem('appTheme', themeName);
}

// Aligne Chart.js (chargé à la demande, modules/libs.js) sur la typographie et les couleurs du thème
export function applyChartDefaults() {
    if (!window.Chart) return;
    const styles = getComputedStyle(document.documentElement);
    window.Chart.defaults.font.family = styles.getPropertyValue('--font-sans').trim() || 'Inter, ui-sans-serif, system-ui, sans-serif';
    window.Chart.defaults.font.size = 12;
    window.Chart.defaults.color = styles.getPropertyValue('--color-text-muted').trim();
    // (--chart-border : couleur fixe pour les thèmes dont la bordure est animée, illisible par un canvas)
    window.Chart.defaults.borderColor = (styles.getPropertyValue('--chart-border') || styles.getPropertyValue('--color-border')).trim();
}

applyTheme(localStorage.getItem('appTheme') || 'neutre');

const firebaseConfig = {
  apiKey: "AIzaSyDm-C8VDT1Td85WUBWR7MxlrjDkY78eoHs",
  authDomain: "pointeuse-lpf.firebaseapp.com",
  projectId: "pointeuse-lpf",
  storageBucket: "pointeuse-lpf.firebasestorage.app",
  messagingSenderId: "649868999549",
  appId: "1:649868999549:web:aa54b056faaca0924f6a14",
  measurementId: "G-Q8WQGCDPFX"
};

const app = initializeApp(firebaseConfig);

// App Check (anti-abus) : prouve à Firebase que les requêtes viennent bien de l'appli (reCAPTCHA v3, invisible).
// Inactif tant que la clé de site est vide. Clé créée dans la console Firebase → App Check → appli web.
// Le blocage (« Appliquer ») s'active ensuite dans la console, une fois que toutes les requêtes sont vérifiées.
const APP_CHECK_SITE_KEY = '';
if (APP_CHECK_SITE_KEY && !['localhost', '127.0.0.1'].includes(location.hostname)) {
    try {
        const { initializeAppCheck, ReCaptchaV3Provider } = await import("https://www.gstatic.com/firebasejs/10.5.0/firebase-app-check.js");
        initializeAppCheck(app, { provider: new ReCaptchaV3Provider(APP_CHECK_SITE_KEY), isTokenAutoRefreshEnabled: true });
    } catch (error) {
        console.warn("App Check non démarré :", error?.message || error);
    }
}
// Appli App Store / Play Store (Capacitor) : getAuth() peut rester bloqué dans la vue web native,
// on fixe donc explicitement le stockage de session. Sur le site web, rien ne change.
export const isNativeApp = !!window.Capacitor?.isNativePlatform?.();
const auth = isNativeApp ? initializeAuth(app, { persistence: indexedDBLocalPersistence }) : getAuth(app);
// Cache Firestore persistant (IndexedDB) : réouverture plus rapide et données consultables hors ligne.
// Si le stockage n'est pas disponible (navigation privée…), Firestore repasse seul en cache mémoire.
function firestoreSettings() {
    try {
        return { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager(), cacheSizeBytes: CACHE_SIZE_UNLIMITED }) };
    } catch (error) {
        console.warn("Cache persistant indisponible, cache mémoire utilisé :", error);
        return { cacheSizeBytes: CACHE_SIZE_UNLIMITED };
    }
}
export const db = initializeFirestore(app, firestoreSettings());

export const pageContent = document.getElementById('page-content');
export let currentUser = null;
export let isAdmin = false;
export let isMasqueradingAsUser = false;
export let isShowingAllHours = false;
let genericModal, modalTitle, modalMessage, modalConfirmBtn, modalCancelBtn;

const STEALTH_PIN = "1801";

export const isStealthMode = () => localStorage.getItem('stealthMode') === 'true';

export function isEffectiveAdmin() {
    return isAdmin && !isMasqueradingAsUser;
}

// --- ICÔNES DE NAVIGATION (tracé 24×24, style "outline") ---
const icons = {
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    feedback: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M12 7v4M12 14h.01"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    live: '<circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49M7.76 16.24a6 6 0 0 1 0-8.49M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14"/>',
    planning: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h3M8 17h6"/>',
    invoice: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.5-1.5 1.7-2 3-2s2.5.5 3 2M15 10h3M15 13h3"/>',
    route: '<circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    bug: '<path d="M8 2l1.88 1.88M14.12 3.88 16 2M9 7.13v-1a3 3 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6zM12 20v-9M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M22 13h-4M17.2 17c2.1.1 3.8 1.9 3.8 4"/>',
    fuel: '<path d="M3 22h12M4 22V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v17M4 10h10M14 13h2a2 2 0 0 1 2 2v2.5a1.5 1.5 0 0 0 3 0V9l-3-3"/>',
    fiche: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 3v2h6V3M8.5 12l2 2 4.5-4.5M8 18h8"/>',
    sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
};

const iconSvg = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.dashboard}</svg>`;

// short : libellé court affiché dans la barre d'onglets mobile (onglets principaux uniquement)
const userTabs = [
    { id: 'user-dashboard', name: 'Planning', short: 'Planning', icon: 'calendar' },
    { id: 'chantiers', name: 'Infos chantiers', short: 'Chantiers', icon: 'building' },
    { id: 'user-history', name: 'Mon historique', short: 'Historique', icon: 'history' },
    { id: 'user-route', name: 'Ma tournée', short: 'Tournée', icon: 'route' },
    { id: 'settings', name: 'Paramètres', icon: 'settings' },
    { id: 'user-leave', name: 'Mes congés', icon: 'sun' },
    { id: 'user-chat', name: 'Messagerie', icon: 'message' },
    { id: 'user-stats', name: 'Mes statistiques', icon: 'chart' },
    { id: 'user-retrospective', name: 'Rétrospective', icon: 'sparkle' },
    { id: 'user-retours', name: 'Retours clients', icon: 'feedback' },
    { id: 'user-fuel', name: 'Carburant', icon: 'fuel' },
];

const adminTabs = [
    { id: 'admin-dashboard', name: 'Tableau de bord', short: 'Accueil', icon: 'dashboard' },
    { id: 'admin-live-view', name: 'En direct', short: 'Direct', icon: 'live' },
    { id: 'admin-planning', name: 'Planification', short: 'Planning', icon: 'planning' },
    { id: 'admin-invoicing', name: 'Heures chantiers', icon: 'chart' },
    { id: 'admin-contracts', name: 'Fiches équipe', icon: 'card' },
    { id: 'admin-chantiers', name: 'Chantiers', icon: 'building' },
    { id: 'admin-fiches', name: 'Fiches de contrôle', icon: 'fiche' },
    { id: 'admin-retours', name: 'Retours clients', icon: 'feedback' },
    { id: 'admin-leave', name: 'Congés', icon: 'sun' },
    { id: 'admin-travel-report', name: 'Rapport trajets', icon: 'route' },
    { id: 'admin-hours-report', name: 'Rapport heures', icon: 'clock' },
    { id: 'admin-team', name: 'Équipe', short: 'Équipe', icon: 'users' },
    { id: 'admin-missing-hours', name: 'Écarts d\'heures', icon: 'alert' },
    { id: 'admin-errors', name: 'Erreurs', icon: 'bug' },
];

// Libellés de fil d'Ariane pour les pages hors menu
const extraPageNames = {
    'admin-chantier-details': 'Détail du chantier',
    'admin-data': 'Analyse',
    'admin-pointage-log': 'Journal d\'audit',
    'admin-tarifs': 'Taux horaires',
    'admin-updates': 'Mises à jour chantiers',
    'user-updates': 'Mises à jour chantiers',
    'route-optimizer': 'Optimiseur de tournées',
    'add-entry': 'Nouveau pointage',
    'user-fiche': 'Fiche de contrôle',
};

function setMobileNav(open) {
    document.getElementById('app-container').classList.toggle('nav-open', open);
    document.querySelector('#bottom-nav [data-more]')?.setAttribute('aria-expanded', String(open));
}

function toggleView() {
    isMasqueradingAsUser = !isMasqueradingAsUser;
    setupNavigation();
    const destination = isMasqueradingAsUser ? 'user-dashboard' : 'admin-dashboard';
    navigateTo(destination);
}

function setupNavigation() {
    const tabs = isEffectiveAdmin() ? adminTabs : userTabs;
    const mainNavList = document.querySelector('#main-nav-list');
    if (!mainNavList) return;

    mainNavList.innerHTML = '';

    tabs.forEach(tab => {
        const listItem = document.createElement('li');
        const tabLink = document.createElement('a');
        tabLink.id = `nav-${tab.id}`;
        tabLink.href = '#';
        tabLink.className = 'nav-link';
        tabLink.innerHTML = `${iconSvg(tab.icon)}<span>${tab.name}</span>`;
        tabLink.onclick = (e) => {
            e.preventDefault();
            navigateTo(tab.id);
            setMobileNav(false);
        };
        listItem.appendChild(tabLink);
        mainNavList.appendChild(listItem);
    });

    // Barre d'onglets mobile : onglets principaux + « Plus » qui ouvre le menu complet
    const bottomNav = document.getElementById('bottom-nav');
    bottomNav.innerHTML = tabs.filter(tab => tab.short).map(tab => `
        <a href="#" class="bottom-nav-item" data-page="${tab.id}">${iconSvg(tab.icon)}<span>${tab.short}</span></a>
    `).join('') + `<button type="button" class="bottom-nav-item" data-more>${iconSvg('more')}<span>Plus</span></button>`;
    bottomNav.querySelectorAll('[data-page]').forEach(item => {
        item.onclick = (e) => { e.preventDefault(); navigateTo(item.dataset.page); setMobileNav(false); };
    });
    bottomNav.querySelector('[data-more]').onclick = () => setMobileNav(!document.getElementById('app-container').classList.contains('nav-open'));

    document.getElementById('nav-section-label').textContent = isEffectiveAdmin() ? 'Administration' : 'Mon espace';
    document.getElementById('breadcrumb-section').textContent = isEffectiveAdmin() ? 'Administration' : 'Espace employé';

    const switcher = document.getElementById('switchViewBtn');
    switcher.hidden = !isAdmin;
    if (isAdmin) {
        switcher.querySelectorAll('button').forEach(btn => {
            const isCurrent = (btn.dataset.view === 'admin') === isEffectiveAdmin();
            btn.setAttribute('aria-pressed', String(isCurrent));
            btn.onclick = () => { if (!isCurrent) { toggleView(); setMobileNav(false); } };
        });
    }
}

// Précharge les pages du menu quand l'appli est au repos : changer d'onglet devient quasi instantané
function prefetchPages() {
    const tabs = isAdmin ? [...userTabs, ...adminTabs] : userTabs;
    setTimeout(() => {
        tabs.forEach(tab => import(`./modules/${tab.id}.js`).catch(() => {}));
    }, 2500);
}

let currentPageModule = null;

// Notification touchée : ?page=…&chat=… (appli fermée) ou message du service worker (appli ouverte).
// Seuls ces écrans peuvent être ouverts ainsi.
const NOTIFICATION_PAGES = ['user-chat', 'user-dashboard', 'user-leave', 'admin-leave', 'user-retours'];
const startLink = Object.fromEntries(new URLSearchParams(location.search));
if (startLink.page) history.replaceState(null, '', location.pathname);

function openFromNotification({ page, chat, action } = {}) {
    if (!NOTIFICATION_PAGES.includes(page)) return false;
    if (page.startsWith('admin-')) {
        if (!isAdmin) return false;
        if (isMasqueradingAsUser) { isMasqueradingAsUser = false; setupNavigation(); }
    }
    navigateTo(page, { ...(chat && { chatId: chat }), ...(action === 'terminer' && { action }) });
    return true;
}

navigator.serviceWorker?.addEventListener('message', (event) => {
    if (event.data?.type === 'OPEN_PAGE' && currentUser?.status === 'approved') openFromNotification(event.data);
});

function getPageName(pageId) {
    const tab = [...userTabs, ...adminTabs].find(t => t.id === pageId);
    return tab ? tab.name : (extraPageNames[pageId] || '');
}

let navigationCount = 0;
// Nouvelle version installée pendant que l'appli est ouverte : les fichiers déjà chargés sont anciens,
// ceux de la prochaine page seraient nouveaux. Pour ne jamais mélanger deux versions (page qui plante),
// le prochain changement de page recharge l'appli directement sur la page demandée.
let newVersionReady = false;
const RESUME_PAGE_KEY = 'resumePage';
const MODULE_MISMATCH = /does not provide an export named|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i;

function reloadInto(pageId, params) {
    try { sessionStorage.setItem(RESUME_PAGE_KEY, JSON.stringify({ pageId, params, at: Date.now() })); } catch { /* stockage indisponible : on recharge sur l'accueil */ }
    window.location.reload();
}

// Après un tel rechargement : la page demandée (2 minutes au plus), sinon null
function takeResumePage() {
    try {
        const saved = JSON.parse(sessionStorage.getItem(RESUME_PAGE_KEY) || 'null');
        sessionStorage.removeItem(RESUME_PAGE_KEY);
        if (!saved?.pageId || Date.now() - saved.at > 2 * 60 * 1000 || !/^[a-z-]+$/.test(saved.pageId)) return null;
        if (saved.pageId.startsWith('admin-') && !isAdmin) return null;
        return saved;
    } catch { return null; }
}

export async function navigateTo(pageId, params = {}) {
    if (pageId === 'user-details') pageId = 'user-history';
    if (newVersionReady) { reloadInto(pageId, params); return; }
    currentPageId = pageId;

    document.querySelectorAll('#main-nav-list a').forEach(link => {
        if (link.id === `nav-${pageId}`) {
            link.classList.add('nav-active');
            link.setAttribute('aria-current', 'page');
        } else {
            link.classList.remove('nav-active');
            link.removeAttribute('aria-current');
        }
    });

    const isMainTab = [...document.querySelectorAll('#bottom-nav [data-page]')].some(item => item.dataset.page === pageId);
    document.querySelectorAll('#bottom-nav .bottom-nav-item').forEach(item => {
        const isActive = item.dataset.page === pageId || (item.hasAttribute('data-more') && !isMainTab);
        item.classList.toggle('is-active', isActive);
        if (item.dataset.page === pageId) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current');
    });

    const pageName = getPageName(pageId);
    document.getElementById('breadcrumb-page').textContent = pageName;
    document.title = pageName ? `${pageName} · Pointeuse LPF` : 'Pointeuse LPF';

    pageContent.classList.add('page-exit');
    // Le fichier de la page se télécharge pendant l'animation de sortie (et non après)
    const modulePromise = import(`./modules/${pageId}.js`);
    modulePromise.catch(() => {}); // l'erreur est affichée plus bas
    const navigation = ++navigationCount;

    setTimeout(async () => {
        if (navigation !== navigationCount) return; // un autre onglet a été touché entre-temps
        pageContent.innerHTML = `<div class="page-loader"><div class="spinner" role="status" aria-label="Chargement"></div></div>`;
        window.scrollTo(0, 0);

        try {
            // La page quittée arrête ses écouteurs temps réel / minuteurs (si elle en a)
            try { currentPageModule?.cleanup?.(); } catch (cleanupError) { console.error(cleanupError); }
            currentPageModule = null;
            const pageModule = await modulePromise;
            if (navigation !== navigationCount) return;
            currentPageModule = pageModule;
            await pageModule.render(params);
        } catch (error) {
            // Fichiers de deux versions mélangés (mise à jour pendant que l'appli était ouverte) : un rechargement
            // remet tout à la même version. Une seule fois par minute, pour ne jamais boucler.
            let lastHeal = 0;
            try { lastHeal = Number(sessionStorage.getItem('moduleHealAt')) || 0; } catch { /* rien */ }
            if (MODULE_MISMATCH.test(String(error?.message)) && Date.now() - lastHeal > 60 * 1000) {
                try { sessionStorage.setItem('moduleHealAt', String(Date.now())); } catch { /* rien */ }
                console.warn(`Page ${pageId} : fichiers de versions différentes, rechargement.`, error?.message);
                reloadInto(pageId, params);
                return;
            }
            console.error(`Erreur module ${pageId}:`, error);
            let errorMsg = "Impossible de charger la page.";
            if (error.message.includes('404')) errorMsg = "Le fichier du module est introuvable.";
            pageContent.innerHTML = `
                <div class="max-w-md mx-auto text-center py-16">
                    <p class="text-lg font-semibold">Une erreur est survenue</p>
                    <p class="mt-1" style="color: var(--color-text-muted);">${errorMsg}</p>
                    <p class="mt-3 text-xs font-mono" style="color: var(--color-text-subtle);">${error.message}</p>
                </div>`;
        }

        pageContent.classList.remove('page-exit');
    }, 90);
}

const OVERLAY_SELECTOR = '.modal, .fixed.inset-0.bg-black';
const CLOSE_LABEL = /^(annuler|fermer|ok|compris|j'ai compris|retour|non)\b/i;

function closeOverlay(overlay) {
    const closeBtn = [...overlay.querySelectorAll('button')].find(btn =>
        /cancel|close|fermer|annuler/i.test(btn.id) || CLOSE_LABEL.test(btn.textContent.trim())
    );
    if (closeBtn) closeBtn.click();
    else overlay.classList.add('hidden');
}

function getInitials(name) {
    return (name || '?').trim().split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('');
}

function showAuthForm(formId) {
    ['login-form', 'register-form', 'reset-form'].forEach(id => {
        document.getElementById(id).hidden = id !== formId;
    });
    document.querySelector(`#${formId} input`)?.focus();
}

document.addEventListener('DOMContentLoaded', () => {
    genericModal = document.getElementById('genericModal');
    modalTitle = document.getElementById('modalTitle');
    modalMessage = document.getElementById('modalMessage');
    modalConfirmBtn = document.getElementById('modalConfirmBtn');
    modalCancelBtn = document.getElementById('modalCancelBtn');

    const loader = document.getElementById('app-loader');
    const authContainer = document.getElementById('auth-container');
    const pendingContainer = document.getElementById('pending-approval-container');
    const appContainer = document.getElementById('app-container');

    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const resetForm = document.getElementById('reset-form');
    setupPasswordToggles(['login-password', 'register-password']);

    document.getElementById('show-register-link').onclick = (e) => { e.preventDefault(); showAuthForm('register-form'); };
    document.getElementById('show-reset-link').onclick = (e) => { e.preventDefault(); showAuthForm('reset-form'); };
    document.getElementById('show-login-link-from-register').onclick = (e) => { e.preventDefault(); showAuthForm('login-form'); };
    document.getElementById('show-login-link-from-reset').onclick = (e) => { e.preventDefault(); showAuthForm('login-form'); };
    // Rechargement après la déconnexion : aucune donnée ni écoute du compte précédent ne reste en mémoire
    document.getElementById('logoutPendingBtn').onclick = () => signOut(auth).then(() => window.location.reload());

    // Navigation mobile
    document.getElementById('sidebar-backdrop').onclick = () => setMobileNav(false);
    // Fenêtres : fermeture en touchant le fond ou avec Échap, via leur propre bouton Annuler/Fermer
    // (on vérifie aussi où le doigt s'est posé, pour ne pas fermer après une sélection de texte qui déborde)
    let pressTarget = null;
    document.addEventListener('pointerdown', (e) => { pressTarget = e.target; });
    document.addEventListener('click', (e) => {
        if (e.target instanceof HTMLElement && e.target === pressTarget && e.target.matches(OVERLAY_SELECTOR)) closeOverlay(e.target);
    });
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        setMobileNav(false);
        const openOverlays = [...document.querySelectorAll(OVERLAY_SELECTOR)].filter(el => getComputedStyle(el).display !== 'none');
        if (openOverlays.length) closeOverlay(openOverlays[openOverlays.length - 1]);
    });

    // Erreurs réseau non gérées par une page : on prévient l'utilisateur au lieu d'échouer en silence
    window.addEventListener('unhandledrejection', (event) => {
        const reason = event.reason || {};
        const text = `${reason.code || ''} ${reason.message || ''}`;
        if (/unavailable|network|deadline-exceeded|failed to fetch/i.test(text)) {
            showToast("Connexion instable : l'action n'a peut-être pas abouti. Réessayez dans un instant.", 'warning');
        } else if (/permission-denied/i.test(text)) {
            showToast("Accès refusé à ces données. Reconnectez-vous si le problème persiste.", 'warning');
        }
    });

    window.addEventListener('offline', () => showToast("Vous êtes hors ligne. Vos pointages seront synchronisés au retour du réseau.", 'warning'));
    window.addEventListener('online', () => showToast("Connexion rétablie.", 'success'));

    document.getElementById('topbar-date').textContent = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            await setDoc(doc(db, "users", user.uid), {
                displayName: name, email: user.email, uid: user.uid,
                status: 'pending', role: 'user', createdAt: serverTimestamp()
            });
        } catch (error) { showInfoModal("Erreur", "Impossible de créer le compte : " + error.message); }
    });

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        try { await signInWithEmailAndPassword(auth, email, password); }
        catch (error) {
            // Avant, toute erreur affichait « mot de passe incorrect » : un blocage après plusieurs essais
            // ou un souci réseau ressemblait à un mauvais mot de passe, même avec le bon.
            console.error("Connexion refusée :", error);
            const code = String(error?.code || '').replace(/^auth\//, '');
            const messages = {
                'too-many-requests': "Trop de tentatives : Firebase bloque temporairement ce compte. Attendez quelques minutes, ou utilisez « Mot de passe oublié » pour en définir un nouveau (ça le débloque aussi).",
                'network-request-failed': "Pas de connexion à Internet : vérifiez le réseau puis réessayez.",
                'user-disabled': "Ce compte a été désactivé. Contactez un administrateur.",
                'invalid-email': "L'adresse e-mail n'est pas valide.",
            };
            showInfoModal("Erreur", messages[code] || `Email ou mot de passe incorrect.${code ? ` (code : ${code})` : ''}\n\nSi le mot de passe vient d'être changé, tapez-le à la main : le téléphone remplit parfois l'ancien automatiquement.`);
        }
    });

    resetForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('reset-email').value;
        try {
            await sendPasswordResetEmail(auth, email);
            showInfoModal("Email envoyé", "Un lien pour réinitialiser votre mot de passe a été envoyé.");
            showAuthForm('login-form');
        } catch (error) { showInfoModal("Erreur", "Impossible d'envoyer l'email."); }
    });

    // Réseau lent : on le dit au lieu de laisser « Chargement… » sans explication
    const loaderText = loader.querySelector('p');
    let slowTimer = null;
    const showLoader = () => {
        loader.style.display = 'flex';
        if (loaderText) loaderText.textContent = 'Chargement…';
        clearTimeout(slowTimer);
        slowTimer = setTimeout(() => { if (loaderText) loaderText.textContent = 'Connexion lente… on continue d\'essayer'; }, 6000);
    };
    const hideLoader = () => { clearTimeout(slowTimer); loader.style.display = 'none'; };

    onAuthStateChanged(auth, async (user) => {
        authContainer.style.display = 'none';
        pendingContainer.style.display = 'none';
        appContainer.style.display = 'none';
        showLoader();

        if (user) {
            const userRef = doc(db, "users", user.uid);
            try {
                // Démarrage immédiat avec le profil gardé sur le téléphone ; le serveur n'est attendu
                // qu'à la toute première connexion. Le profil à jour est vérifié juste après, en arrière-plan.
                let userDoc = null;
                let fromCache = false;
                try {
                    userDoc = await getDocFromCache(userRef);
                    fromCache = userDoc.exists();
                } catch (cacheError) { /* pas encore en cache */ }
                if (!fromCache) userDoc = await getDoc(userRef);
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    currentUser = { ...user, ...userData };
                    isAdmin = userData.role === 'admin';
                    isMasqueradingAsUser = isAdmin;

                    isShowingAllHours = false;

                    switch (userData.status) {
                        case 'pending': pendingContainer.style.display = 'flex'; if (fromCache) refreshProfile(userRef, userData); break;
                        case 'banned': showInfoModal("Compte banni", "Votre compte a été banni."); signOut(auth); break;
                        case 'approved': {
                            const displayName = userData.displayName || user.email;
                            document.getElementById('currentUserDisplay').textContent = displayName;
                            document.getElementById('user-avatar').textContent = getInitials(displayName);
                            document.getElementById('user-role-display').textContent = isAdmin ? 'Administrateur' : 'Employé';
                            document.getElementById('app-version-display').textContent = APP_VERSION;
                            setupNavigation();

                            const resume = takeResumePage();
                            if (resume?.pageId.startsWith('admin-') && isMasqueradingAsUser) { isMasqueradingAsUser = false; setupNavigation(); }
                            if (resume) navigateTo(resume.pageId, resume.params || {});
                            else if (!openFromNotification(startLink)) navigateTo('user-dashboard');
                            delete startLink.page;
                            prefetchPages();
                            appContainer.style.display = 'block';
                            hideLoader();

                            // Notifications : le jeton de cet appareil est relu (réécrit seulement s'il a changé), puis proposition de les activer
                            import('./modules/push.js').then(m => { m.refreshPushToken(); setTimeout(() => m.maybeAskForPush(), 2500); }).catch(() => {});
                            import('./modules/pointage-actif.js').then(m => m.surveillerPointage()).catch(() => {});
                            if (fromCache) refreshProfile(userRef, userData);
                            else {
                                checkPersonalNotifications(userRef, userData).catch(console.error);
                                checkForUpdates(userData, userRef);
                            }
                            break;
                        }
                        default: showInfoModal("Erreur de compte", "Statut inconnu."); signOut(auth);
                    }
                } else { showInfoModal("Erreur de compte", "Compte non trouvé."); signOut(auth); }
            } catch (error) {
                console.error(error);
                authContainer.style.display = 'block';
            }
        } else {
            currentUser = null;
            isAdmin = false;
            isMasqueradingAsUser = false;
            isShowingAllHours = false;
            import('./modules/pointage-actif.js').then(m => m.oublierPointage()).catch(() => {});
            authContainer.style.display = 'block';
            showAuthForm('login-form');
        }
        hideLoader();
    });

    // Profil relu sur le serveur après un démarrage depuis le téléphone : statut ou rôle changé
    // entre-temps → on applique (déconnexion si banni, rechargement si le rôle a changé).
    async function refreshProfile(userRef, cachedData) {
        try {
            const fresh = await getDoc(userRef);
            if (!fresh.exists()) { signOut(auth); return; }
            const data = fresh.data();
            if (data.status !== cachedData.status || data.role !== cachedData.role) { window.location.reload(); return; }
            if (data.status !== 'approved') return;
            if (currentUser) Object.assign(currentUser, data);
            await checkPersonalNotifications(userRef, data);
            checkForUpdates(data, userRef);
        } catch (error) {
            // Firebase refuse de relire son propre profil : la session n'est plus valide (mot de passe changé,
            // compte modifié, connexion abîmée). Sans ça, l'appli restait ouverte avec le profil gardé sur le
            // téléphone, mais toutes les données étaient refusées (« Erreur » partout, chargements sans fin).
            const code = String(error?.code || '').replace(/^firestore\//, '');
            if (code === 'permission-denied' || code === 'unauthenticated') {
                console.error("Session refusée par Firebase, reconnexion demandée :", error);
                showInfoModal("Reconnexion nécessaire", "Votre session n'est plus valide (mot de passe ou compte modifié). Reconnectez-vous avec votre e-mail et votre mot de passe.");
                signOut(auth);
                return;
            }
            console.warn("Profil non vérifié (hors ligne ?) :", error);
        }
    }

    const pinModal = document.getElementById('pinModal');
    const pinForm = document.getElementById('pinForm');
    const pinInput = document.getElementById('pinInput');

    document.getElementById('pinCancelBtn').onclick = () => {
        pinModal.classList.add('hidden');
        pinForm.reset();
    };

    pinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (pinInput.value === STEALTH_PIN) {
            localStorage.setItem('stealthMode', 'true');
            pinModal.classList.add('hidden');
            pinForm.reset();
            showInfoModal("Mode confidentiel", "Activé. Rechargement...");
            setTimeout(() => window.location.reload(), 1500);
        } else {
            showInfoModal("Erreur", "Code PIN incorrect.");
            pinForm.reset();
        }
    });

    document.getElementById('home-nav-link').addEventListener('click', (e) => {
        e.preventDefault();
        setMobileNav(false);
        navigateTo(isEffectiveAdmin() ? 'admin-dashboard' : 'user-dashboard');
    });

    // Service worker : indispensable pour que le navigateur autorise l'installation en un clic.
    // (Avant, `window.Workbox` n'existait jamais : le module workbox-window n'expose pas de global,
    // donc le service worker n'était jamais enregistré.)
    // En développement local (Live Server), pas de cache : on voit toujours la dernière version des fichiers.
    const isLocalDev = ['localhost', '127.0.0.1'].includes(location.hostname);
    if ('serviceWorker' in navigator && isLocalDev) {
        navigator.serviceWorker.getRegistrations().then(regs => regs.forEach(reg => reg.unregister()));
    } else if ('serviceWorker' in navigator && !isNativeApp) {
        import('https://storage.googleapis.com/workbox-cdn/releases/6.5.4/workbox-window.prod.mjs').then(({ Workbox }) => {
            const wb = new Workbox('./sw.js');
            // Nouvelle version : elle s'installe et s'active toute seule (sw.js), sans rien demander.
            // La page se recharge ensuite pour l'utiliser, à un moment où ça ne dérange pas : appli en arrière-plan,
            // ou personne en train de saisir, de lire une fenêtre ou de toucher l'écran depuis 20 s.
            // Sinon on réessaie toutes les 10 s et au passage en arrière-plan.
            let reloadPending = false;
            let lastInteraction = 0;
            ['pointerdown', 'keydown', 'scroll'].forEach(type =>
                window.addEventListener(type, () => { lastInteraction = Date.now(); }, { passive: true, capture: true }));
            const isBusy = () => {
                if (document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')) return true;
                if ([...document.querySelectorAll(OVERLAY_SELECTOR)].some(el => getComputedStyle(el).display !== 'none')) return true;
                return Date.now() - lastInteraction < 20 * 1000;
            };
            const reloadWhenIdle = () => {
                if (!reloadPending || (document.visibilityState === 'visible' && isBusy())) return;
                reloadPending = false;
                window.location.reload();
            };
            // Ancienne version restée en attente (téléphone pas encore passé par ce code) : activée sans demander
            wb.addEventListener('waiting', () => wb.messageSkipWaiting());
            wb.addEventListener('controlling', (event) => {
                // Recharge uniquement lors d'une mise à jour, pas à la toute première installation
                if (!event.isUpdate) return;
                reloadPending = true;
                newVersionReady = true;
                reloadWhenIdle();
            });
            setInterval(reloadWhenIdle, 10 * 1000);
            document.addEventListener('visibilitychange', reloadWhenIdle);
            wb.register();
            // L'appli installée reste souvent ouverte en arrière-plan : on vérifie s'il y a une
            // nouvelle version à chaque retour dans l'appli et toutes les 30 minutes.
            let lastCheck = Date.now();
            const checkForNewVersion = () => {
                if (!navigator.onLine || Date.now() - lastCheck < 60 * 1000) return;
                lastCheck = Date.now();
                wb.update().catch(() => {});
            };
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible') checkForNewVersion();
            });
            setInterval(checkForNewVersion, 30 * 60 * 1000);
        }).catch(() => navigator.serviceWorker.register('./sw.js').catch(() => {}));
    }

    window.addEventListener('appinstalled', () => {
        window.deferredPrompt = null;
        showToast("Application installée sur l'écran d'accueil.", 'success');
    });
});

async function checkPersonalNotifications(userRef, userData) {
    if (userData.pendingChanges && userData.pendingChanges.length > 0) {
        const changesByDay = userData.pendingChanges.reduce((acc, change) => {
            const date = new Date(change.date + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
            if (!acc[date]) {
                acc[date] = [];
            }
            const action = change.type === 'ajout' ? '+ Ajouté à' :
                           change.type === 'retrait' ? '− Retiré de' :
                           '× Annulé';
            acc[date].push(`${action} : ${change.chantier}`);
            return acc;
        }, {});

        const textMessage = Object.entries(changesByDay)
            .map(([day, actions]) => `${day}\n${actions.join('\n')}`)
            .join('\n\n');

        showInfoModal("Modifications de votre planning", textMessage);

        await updateDoc(userRef, {
            pendingChanges: deleteField()
        });
    }
}

export function showUpdatesModal(updatesToShow, callbackOnClose = null) {
    const updatesModal = document.getElementById('updatesModal');
    const updatesContent = document.getElementById('updates-content');
    const closeUpdatesBtn = document.getElementById('closeUpdatesBtn');

    if (!updatesModal || !updatesContent || !closeUpdatesBtn) {
        return;
    }

    if (!updatesToShow || updatesToShow.length === 0) return;

    updatesContent.innerHTML = updatesToShow.map(update => `
        <section>
            <h4>${update.version} <span class="version-date">${update.date}</span></h4>
            <ul>
                ${update.changes.map(change => `<li>${change.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>`).join('')}
            </ul>
        </section>
    `).join('<hr>');

    updatesModal.classList.remove('hidden');

    closeUpdatesBtn.onclick = () => {
        updatesModal.classList.add('hidden');
        if (callbackOnClose) {
            callbackOnClose();
        }
    };
}

// « v4.10.0 » est plus récente que « v4.9.1 » (une comparaison de texte dirait l'inverse)
function isNewerVersion(version, than) {
    const parts = (v) => String(v || 'v0').replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);
    const a = parts(version), b = parts(than);
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
    }
    return false;
}

// Après une mise à jour : un simple message discret (plus de fenêtre à fermer).
// Les nouveautés restent consultables depuis ce message ou dans Paramètres → Nouveautés.
function checkForUpdates(userData, userRef) {
    const lastSeenVersion = userData.lastSeenAppVersion;
    const currentVersion = APP_VERSION;
    if (lastSeenVersion === currentVersion) return;

    // Version vue enregistrée tout de suite : le message ne revient pas au prochain démarrage
    updateDoc(userRef, { lastSeenAppVersion: currentVersion }).catch(error => console.error("Erreur version:", error));
    if (!lastSeenVersion) return; // premier démarrage du compte : rien à annoncer

    const updatesToShow = (updatesLog || []).filter(u => isNewerVersion(u.version, lastSeenVersion));
    if (updatesToShow.length > 0) {
        showToast(`Appli mise à jour (${currentVersion}).`, 'info', { label: 'Nouveautés', onClick: () => showUpdatesModal(updatesToShow) });
    }
}

export function showConfirmationModal(title, message) {
    return new Promise((resolve) => {
        modalTitle.textContent = title;
        modalMessage.textContent = message;
        modalMessage.style.whiteSpace = 'pre-wrap';
        modalConfirmBtn.style.display = '';
        modalCancelBtn.textContent = 'Annuler';
        modalCancelBtn.className = 'btn btn-secondary';

        genericModal.classList.remove('hidden');
        modalConfirmBtn.focus();

        modalConfirmBtn.onclick = () => { genericModal.classList.add('hidden'); resolve(true); };
        modalCancelBtn.onclick = () => { genericModal.classList.add('hidden'); resolve(false); };
    });
}

// --- NOTIFICATIONS DISCRÈTES (toasts) ---
// Les confirmations de réussite n'interrompent plus l'utilisateur : elles s'affichent
// quelques secondes puis disparaissent seules. Les erreurs restent des fenêtres.
const SUCCESS_TITLE = /^(succ[eè]s|e-?mail envoy[eé]|enregistr[eé]|bravo|parfait)/i;
const toastIcons = {
    success: '<path d="M20 6 9 17l-5-5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    warning: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
};

// action (facultatif) : { label, onClick } → petit bouton dans le message
export function showToast(message, type = 'success', action = null) {
    let region = document.getElementById('toast-region');
    if (!region) {
        region = document.createElement('div');
        region.id = 'toast-region';
        region.setAttribute('aria-live', 'polite');
        document.body.appendChild(region);
    }
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${toastIcons[type] || toastIcons.info}</svg><span></span>`;
    toast.querySelector('span').textContent = message;
    const dismiss = () => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 250);
    };
    if (action) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'toast-action';
        btn.textContent = action.label;
        btn.onclick = (e) => { e.stopPropagation(); dismiss(); action.onClick(); };
        toast.appendChild(btn);
    }
    region.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));

    toast.onclick = dismiss;
    setTimeout(dismiss, action ? 9000 : Math.min(7000, 2500 + message.length * 35));
}

export function showInfoModal(title, message) {
    if (SUCCESS_TITLE.test(String(title).trim())) {
        showToast(message || title, 'success');
        return;
    }

    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalMessage.style.whiteSpace = 'pre-wrap';
    modalConfirmBtn.style.display = 'none';
    modalCancelBtn.textContent = 'OK';
    modalCancelBtn.className = 'btn btn-primary';

    genericModal.classList.remove('hidden');
    modalCancelBtn.focus();

    modalCancelBtn.onclick = () => { genericModal.classList.add('hidden'); };
}

// =====================================================================
// SUIVI DES ERREURS : chaque erreur chez un utilisateur est envoyée dans
// la collection "errorLogs", consultable par l'admin (page Erreurs).
// =====================================================================
let currentPageId = null;
const reportedErrors = new Set();
let reportedCount = 0;
let reporting = false;
const MAX_REPORTS_PER_SESSION = 15;
const originalConsoleError = console.error.bind(console);

export function reportError(error, context = '') {
    try {
        if (reporting || !currentUser || reportedCount >= MAX_REPORTS_PER_SESSION) return;
        const message = String(error?.message || error || 'Erreur inconnue').slice(0, 500);
        // Les coupures réseau ne sont pas des bugs : inutile de les remonter
        if (/offline|unavailable|failed to fetch|network/i.test(message) && !navigator.onLine) return;
        const key = `${context}|${message}`;
        if (reportedErrors.has(key)) return;
        reportedErrors.add(key);
        reportedCount++;
        reporting = true;
        addDoc(collection(db, "errorLogs"), {
            message,
            context: String(context).slice(0, 200),
            stack: String(error?.stack || '').slice(0, 2000),
            page: currentPageId || '',
            uid: currentUser.uid,
            userName: currentUser.displayName || currentUser.email || '',
            appVersion: APP_VERSION,
            userAgent: navigator.userAgent.slice(0, 300),
            online: navigator.onLine,
            clientTime: new Date().toISOString(),
            createdAt: serverTimestamp(),
        }).catch(() => {}).finally(() => { reporting = false; });
    } catch {
        reporting = false;
    }
}

// Cadrage forcé : pas de zoom (iPhone ignore user-scalable=no) ni de décalage horizontal
['gesturestart', 'gesturechange'].forEach(type => document.addEventListener(type, e => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
window.addEventListener('scroll', () => { if (window.scrollX) window.scrollTo(0, window.scrollY); }, { passive: true });

window.addEventListener('error', (event) => {
    // « Script error. » vient d'un script externe (Tailwind, Chart.js, extension du navigateur) :
    // le navigateur cache le détail, il n'y a rien à corriger côté appli, on ne l'enregistre donc pas.
    if (!event.error && /^Script error\.?$/i.test(String(event.message || '').trim())) return;
    reportError(event.error || event.message, 'Erreur JavaScript');
});
window.addEventListener('unhandledrejection', (event) => reportError(event.reason, 'Promesse non gérée'));
// Les erreurs déjà attrapées par les pages (console.error) sont aussi remontées
console.error = (...args) => {
    originalConsoleError(...args);
    const error = args.find(a => a instanceof Error) || args.find(a => a && a.message);
    const context = args.filter(a => typeof a === 'string').join(' ').slice(0, 200);
    if (error || context) reportError(error || context, context);
};


// Bouton « Afficher / Masquer » sur les champs mot de passe : on voit ce qu'on tape au lieu des points.
// Affiché en clair, le clavier du téléphone ne doit ni mettre de majuscule ni corriger le mot de passe.
function setupPasswordToggles(ids) {
    ids.forEach(id => {
        const input = document.getElementById(id);
        if (!input || input.dataset.toggle) return;
        input.dataset.toggle = '1';
        input.setAttribute('autocapitalize', 'none');
        input.setAttribute('autocorrect', 'off');
        input.spellcheck = false;
        const wrap = document.createElement('div');
        wrap.className = 'pw-toggle-wrap';
        input.parentNode.insertBefore(wrap, input);
        wrap.appendChild(input);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pw-toggle-btn';
        const sync = () => {
            const shown = input.type === 'text';
            btn.textContent = shown ? 'Masquer' : 'Afficher';
            btn.setAttribute('aria-label', shown ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
            btn.setAttribute('aria-pressed', String(shown));
        };
        btn.onclick = () => {
            input.type = input.type === 'password' ? 'text' : 'password';
            sync();
            input.focus();
        };
        // Repasse en points à l'envoi du formulaire (le gestionnaire de mots de passe l'enregistre mieux)
        input.form?.addEventListener('submit', () => { input.type = 'password'; sync(); });
        sync();
        wrap.appendChild(btn);
    });
}
