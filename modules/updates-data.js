export const updatesLog = [
    {
        version: 'v4.22.0',
        date: '29 décembre 2026',
        changes: [
            "**Deux nouvelles fiches de contrôle** : M1 · Maisons et appartements privés, et C1 · Fin de chantier (15 points chacune).",
            "**Gîtes** : dans la fiche G1, deux champs « Objets oubliés » et « Dégâts constatés ». Ils sont ajoutés aux observations de la fiche. « Dégâts constatés » existe aussi dans M1 et C1.",
            "**Photos dans les fiches** : jusqu'à 6 photos, visibles par l'équipe et l'admin. Elles ne partent pas au client et sont gardées 6 mois.",
            "**Correction** : le PDF d'une fiche avec de longues observations (plus de 240 caractères) ne se créait pas.",
            "**Admin** : une alerte indique les chantiers sans fiche, « Classer les chantiers » propose un modèle quand il peut le deviner, et un nouveau chantier demande de choisir sa fiche.",
        ]
    },
    {
        version: 'v4.21.0',
        date: '29 décembre 2026',
        changes: [
            "**Pointage en cours dans les notifications** (Android) : mettez en pause, reprenez ou terminez votre pointage sans ouvrir l'appli. Sans réseau, l'heure de l'appui est gardée et envoyée plus tard. Il faut avoir activé les notifications dans Paramètres.",
            "**Widget pour l'écran d'accueil** : avec la nouvelle version de l'appli Android, le chrono et les boutons sont directement sur l'écran d'accueil.",
            "Si vous devez d'abord remplir la fiche de contrôle du chantier, « Terminer » ouvre l'appli.",
        ]
    },
    {
        version: 'v4.20.0',
        date: '28 décembre 2026',
        changes: [
            "**Nouveau thème Motocross Honda** (Paramètres → Thème → Ambiances) : rouge racing, logo Honda dans le menu, en fond et au démarrage de l'appli, damier d'arrivée, piste de terre et traces de pneus. Une CRF450R n° 1 saute à travers l'écran, puis repasse en roue arrière avec une autre Honda à ses trousses, et le panneau de stand affiche « RIDE RED ».",
        ]
    },
    {
        version: 'v4.19.3',
        date: '28 décembre 2026',
        changes: [
            "**Photos** : les photos HEIC / HEIF (format par défaut de beaucoup de téléphones) sont maintenant acceptées pour les pleins de carburant, les photos avant / après et les retours clients.",
            "**Carburant** : la photo est vérifiée dès qu'elle est choisie, et l'appli dit tout de suite si elle ne peut pas être lue.",
        ]
    },
    {
        version: 'v4.19.2',
        date: '22 décembre 2026',
        changes: [
            "**Thème « Super RGB »** : le bandeau lumineux et le fond ne disparaissent plus par instants sur téléphone, et les dégradés sont plus doux.",
        ]
    },
    {
        version: 'v4.19.1',
        date: '22 décembre 2026',
        changes: [
            "**Thème « Super RGB »** : les couleurs ne clignotent plus, elles défilent maintenant de façon fluide.",
        ]
    },
    {
        version: 'v4.19.0',
        date: '22 décembre 2026',
        changes: [
            "**Nouveau thème « Super RGB »** (Paramètres → Thème → Ambiances) : du RGB partout. Bandeau LED autour de l'écran, cartes, boutons, menu, titres, chrono et champs qui changent de couleur en continu, jusqu'à l'animation de démarrage. Les couleurs restent fixes si le téléphone demande moins d'animations.",
        ]
    },
    {
        version: 'v4.18.3',
        date: '20 décembre 2026',
        changes: [
            "**Connexion** : un bouton « Afficher » à côté du mot de passe permet de voir ce qu'on tape au lieu des points. En clair, le téléphone ne met plus de majuscule ni de correction automatique.",
        ]
    },
    {
        version: 'v4.18.2',
        date: '19 décembre 2026',
        changes: [
            "**Connexion** : le message d'erreur donne la vraie raison (trop de tentatives, pas de réseau, compte désactivé…) au lieu d'afficher « mot de passe incorrect » à chaque fois.",
            "**Admin - Équipe** : après un changement de mot de passe, l'adresse exacte avec laquelle l'employé doit se connecter est affichée (après mise à jour de la fonction sur Firebase).",
        ]
    },
    {
        version: 'v4.18.1',
        date: '8 décembre 2026',
        changes: [
            "**Rétrospective à portée de main** : une carte « Ta rétrospective est prête » en haut du Planning ouvre directement votre année en story. Pour l'admin, la carte du tableau de bord ouvre la rétrospective de l'équipe.",
        ]
    },
    {
        version: 'v4.18.0',
        date: '7 décembre 2026',
        changes: [
            "**Nouvelle page « Rétrospective »** (menu) : votre année de travail depuis décembre 2025 en chiffres. Une story plein écran, lancée d'office à la première ouverture, (heures, mois record, chantier n°1, binôme de l'année, km, records, votre profil), puis un tableau de bord complet : heures par mois, calendrier de l'année, top chantiers, jour × heure, collègues, kilomètres et records. Avec aussi la course de l'année animée, les moments forts, les 4 saisons et le détail de chaque mois.",
            "**Admin** : le bouton « Équipe » montre la même rétrospective pour toute l'équipe, avec le classement des personnes et les records collectifs.",
        ]
    },
    {
        version: 'v4.17.2',
        date: '27 novembre 2026',
        changes: [
            "**Nouvelle fiche G1 · Gîtes et locations de vacances** : 15 points pensés pour les locations (chambres et lits, linge, cuisine, électroménager, vaisselle, salle de bain, extérieur, contrôle final…). Elle se choisit comme les autres dans « Classer les chantiers » ou dans la fiche du chantier, et part au client avec le mail du soir.",
        ]
    },
    {
        version: 'v4.17.1',
        date: '25 novembre 2026',
        changes: [
            "**Admin - Classer les chantiers** : dans « Fiches de contrôle », le bouton « Classer les chantiers » liste tous les chantiers avec A1, A2, B1 ou Aucune. Un toucher suffit, c'est enregistré tout de suite. Recherche et filtre par modèle pour retrouver vite ceux à corriger.",
        ]
    },
    {
        version: 'v4.17.0',
        date: '25 novembre 2026',
        changes: [
            "**Fiche de contrôle du chantier** : sur les chantiers qui en ont une, une personne de l'équipe la remplit à chaque passage, à tour de rôle (celle qui l'a remplie il y a le plus longtemps). La carte « Fiche de contrôle à remplir » apparaît sous le minuteur : on coche Fait, À revoir ou S.O. pour chaque point. Elle est obligatoire avant d'arrêter son pointage ; les collègues ne sont pas bloqués et peuvent la reprendre si la personne prévue n'est pas là.",
            "**Admin** : le modèle (A1 autres locaux pro, A2 espaces communs, B1 bureaux), la zone et les lignes hors prestation se règlent dans la fiche du chantier. Nouvelle page « Fiches de contrôle » : chaque chantier et toutes ses fiches en détail, avec l'aperçu et le PDF. La fiche validée part automatiquement au client avec le mail « Nettoyage effectué » du soir.",
        ]
    },
    {
        version: 'v4.16.0',
        date: '24 novembre 2026',
        changes: [
            "**Messagerie : bloquer quelqu'un** : dans les infos d'une discussion (ou depuis la liste des membres d'un groupe), touchez « Bloquer ». La discussion privée est fermée dans les deux sens, ses messages dans les groupes sont masqués pour vous et vous ne recevez plus de notification pour ses messages. « Débloquer » rétablit tout.",
        ]
    },
    {
        version: 'v4.15.1',
        date: '15 novembre 2026',
        changes: [
            "**Nouveau thème Motocross Yamaha** : bleu racing, damier d'arrivée, piste de terre, traces de pneus et éclaboussures de boue. Une YZ450F n° 1 saute à travers l'écran, puis repasse en roue arrière avec un concurrent à ses trousses, et le panneau de stand donne les écarts. À choisir dans Paramètres → Thème.",
        ]
    },
    {
        version: 'v4.12.2',
        date: '2 novembre 2026',
        changes: [
            "**Correction - Planning qui ne s'affichait plus** : après une mise à jour installée pendant que l'appli était ouverte, une page pouvait afficher « Une erreur est survenue ». Désormais, le changement de page suivant recharge l'appli directement sur la bonne page, et une page qui plante pour cette raison se répare toute seule.",
        ]
    },
    {
        version: 'v4.12.1',
        date: '2 novembre 2026',
        changes: [
            "**Thème Esprit de Noël, encore plus festif** : bonnet de Père Noël sur votre avatar, le chrono emballé comme un cadeau, du houx sur les cartes, des boules qui se balancent, un cadeau qui tombe en parachute du traîneau, des lutins qui défilent avec une banderole « Joyeux Noël ! », un bonhomme de neige, et le Père Noël tient une pancarte avec le compte à rebours jusqu'à Noël.",
        ]
    },
    {
        version: 'v4.12.0',
        date: '2 novembre 2026',
        changes: [
            "**Photos avant / après** : au démarrage et à l'arrêt d'un pointage, vous pouvez prendre une photo du chantier (facultatif, bouton « Photo avant » / « Photo après »). Elles apparaissent dans l'historique et sont gardées 6 mois.",
            "**Confidentialité** : chacun ne voit plus que ses propres pointages (et ceux où un collègue l'a noté comme équipier). La responsable voit tout, comme avant.",
            "**Planification automatique (admin)** : nouveau critère « Garder les équipes habituelles » : les personnes qui travaillent souvent ensemble restent ensemble quand c'est possible. La préparation lit aussi beaucoup moins de données.",
            "**Retours clients (admin)** : un bouton joint en un clic les photos avant / après du pointage.",
        ]
    },
    {
        version: 'v4.11.0',
        date: '2 novembre 2026',
        changes: [
            "**Thèmes - 4 nouvelles ambiances** : Carnet (papier quadrillé, titres écrits à la main), Aurore boréale (voiles verts et violets qui ondulent), Sakura (rose pâle, pétales de cerisier qui tombent) et Esprit de Noël (le traîneau du Père Noël traverse le ciel, des lutins passent en bas de l'écran, le Père Noël vient faire coucou, avec neige, guirlande lumineuse et village enneigé). À choisir dans Paramètres → Thème.",
        ]
    },
    {
        version: 'v4.10.0',
        date: '2 novembre 2026',
        changes: [
            "**Plus rapide au démarrage** : les outils PDF et graphiques ne se chargent plus à l'ouverture de l'appli, seulement quand on s'en sert.",
            "**Pages plus fluides** : chaque page commence à se charger dès qu'on touche l'onglet, et les listes d'équipe et de chantiers restent en mémoire quelques minutes.",
            "**Tableau de bord (admin)** : les heures de la semaine, du mois et de l'année viennent de résumés quotidiens préparés par le serveur. Les chiffres s'affichent tout de suite depuis le téléphone puis se mettent à jour. Les blocs du bas se chargent quand on descend jusqu'à eux.",
            "**Heures chantiers (admin)** : la liste montre les chantiers passés ces 3 derniers mois ; ouvrir un chantier charge tout son historique. Un bouton affiche aussi les chantiers plus anciens.",
            "**Journal d'audit (admin)** : les 50 derniers pointages, puis « Voir plus ».",
        ]
    },
    {
        version: 'v4.9.3',
        date: '2 novembre 2026',
        changes: [
            "**Mises à jour automatiques** : l'appli ne demande plus jamais « Mettre à jour / Plus tard ». Chaque nouvelle version s'installe toute seule et l'appli se recharge dès que vous ne vous en servez pas (jamais pendant une saisie).",
        ]
    },
    {
        version: 'v4.9.2',
        date: '2 novembre 2026',
        changes: [
            "**Mises à jour automatiques** : plus besoin d'appuyer sur « Mettre à jour ». La nouvelle version s'installe toute seule, quand l'appli est en arrière-plan ou que vous ne vous en servez pas (jamais pendant une saisie).",
            "**Nouveautés** : après une mise à jour, un petit message s'affiche quelques secondes au lieu d'une fenêtre à fermer. Touchez « Nouveautés » pour les lire, ou retrouvez-les dans Paramètres.",
        ]
    },
    {
        version: 'v4.9.1',
        date: '2 novembre 2026',
        changes: [
            "**Retours clients** : une photo ouverte en grand s'affiche maintenant bien au milieu de l'écran, sur téléphone aussi.",
        ]
    },
    {
        version: 'v4.9.0',
        date: '2 novembre 2026',
        changes: [
            "**Retours clients** : quand un client n'est pas satisfait d'un passage, la responsable peut vous transmettre son message. Vous recevez une notification et un bandeau s'affiche sur l'accueil.",
            "**Lire un retour** : menu → Retours clients. Vous y trouvez le message du client, le mot de la responsable et les photos éventuelles. Touchez « J'ai pris connaissance » une fois lu.",
            "**Donner sa version** : si vous n'êtes pas d'accord, vous pouvez répondre une fois. La responsable voit votre réponse.",
            "**Historique** : le chantier concerné est marqué « Retour client ».",
            "**Responsable** : dans l'historique d'un employé, le bouton bulle d'un pointage crée un retour (niveau, ce qui n'allait pas, message du client à coller, photos, collègues du même chantier). Tout est regroupé dans Admin → Retours clients.",
        ]
    },
    {
        version: 'v4.8.0',
        date: '1er novembre 2026',
        changes: [
            "**Thèmes - 3 nouvelles ambiances** : Cyber (graphite et néon vert), Nuit Étoilée (ciel animé, étoiles filantes, verre dépoli) et Arcade 8-bit (coucher de soleil rétro, pixels, ombres dures).",
            "**Thèmes de couleur** : chaque couleur a maintenant sa propre police de titres, ses arrondis, un halo de fond et un menu teinté.",
            "**Paramètres → Thème** : chaque choix montre un aperçu de l'appli dans ses couleurs, rangé en « Couleurs » et « Ambiances ».",
            "**Maine Coon** : les deux thèmes Maine Coon sont retirés. Si vous les utilisiez, l'appli passe automatiquement sur le thème Chat.",
        ]
    },
    {
        version: 'v4.7.1',
        date: '1er novembre 2026',
        changes: [
            "**Notifications - Téléphone partagé** : après « Déconnexion », le téléphone ne reçoit plus les notifications de ce compte. Le compte suivant se voit proposer de les activer pour lui.",
        ]
    },
    {
        version: 'v4.7.0',
        date: '1er novembre 2026',
        changes: [
            "**Notifications** : recevez une alerte sur votre téléphone, même quand l'appli est fermée. L'appli vous propose de les activer ; sinon, Paramètres → Notifications.",
            "**Ce que vous recevez** : nouveaux messages (sauf discussions en sourdine, ou si on vous @mentionne), planning publié ou modifié, réponse à vos congés, et « As-tu oublié de pointer ? » quand un pointage dépasse de 30 min le temps prévu. Chaque type peut être coupé dans Paramètres.",
            "**Toucher la notification** ouvre directement la bonne discussion ou le bon écran.",
            "**iPhone** : les notifications marchent quand l'appli est sur l'écran d'accueil (iOS 16.4 ou plus récent). Le bouton « Ajouter à l'écran d'accueil » montre comment faire.",
        ]
    },
    {
        version: 'v4.6.0',
        date: '1er novembre 2026',
        changes: [
            "**Messagerie - Groupes** : créez un groupe (bouton +, « Nouveau groupe »), avec un nom et les collègues de votre choix, ou « Toute l'équipe » en un clic. L'admin du groupe peut le renommer, ajouter ou retirer des membres et nommer d'autres admins ; chacun peut le quitter.",
            "**Messagerie - Réponses et réactions** : touchez un message pour y répondre (le message d'origine est cité), réagir 👍 ❤️ 😂 😮 🙏 ✅, le copier, le modifier ou le supprimer.",
            "**Messagerie - Vu** : « Vu » sous votre dernier message, et dans un groupe « Vu par » avec les prénoms.",
            "**Messagerie - Mentions** : tapez @ dans un groupe pour citer un collègue ; son nom ressort dans le message.",
            "**Messagerie - Organisation** : recherche, discussions épinglées en haut, sourdine (plus de bandeau sur l'accueil), séparateurs par jour, liens cliquables, messages sur plusieurs lignes.",
            "**Sécurité** : le texte des messages ne peut plus contenir de code caché, et seuls les membres d'un groupe lisent ses messages.",
        ]
    },
    {
        version: 'v4.5.1',
        date: '1er novembre 2026',
        changes: [
            "**Déconnexion** : l'application se recharge après « Se déconnecter ». Sur un téléphone partagé, le compte suivant ne voit plus rien du précédent et ne reste plus bloqué au chargement.",
        ]
    },
    {
        version: 'v4.5.0',
        date: '1er novembre 2026',
        changes: [
            "**Admin - Fiches de l'équipe** : nouveau bouton **🚗 Permis & notes** sur chaque fiche. L'administrateur peut indiquer lui-même si la personne conduit et lui mettre ses notes de compétences, sans attendre qu'elle le fasse.",
            "**Admin - Fiches de l'équipe** : les comptes suspendus ne sont plus affichés (ils restent dans Admin → Équipe).",
            "**Admin - Planification** : un super admin placé à la main sur un chantier est maintenant retiré par « Proposer le planning » et remplacé.",
            "**Admin - Chantiers** : les lieux des Petites Fées arrivent avec une fiche complète (adresse, e-mail du propriétaire, durée, heure habituelle, accès, nombre de chambres…) et la pastille 🧚 Petites Fées. Les chantiers sans GPS sont localisés automatiquement.",
        ]
    },
    {
        version: 'v4.4.1',
        date: '1er novembre 2026',
        changes: [
            "**Admin - Planification** : « Connaît déjà le chantier » s'appuie maintenant sur l'historique réel des pointages. Sur une vraie semaine, l'algorithme envoie quelqu'un qui connaît le chantier sur 100 % des chantiers, contre presque aucun avant.",
        ]
    },
    {
        version: 'v4.4.0',
        date: '1er novembre 2026',
        changes: [
            "**Admin - Équipe** : nouveau statut **⭐ Super admin**. Un super admin a tous les droits d'administrateur et n'est **jamais placé sur les chantiers** (ni par « Proposer le planning », ni dans la liste Équipe du planning). Il n'a pas de profil de travail à remplir. Pour l'activer : Équipe → bouton ⭐ sur la personne.",
        ]
    },
    {
        version: 'v4.3.2',
        date: '1er novembre 2026',
        changes: [
            "📣 **Important : complétez votre profil de travail (1 minute)**",
            "Les plannings vont maintenant être préparés automatiquement. Pour qu'on vous mette sur les chantiers où vous êtes le plus à l'aise, et avec les collègues que vous appréciez, on a besoin de vous.",
            "👉 Allez dans **Mes statistiques**, partie **Mon profil de travail**, et remplissez :",
            "🚗 **Conducteur** : touchez « Je suis conducteur·rice » si vous pouvez conduire la voiture de l'équipe, sinon « Je ne conduis pas ».",
            "⭐ **Mes compétences** : donnez-vous une note de 1 (pas à l'aise) à 5 (très à l'aise) pour chaque tâche : lits & linge, salles de bain, cuisine, sols, poussière, vitres, repassage, gros nettoyage. Soyez honnête, c'est pour vous faciliter la vie.",
            "💚 **Avec qui j'aime travailler** : cochez tous les collègues avec qui vous aimez travailler. 🔒 Seul l'administrateur le voit, jamais vos collègues.",
            "Tout s'enregistre tout seul. Quand c'est fini, vous voyez « ✓ Profil complet ». Merci !",
        ]
    },
    {
        version: 'v4.3.1',
        date: '1er novembre 2026',
        changes: [
            "**Admin - Planification** : les lignes « Congé » du planning ne sont plus jamais prises pour des chantiers à pourvoir.",
        ]
    },
    {
        version: 'v4.3.0',
        date: '1er novembre 2026',
        changes: [
            "**Mon profil de travail** : « Avec qui j'aime travailler » montre tous vos collègues. Cochez tous ceux avec qui vous aimez travailler, autant que vous voulez. Les autres, ne les cochez pas, simplement. Visible uniquement par l'administrateur.",
            "Bouton « Je ne conduis pas » et indicateur « Profil complet / à compléter » qui dit exactement ce qui manque.",
            "**Accueil** : un rappel « Complétez votre profil de travail » s'affiche tant que le conducteur ou les 8 compétences ne sont pas renseignés.",
            "**Admin - Fiches de l'équipe** : compteur « Profils de travail à compléter ».",
            "**Admin - Planification** : la liste des employés au profil incomplet s'affiche dans la proposition.",
        ]
    },
    {
        version: 'v4.1.0',
        date: '1er novembre 2026',
        changes: [
            "**Admin - Planification** : l'algorithme « Proposer le planning » est beaucoup plus puissant. Il fait 6 essais complets, améliore chacun jusqu'à ce que plus aucun échange ne fasse mieux, et garde le meilleur. Le calcul se fait en arrière-plan : l'écran ne fige plus.",
            "Il tient compte des **trajets** entre chantiers (pas deux chantiers éloignés trop rapprochés pour la même personne) et des **heures imposées** des chantiers, et il cherche à réduire les kilomètres.",
            "Il utilise la **durée réelle** de chaque chantier, apprise des pointages des 4 derniers mois (option désactivable).",
            "**Contrôle indépendant** : chaque proposition est revérifiée par un second programme. Vous voyez « aucune règle enfreinte », ou exactement quelle règle est impossible à respecter et pourquoi.",
            "**Remplacement** : une personne placée à la main puis mise en congé est retirée automatiquement, et seules ses places sont recalculées.",
            "Panneau de qualité : pire écart d'heures, écart inévitable (par exemple quand il manque des conducteurs), conducteurs, compétences, kilomètres, nombre de changements.",
        ]
    },
    {
        version: 'v4.0.0',
        date: '31 octobre 2026',
        changes: [
            "**Mes statistiques → Mon profil de travail** : « Je suis conducteur·rice » en un clic, vos compétences notées de 1 à 5 par tâche (lits, salles de bain, cuisine, sols, poussière, vitres, repassage, gros nettoyage) et les collègues avec qui vous aimez travailler (visible uniquement par l'administrateur).",
            "**Admin - Planification** : nouveau bouton « Proposer le planning ». L'application compose les équipes de la semaine : contrats remplis au maximum (ou même pourcentage du contrat pour tout le monde quand il y a moins de travail), un conducteur par équipe, congés respectés, une personne à l'aise sur chaque tâche importante, quelqu'un qui connaît déjà le chantier, et les binômes qui s'entendent. Vous voyez pourquoi chaque équipe a été choisie, puis vous appliquez et ajustez à la main.",
            "**Admin - Chantiers** : nouvelle partie « Équipe & tâches » (nombre de personnes et importance de chaque tâche, avec des réglages rapides Gîte, Maison, Bureau, Fin de chantier).",
            "**Admin - Fiches de l'équipe** : profil de travail de chaque membre, avec la possibilité de corriger les notes et le statut conducteur.",
        ]
    },
    {
        version: 'v3.9.9',
        date: '27 octobre 2026',
        changes: [
            "**Nouveau thème Chat** : dans Paramètres → Thème, choisissez « Chat ». Un chat roux veille sur vos journées, passe la tête au-dessus du chrono, fait la sieste quand il n'y a rien de prévu, et laisse ses empreintes un peu partout.",
            "En mode Sombre, c'est un chat noir aux yeux dorés, sous la lune et les étoiles.",
        ]
    },
    {
        version: 'v3.8.6',
        date: '26 octobre 2026',
        changes: [
            "**Admin - Chantiers** : nouveau champ « E-mail du client » dans la fiche du chantier.",
            "**Chantiers** : bouton « Envoyer un e-mail » sur la fiche : il ouvre Gmail avec l'adresse du client et le nom du chantier déjà remplis.",
            "**Pointage** : pendant un pointage, le bouton e-mail apparaît aussi sous Waze et Google Maps.",
        ]
    },
    {
        version: 'v3.8.5',
        date: '26 octobre 2026',
        changes: [
            "**Pointage** : la liste des chantiers a le nouveau style (fini la liste blanche du téléphone) et suit le mode sombre.",
            "**Pointage** : les chantiers du jour apparaissent en premier, puis ceux de la semaine, puis tous les autres par ordre alphabétique.",
            "**Pointage** : barre de recherche pour trouver un chantier en tapant quelques lettres.",
        ]
    },
    {
        version: 'v3.8.4',
        date: '26 octobre 2026',
        changes: [
            "**Pointage** : les fenêtres « Démarrer un pointage » et « Finaliser le pointage » ont le nouveau style et suivent le mode sombre.",
            "**Admin - Kilomètres** : quand vous corrigez l'adresse d'un chantier, l'application propose de recalculer les km des journées déjà enregistrées avec l'ancienne adresse.",
            "**Admin - Historique** : nouveau bouton « Recalculer » sur chaque journée pour refaire le calcul des kilomètres.",
            "**Admin - Équipe et Congés** : finitions du nouveau style (fenêtre Transférer / Dupliquer, collègues externes, demandes de congés).",
        ]
    },
    {
        version: 'v3.8.3',
        date: '26 octobre 2026',
        changes: [
            "**Nouveau style** pour la Planification, les Congés, Mes statistiques, les Écarts d'heures et le détail d'un chantier.",
            "**Planification** : le jour actuel est mis en avant, les jours et les chantiers sont plus lisibles, l'équipe s'affiche au-dessus du planning sur ordinateur.",
            "**Congés** : statuts plus clairs (en attente, approuvé, refusé) et navigation par flèches entre les semaines.",
        ]
    },
    {
        version: 'v3.8.2',
        date: '26 octobre 2026',
        changes: [
            "La nouvelle icône s'installe aussi sur l'écran d'accueil du téléphone.",
        ]
    },
    {
        version: 'v3.8.1',
        date: '26 octobre 2026',
        changes: [
            "**Nouvelle icône** de l'application.",
            "**Mises à jour plus simples** : quand une nouvelle version sort, une fenêtre « Nouvelle version disponible » s'affiche. Appuyez sur « Mettre à jour » et l'application se recharge toute seule.",
        ]
    },
    {
        version: 'v3.8.0',
        date: '26 octobre 2026',
        changes: [
            "**Nouvelle animation au démarrage** : 10 secondes, touchez l'écran pour la passer.",
            "**Kilomètres automatiques** : le bouton « Je suis le conducteur » est supprimé, les kilomètres sont maintenant toujours calculés.",
            "**Trajet retour** : en fin de journée (à partir de 23 h), le trajet du dernier chantier jusqu'au dépôt est ajouté automatiquement, avec les km et le temps de route. Il apparaît dans l'historique et dans les totaux.",
            "**Planning** : la carte de pointage affiche les heures, les km et le temps de route du jour, et les boutons Waze / Google Maps du chantier en cours.",
            "**Historique** : les trajets se recalculent tout seuls quand un pointage est ajouté, modifié ou supprimé.",
            "« Collègues présents » a été retiré du pointage et de l'historique.",
            "Les boutons Waze et Google Maps restent disponibles comme avant."
        ]
    },
    {
        version: 'v3.7.3',
        date: '24 octobre 2026',
        changes: [
            "**Nouvelle interface**",
            "L'application a été entièrement redessinée, pensée d'abord pour le téléphone. Toutes vos fonctions sont toujours là.",
            "Barre d'onglets en bas : Planning, Chantiers, Historique, Tournée, et « Plus » pour le reste du menu.",
            "Nouvel écran de connexion, fenêtres plus claires qui s'ouvrent depuis le bas, boutons plus grands et faciles à toucher.",
            "Les messages de réussite s'affichent en petite notification qui disparaît seule ; touchez à côté d'une fenêtre pour la fermer.",
            "**Mode sombre** : dans les Paramètres, choisissez Clair, Sombre ou Automatique, pour chaque couleur. Les couleurs ont été revues.",
            "**Pointage**",
            "Minuteur repensé : statut « en cours » ou « en pause », heure de démarrage, gros boutons Pause et Arrêter, légère vibration.",
            "Le minuteur s'affiche aussi dans le titre de l'onglet.",
            "**Fonctionne sans réseau** : vous pouvez ouvrir l'application et pointer sans 4G. Le pointage est envoyé automatiquement dès le retour du réseau.",
            "**Planning**",
            "La journée d'aujourd'hui est mise en avant et les jours libres prennent moins de place. Glissez à gauche ou à droite pour changer de semaine, touchez la date pour revenir à la semaine en cours.",
            "**Ajouter un chantier** : le bouton « + Ajouter un chantier » sous chaque jour permet d'ajouter un chantier reçu sur papier, avec le nombre de personnes présentes. Vous pouvez retirer vos propres ajouts.",
            "**Ma tournée** (nouvel onglet)",
            "Calculez l'ordre idéal de vos chantiers de la journée : heure de départ conseillée depuis Marche, heures d'arrivée, kilomètres et itinéraire Waze / Google Maps pour chaque étape.",
            "Les rendez-vous (arrivée 10 minutes avant) et les chantiers à terminer avant une heure précise sont toujours respectés.",
            "La tournée reste enregistrée, vous pouvez changer l'ordre avec les flèches, et l'étape en cours est indiquée.",
            "**Infos chantiers**",
            "Vos chantiers de la semaine apparaissent en premier, avec recherche, bouton Itinéraire et codes d'accès copiables d'un appui.",
            "**Historique**",
            "Boutons plus clairs, et un pointage en cours affiche maintenant son heure de début.",
            "**Installation**",
            "Le bouton « Télécharger l'application » des Paramètres installe directement l'application sur Android et ordinateur. Sur iPhone, une fenêtre montre où appuyer.",
            "**Corrections**",
            "Les statistiques n'affichent plus « NaN » pendant un pointage en cours.",
            "Un double appui ne peut plus ajouter deux fois le même pointage suggéré.",
            "Plus de zoom automatique sur iPhone quand on touche un champ.",
            "Application plus rapide et moins gourmande en batterie et en données.",
        ]
    },
    {
        version: 'v3.6.9',
        date: '20 octobre 2026',
        changes: ["📱 **Installation de l'application facilitée**",
            "Un nouveau bouton a été ajouté dans vos Paramètres ! Vous pouvez désormais installer la pointeuse directement sur votre écran d'accueil (Android et iPhone) pour y accéder en un clic comme une vraie application.",
            ]
            },
    {
        version: 'v3.6.8',
        date: '9 août 2026',
        changes: [
            "🔒 **Confidentialité & Vie Privée (RGPD)**",
            "Les motifs de vos absences (Médical, Familial, Autre...) sont désormais strictement confidentiels. Vos collègues verront uniquement la mention neutre \"Absent(e)\" dans le planning de l'équipe. Seul l'administrateur et vous-même pouvez voir la vraie raison.",
            "📅 **Règle stricte des 7 jours**",
            "Le système de demande de congés a été mis à jour. Le calendrier bloque désormais automatiquement les 7 prochains jours. N'oubliez pas d'anticiper vos demandes !",
            "👑 **Interface d'administration repensée**",
            "L'écran de validation des congés a été totalement transformé avec un tableau de bord à double colonne (Demandes urgentes à traiter / Historique récent) pour une gestion beaucoup plus fluide."
        ]
    },
    {
        version: 'v3.6.7',
        date: '6 août 2026',
        changes: [
            "👤 **Nouveau : Gérez votre profil utilisateur !**",
            "Vous avez désormais la possibilité de mettre à jour vos informations personnelles directement depuis l'application.",
            "👉 **Action requise :** Rendez-vous dans l'onglet **Mes Statistiques** pour compléter vos coordonnées : GSM, Adresse complète, Numéro de Registre National et votre numéro de compte (IBAN).",
            "✨ *Merci de prendre 2 minutes pour remplir ces données, cela nous fera gagner un temps précieux pour l'administratif !*"
        ]
    },
    {
        version: 'v3.6.5',
        date: '22 juillet 2026',
        changes: [
           "Fais le chat ?"
        ]
    },
    {
        version: 'v3.6.4',
        date: '22 juillet 2026',
        changes: [
            "### Nouveaux Thèmes Exclusifs : Maine Coon 🐾",
            "✨ **Design Glassmorphism** : Refonte visuelle avec une interface ultra-moderne. Les cartes de l'application se transforment en verre dépoli (translucide) pour un rendu haut de gamme.",
            "☀️ **Maine Coon (Clair)** : Une ambiance lumineuse et élégante avec une superbe photo HD d'un Maine Coon blanc en arrière-plan.",
            "🌙 **Maine Coon (Sombre)** : Un mode nuit luxueux et apaisant pour les yeux, mettant en valeur un majestueux Maine Coon noir avec des contrastes dorés."
        ]
    },
    {
        version: 'v3.6.2',
        date: '15 juillet 2026',
        changes: [
            "Miaou",
            
        ]
    },
    {
        version: 'v3.6.1',
        date: '28 juin 2026',
        changes: [
            "### Nouvelle Fonctionnalité : Audit & Sauvegarde 🔐",
            "📊 **Audit des heures perdues** : Nouveau système de calcul automatique pour identifier l'écart entre les heures prévues par chantier (quotas par passage) et les heures réellement prestées. Génération de rapports PDF",
            "💾 **Transfert de données sécurisé** : Ajout d'une fonctionnalité permettant de sauvegarder l'intégralité de votre historique de pointages et vos paramètres en cas de changement de compte ou de perte de profil."
        ]
    },
    {
        version: 'v3.6.0',
        date: '26 mars 2026',
        changes: [
            "### Gestion de l'Équipe",
            "🗄️ **Archivage des employés (Nouveau)** : Vous pouvez désormais archiver un ancien employé au lieu de le supprimer brutalement. Cela permet de conserver son historique de pointages pour la comptabilité (pendant 1 an, 3 ans ou 5 ans), tout en le retirant de l'application.",
            "🗑️ **Suppression totale** : L'option de suppression définitive et irréversible d'un compte ET de la totalité de ses pointages associés reste disponible lors de l'archivage.",
            "### Améliorations du Planning",
            "⚙️ **Affichage de l'équipe sur mesure** : Un nouveau bouton ⚙️ (engrenage) fait son apparition à côté de la liste d'équipe. Il vous permet de masquer ou d'afficher temporairement certains collègues de la liste latérale (très pratique pour les arrêts maladie ou les longs congés) sans avoir à toucher à leur compte."
        ]
    },
    {
        version: 'v3.5.9',
        date: '27 février 2026',
        changes: [
            "### Améliorations du Planning",
            "🕒 **Heure de rendez-vous** : L'heure de début planifiée par l'administrateur est désormais visible directement sur votre tableau de bord. Un badge affiche l'heure précise (ex: 08:00) à côté du nom de chaque chantier.",
            "🔒 **Sécurité Firestore** : Mise à jour globale des règles de sécurité de la base de données pour garantir un chargement instantané du planning tout en protégeant vos conversations privées."
        ]
    },
    {
        version: 'v3.5.8',
        date: '3 février 2026',
        changes: [
            "### Gestion des Chantiers",
            "📄 **Export PDF de la liste** : Un nouveau bouton permet de télécharger la liste complète de tous les chantiers (actifs et archivés) en PDF, incluant adresses, heures prévues et codes d'accès.",
            "💶 **Statut TVA** : Vous pouvez désormais indiquer si un chantier est 'Assujetti TVA' lors de sa création ou modification. Un badge visuel 'TVA' apparaît dans les listes pour une identification immédiate.",
            "🗑️ **Suppression définitive** : L'administrateur peut maintenant supprimer définitivement un chantier (avec une fenêtre de confirmation de sécurité), en plus de l'option d'archivage existante.",
            "### Améliorations du Planning",
            "🕒 **Date de publication** : Le planning affiche désormais la date et l'heure exactes de la dernière publication envoyée à l'équipe, permettant de savoir si le planning est à jour."
        ]
    },
    {
        version: 'v3.5.7',
        date: '22 décembre 2025',
        changes: [
            "### Améliorations du Tableau de Bord",
            "🔔 **Notifications de Messages** : Une nouvelle carte de notification s'affiche désormais directement sur votre tableau de bord (au-dessus du planning) lorsque vous avez des messages non lus.",
            "👀 **Aperçu Rapide** : Visualisez en un coup d'œil l'expéditeur et un extrait du dernier message reçu sans avoir à changer de page.",
            "🚀 **Accès Direct** : Cliquez simplement sur la notification pour être redirigé instantanément vers la messagerie."
        ]
    },
    {
        version: 'v3.5.6',
        date: '6 décembre 2025',
        changes: [
            "### Améliorations de la Messagerie",
            "🔴 **Messages Non Lus** : Ne manquez plus rien ! Une pastille rouge s'affiche désormais sur les conversations contenant des nouveaux messages, et le texte apparaît en gras.",
            "🗑️ **Suppression de Messages** : Vous pouvez maintenant supprimer vos propres messages (en cas d'erreur). Le message sera remplacé par une mention de suppression pour tous les participants.",
            "🗂️ **Gestion des Conversations** : Il est désormais possible de supprimer (masquer) une conversation de votre liste pour faire du tri. Elle réapparaîtra automatiquement si vous recevez un nouveau message dedans.",
            "✨ **Interface Modernisée** : Les fenêtres de confirmation (suppression, etc.) sont maintenant parfaitement intégrées au design de l'application (et au mode sombre), remplaçant les alertes classiques du navigateur."
        ]
    },
    {
        version: 'v3.5.5',
        date: '6 décembre 2025',
        changes: [
            "### Nouvelle Fonctionnalité : Messagerie 💬",
            "✨ **Messagerie Privée** : Un nouvel onglet 'Messagerie' est désormais disponible ! Vous pouvez discuter en direct avec vos collègues directement depuis l'application.",
            "🔒 **Confidentialité Garantie** : Vos conversations sont strictement privées. Seuls les participants à la discussion peuvent lire les messages (même les administrateurs n'y ont pas accès).",
            "📱 **Interface Intuitive** : Cliquez simplement sur le bouton `+` pour lancer une nouvelle conversation. L'interface est optimisée pour fonctionner aussi bien sur votre téléphone que sur ordinateur."
        ]
    },
    {
        version: 'v3.5.4',
        date: '12 novembre 2025',
        changes: [
            "### Améliorations du Tableau de Bord",
            "✨ **Accès rapide aux détails du chantier en cours** : Sur le tableau de bord, le nom du chantier sur lequel vous pointez actuellement est désormais **cliquable**. Cela ouvre la fenêtre de détails (adresse, codes, infos) sans avoir à chercher le chantier dans la liste.",
            "### Pour l'Administrateur",
            "✨ **Visualisation des pauses en temps réel** : La page \"Pointages en Temps Réel\" (📡) affiche désormais un indicateur visuel **\"EN PAUSE\"** lorsqu'un employé suspend son pointage. La carte de l'employé est mise en surbrillance et son chronomètre est figé, donnant une vision plus juste de l'activité sur le terrain."
        ]
    },
    {
        version: 'v3.5.3',
        date: '9 novembre 2025',
        changes: [
            "### Améliorations de la Page \"Paramètres\"",
            "✨ **Export PDF Professionnel** : Téléchargez l'intégralité de votre historique de pointages dans un fichier PDF clair et professionnel. L'export regroupe vos prestations jour par jour et inclut un total d'heures pour chaque journée.",
            "✨ **Changement de Mot de Passe** : Vous pouvez désormais demander un e-mail de réinitialisation de votre mot de passe directement depuis la page des paramètres.",
            "✨ **Donner un Feedback** : Une nouvelle section vous permet d'écrire une idée ou un rapport de bug et de l'envoyer directement par e-mail au développeur."
        ]
    },
    {
        version: 'v3.5.2',
        date: '9 novembre 2025',
        changes: [
            "### Nouvelle Page : 📊 Mes Statistiques",
            "✨ **Toute nouvelle page \"Mes Stats\"** : Une nouvelle section (disponible dans le menu) vous permet de consulter vos statistiques de prestation.",
            "✨ **Navigation par mois** : Consultez vos performances mois par mois à l'aide des flèches de navigation.",
            "✨ **Calcul du Solde Mensuel** : L'application calcule automatiquement votre solde d'heures. En se basant sur votre **contrat hebdomadaire** (défini par l'admin), elle affiche si vous avez des **heures supplémentaires** (en vert) ou des **heures manquantes** (en orange) pour le mois sélectionné.",
            "✨ **Top 5 Chantiers** : Visualisez instantanément les 5 chantiers sur lesquels vous avez passé le plus de temps durant le mois sélectionné, avec une barre de progression visuelle."
        ]
    },
    {
        version: 'v3.5.1',
        date: '6 novembre 2025',
        changes: [
            "### Améliorations du Planning Employé",
            "✨ **Détails du chantier accessibles** : Dans \"Mon Planning\", cliquer sur une tâche ouvre désormais une fenêtre de détails (similaire à celle de la page \"Chantiers\") affichant l'adresse, les codes d'accès et les infos supplémentaires.",
            "✨ **Format des heures amélioré** : L'affichage des heures planifiées (total de la semaine et par tâche) est maintenant au format \"HHh MMm\" (ex: `26h 48m`) au lieu du format décimal (ex: `26.8h`) pour une meilleure lisibilité."
        ]
    },
    {
        version: 'v3.5.0',
        date: '4 novembre 2025',
        changes: [
            "### Améliorations du Planning",
            "✨ **Total d'heures planifiées (Employé)** : Le planning utilisateur affiche désormais un \"Total semaine prevues\" en haut de la page. Ce total additionne les durées de toutes les tâches assignées à l'utilisateur pour la semaine.",
            "✨ **Durée des tâches (Admin)** : Lors de la création ou modification d'une tâche dans le planning, un nouveau champ \"Durée (h)\" permet de définir le temps alloué pour cette intervention. C'est ce champ qui est utilisé pour le calcul du total semaine de l'employé.",
            "✨ **Calcul des heures par personne (Employé)** : Sur une tâche du planning, le budget \"Heures prévues\" (défini dans Admin Chantiers) est maintenant automatiquement divisé par le nombre de personnes assignées à la tâche, affichant un budget \"par personne\"."
        ]
    },
    {
    version: 'v3.4.9',
    date: '3 novembre 2025',
    changes: [
        "### Gestion des Congés & Planning",
        "✨ **Lien direct entre Congés et Planning** : L'approbation d'une demande de congé (depuis 'Mes Congés' ou 'Admin Congés') crée désormais **automatiquement** un bloc \"Congé (Raison)\" dans le planning de l'administrateur pour les jours concernés. Le refus ou l'annulation d'un congé le retire automatiquement du planning.",
        "🐛 **Correction du décalage horaire des congés** : Un bug critique qui pouvait afficher une demande de congé un jour avant la date demandée (ex: 10 nov. au lieu du 11 nov.) a été corrigé. Les dates de congé sont désormais toujours affichées et enregistrées correctement.",
        "✨ **Priorisation des demandes (Admin)** : Dans la page 'Admin Congés', les demandes 'En attente' s'affichent désormais en premier dans la liste pour une action plus rapide, tout en gardant un tri par date de début."
    ]
},
    {
    version: 'v3.4.8',
    date: '29 octobre 2025',
    changes: [
        "### Améliorations Générales",
        "✨ **Navigation simplifiée** : Cliquer sur le logo \"Pointeuse Lpf\" en haut à gauche vous ramène désormais toujours à votre planning (Vue Employé). Si vous étiez en \"Vue Admin\", l'interface bascule automatiquement.",
        "🐛 **Correction des noms de collègues** : Un bug qui affichait `[object Object]` ou `undefined` au lieu des noms de vos collègues dans la fenêtre \"Démarrer un pointage\" a été corrigé.",
        "### Pour l'Administrateur",
        "✨ **Stats Globales Navigables** : Sur le Tableau de Bord, les cartes principales \"Heures (Semaine)\" et \"Heures (Mois)\" ont maintenant des flèches pour voir les totaux des périodes précédentes.",
        "✨ **Gestion des Congés (Admin)** : Les administrateurs peuvent désormais voir, accepter ou refuser les demandes de congé en attente directement depuis la page \"Mes Congés\" (la même que les utilisateurs).",
        "✨ **Recherche complète en Suivi des Heures** : La page \"Suivi des Heures\" (Facturation) affiche et permet désormais de rechercher **tous** les chantiers, y compris ceux n'ayant aucune heure enregistrée ce mois-ci (annule la restriction de la v3.4.7)."
    ]
},
    {
    version: 'v3.4.7',
    date: '15 octobre 2025',
    changes: [
        "### Pour l'Administrateur",
        "✨ **Vue épurée du Suivi des Heures** : La page de suivi n'affiche désormais par défaut que les chantiers sur lesquels des heures ont été prestées durant le mois en cours, offrant une vue plus pertinente de l'activité récente."
    ]
},
    {
    version: 'v3.4.6',
    date: '7 octobre 2025',
    changes: [
        "### Améliorations Générales",
        "✨ **Ajout manuel facilité** : Dans l'historique, les jours de la semaine s'affichent maintenant en permanence, même sans pointage existant, ce qui permet d'ajouter facilement une nouvelle entrée pour un jour oublié.",
        "### Pour l'Administrateur",
        "🐛 **Correction d'affichage** : La page 'Détails pour le chantier' s'adapte désormais correctement à tous les thèmes de l'application (y compris les thèmes sombres)."
    ]
},
    {
    version: 'v3.4.5',
    date: '3 octobre 2025',
    changes: [
        "### Pour l'Administrateur",
        "🐛 **Correction de la Duplication de Pointage** : La duplication d'un pointage pour un collègue (bouton `📋`) crée maintenant une copie 100% indépendante. La suppression de cette copie n'affecte plus le pointage original de l'employé qui l'a partagé."
    ]
},
    {
        version: 'v3.4.4',
        date: '2 octobre 2025',
        changes: [
            "### Pour l'Administrateur",
            "✨ **Réattribution des Pointages** : Dans l'historique d'un employé, un nouveau bouton `🔄` permet aux administrateurs de réattribuer un pointage à un autre utilisateur. Une fenêtre de sélection et une confirmation sécurisent l'opération."
        ]
    },
    {
        version: 'v3.4.3',
        date: '1 octobre 2025',
        changes: [
            "✨ Interface des filtres épurée : Dans l'historique, les options de recherche sont maintenant regroupées sous un unique bouton 'Affiner la recherche' pour une présentation plus claire.",
        ]
    },
    {
        version: 'v3.4.2',
        date: '1 octobre 2025',
        changes: [
            "### Améliorations Générales",
            "✨ **Vue Calendrier dans l'Historique** : Un nouveau bouton permet de basculer entre la liste et une vue calendrier mensuel. Les journées sont colorées en fonction des heures prestées pour une vision globale et rapide de l'activité.",
            "🔍 **Filtres Avancés dans l'Historique** : Filtrez les pointages par plage de dates personnalisée et/ou par chantier. Il est désormais possible de rechercher toutes les prestations d'un chantier spécifique sur l'ensemble de l'historique, sans limite de date."
        ]
    },
    {
        version: 'v3.4.1',
        date: '29 septembre 2025',
        changes: [
            "### Améliorations Générales",
            "✨ **Historique des Mises à Jour :** Un nouveau bouton dans la page **Paramètres** vous permet désormais de consulter l'historique complet de toutes les notes de version de l'application.",
            "### Pour l'Administrateur",
            "✨ **PDF de Planning en Grille** : La génération de PDF pour la planification a été entièrement revue. Elle produit maintenant une grille claire avec les employés en lignes et les jours en colonnes, optimisée pour tenir sur une seule page.",
            "🐛 **Correction des thèmes :** L'affichage des détails d'un chantier (depuis le tableau de bord) est maintenant compatible avec tous les thèmes. Les textes ne deviendront plus invisibles sur les thèmes sombres.",
            "🐛 **Modale d'historique corrigée sur mobile :** La fenêtre de modification des pointages dans l'historique est maintenant entièrement visible et défilable sur les écrans de téléphone, rendant les boutons de validation à nouveau accessibles.",
        ]
    },
    {
        version: 'v3.4.0',
        date: '28 septembre 2025',
        changes: [
            "### Pour l'Administrateur",
            "✨ **Sélection d'équipe persistante** : Dans la planification, vous pouvez maintenant sélectionner une équipe et l'assigner à plusieurs chantiers sans devoir la resélectionner à chaque fois.",
            "🔔 **Notifications d'annulation** : La suppression d'un chantier planifié envoie désormais une notification personnelle à tous les employés qui y étaient assignés.",
            "### Améliorations Générales",
            "🎨 **Thèmes plus vifs** : L'application inclut de toutes nouvelles palettes de couleurs plus vives et prononcées.",
            "🚀 **Démarrage plus fluide** : Le temps de chargement a été optimisé pour une expérience plus rapide.",
            "📱 **Stabilité des modales** : La structure des fenêtres (modales) a été revue pour un positionnement parfait sur mobile."
        ]
    },
    {
        version: 'v3.3.0',
        date: '28 septembre 2025',
        changes: [
            "### Pour les Employés",
            "✨ **Notifications de planning détaillées** : Recevez un résumé précis des changements (ajouts, retraits, annulations) pour chaque jour concerné.",
            "### Pour l'Administrateur",
            "👤 **L'admin sur le terrain** : L'administrateur peut maintenant s'assigner lui-même aux chantiers.",
            "🚀 **Planification plus fluide** : L'ajout ou la modification d'un chantier met à jour la grille instantanément, sans recharger toute la page.",
            "📱 **Interface 100% responsive** : La page de planification a été entièrement revue pour être parfaitement utilisable sur mobile."
        ]
    },
     {
        version: 'v3.2.0',
        date: '28 septembre 2025',
        changes: [
            "### Améliorations Générales",
            "✨ **Fenêtre de Nouveautés** : Une fenêtre (celle-ci !) s'affiche après une mise à jour pour informer des changements. La confirmation est maintenant liée à votre compte.",
            "🛠️ **Service Worker Corrigé** : Le système de mise à jour de l'application est maintenant beaucoup plus fiable.",
            "🐞 **Stabilité Accrue** : Résolution de nombreuses erreurs internes et bugs d'affichage."
        ]
    },
    {
        version: 'v3.1.0',
        date: '27 septembre 2025',
        changes: [
            "### Pour l'Administrateur",
            "📇 **Page 'Équipe' (Anciennement 'Contrats')** : Une interface moderne par 'cartes d'identité' pour gérer les informations des employés (GSM, adresse, N° national).",
            "📱 **Interactions GSM & GPS** : Cliquez sur un numéro pour appeler/envoyer un SMS, ou sur une adresse pour choisir entre Google Maps et Waze."
        ]
    }
];