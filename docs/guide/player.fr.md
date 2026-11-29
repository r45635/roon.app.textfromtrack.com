# Le lecteur — les paroles synchronisées de tout ce que joue Roon

*English: [player.md](player.md) · Votre bibliothèque (fichiers, paroles IA) : [library.fr.md](library.fr.md) · Installation : [démarrage rapide](../quickstart.fr.md)*

TextFromTrack Roon Companion suit ce que joue une zone Roon et affiche ses paroles, ligne par ligne,
au rythme de la musique. Il fonctionne avec **tout ce que joue Roon** — Qobuz, TIDAL, radio, vos
propres fichiers — et n'a **besoin d'aucun accès à votre dossier musical**.

![Le lecteur avec les paroles synchronisées](../media/fr/player-hero-light.png)

## Le lecteur

La carte du haut reflète la zone suivie : pochette, titre, artiste, album, progression, volume et
boutons de lecture (aléatoire, précédent, lecture/pause, suivant, répétition). Tout se passe dans Roon.

| Commande | Effet |
|---|---|
| Barre de progression | Cliquez pour sauter ; au clavier, ← / → avancent de 5 s. |
| Volume | Glissez (souris ou doigt) ou utilisez − / + ; ← / → au clavier. Un volume en dB affiche « dB » ; un volume +/- seulement (télécommande IR) n'a que les deux boutons. |
| Icône haut-parleur | Coupe le son de la zone dans Roon. |
| Répétition | Désactivée → tout → un titre (l'icône porte un 1). |
| Artiste / album | Cliquez pour les chercher dans Roon. |

**Zones.** La barre au-dessus du lecteur indique la zone suivie. Ouvrez-la pour voir toutes les zones
avec la pochette de ce qu'elles jouent, leur état (lecture, pause, veille), les enceintes groupées
et le volume — et pour changer de zone, transférer la file ou grouper des sorties. Cliquez ailleurs
(ou Échap) pour la fermer.

![Menu des zones](../media/fr/player-zones.png)

## Les paroles

![Les paroles, ligne par ligne](../media/clips/fr/karaoke.gif)

Sous le lecteur, les paroles du titre en cours. La ligne en surbrillance suit la musique.

| Action | Comment |
|---|---|
| **Aller à une ligne** | Cliquez dessus — Roon s'y place. |
| **Corriger le décalage** | **Décalage − / +** déplace de 0,5 s (− = plus tôt, + = plus tard). Mémorisé pour ce titre ; cliquez sur la valeur pour revenir à zéro. |
| **La suite** | **À suivre** liste les morceaux suivants de la file Roon de la zone, chacun avec ce qu'on sait de ses paroles (synchronisées, texte seul, aucune). Cliquez sur l'un pour lire à partir de lui. |
| **Paroles fausses** | LRCLIB est écrit par ses utilisateurs et contient parfois les paroles d'une autre chanson. **Paroles fausses** n'en affiche plus aucune pour ce morceau ; le panneau propose alors **Coller les paroles**, **Versions**, ou **Afficher quand même** (annuler). |
| **Coller les paroles** | Quand un morceau n'a pas de paroles, ou que vous les avez marquées fausses : collez le texte (brut, ou LRC avec repères). Il est gardé pour ce morceau, et **Synchroniser** ajoute le minutage. |
| **Une autre version** | **Versions** cherche dans la base de paroles par titre et artiste (modifiables) et vous laisse choisir. Chaque version affiche sa durée, la plus proche en premier ; une durée grisée n'est pas celle du morceau joué — un autre enregistrement (un live, un montage), dont le minutage décalerait. |
| **Plein écran** | **Plein écran** ou la touche **F** ; **Échap** pour sortir. De grandes lignes sur la pochette floutée, avec les commandes. |
| **Copier / Télécharger** | Copier le texte, ou télécharger un fichier `.lrc` avec votre décalage appliqué. |

Le badge à côté de *Paroles* indique leur origine : **LRCLIB** (récupérées à l'instant), **Copie
enregistrée** (gardée sur votre ordinateur depuis une lecture précédente), **Fichier .lrc** ou
**Dans les tags** (depuis vos fichiers, voir [votre bibliothèque](library.fr.md)). *Non synchronisées*
signifie sans horodatage : elles s'affichent en texte simple.

**D'où viennent les paroles ?** De [LRCLIB](https://lrclib.net), une base gratuite construite par
la communauté. Le compagnon les cherche au début du titre — et pour les trois suivants de la file pendant que
le titre en cours joue — et en garde une copie : la fois suivante,
c'est instantané. Quand LRCLIB est surchargée, la page l'indique et réessaie seule — ou cliquez sur
**Réessayer**.

![Paroles en plein écran](../media/fr/player-fullscreen.png)

## Sur un téléphone, une tablette ou une TV

L'**icône téléphone** en haut ouvre une page avec deux QR codes :

1. **L'app** — toute l'interface sur votre téléphone (elle s'adapte à l'écran).
2. **L'affichage des paroles** — des paroles plein écran pour une tablette posée sur une étagère ou
   le navigateur d'une TV. Chaque écran peut suivre sa propre zone (bouton **Zone**) et reste allumé.

![Paroles sur une tablette](../media/fr/player-tablet.png)

## La bibliothèque Roon

La carte **Bibliothèque Roon** a deux onglets :

- **Rechercher** — votre bibliothèque Roon et vos services de streaming : pistes, albums,
  artistes. Cliquer sur l'artiste ou l'album dans le lecteur remplit la recherche pour vous.
- **Parcourir** — les menus de Roon lui-même : Library, Playlists, My Live Radio, Internet Radio,
  Genres… Les longues listes se complètent avec **Afficher plus** ; le chemin en haut permet de
  revenir en arrière.

Choisissez une zone dans *Lecture sur* et appuyez sur **▶** sur un élément pour choisir Play Now,
Add Next, Queue ou Start Radio ; **›** ouvre un album, un artiste ou une playlist.

## Les réglages dans Roon

Dans Roon → **Settings → Extensions**, le compagnon a sa propre page **Settings** : l'adresse de
l'interface web et de l'écran paroles (pratique pour un téléphone ou une TV), une **zone par
défaut** que le compagnon suit au démarrage, et l'enregistrement automatique des paroles LRCLIB
dans vos fichiers. Une zone choisie dans l'interface web reste prioritaire jusqu'au prochain
redémarrage du compagnon. La page se termine par la version du compagnon et son adresse GitHub.

## Quand rien ne s'affiche

| Message | Signification |
|---|---|
| *Activez l'extension dans Roon* | Roon → Paramètres → Extensions → activez *TextFromTrack Roon Companion*. |
| *Recherche de votre Roon Core…* | Le Core n'est pas joignable : même réseau ? Dans Docker, renseignez `ROON_CORE_HOST`. |
| *macOS bloque la connexion* | Réglages Système → Confidentialité et sécurité → Réseau local → autorisez l'app. |
| *Serveur injoignable* | Le compagnon lui-même ne tourne pas (app quittée, conteneur arrêté). |
| *Aucune parole trouvée* | LRCLIB n'a rien pour ce titre — essayez **Versions** avec un titre simplifié. |
| *Non synchronisées* | LRCLIB n'a des paroles synchronisées que pour un autre enregistrement (un live, une autre durée), ou seulement des copies dont les lettres accentuées ont été perdues (« j'? prouve »). Le texte propre du bon enregistrement est affiché plutôt que des paroles qui décalent ou se lisent mal ; **Versions** permet toujours de choisir une version synchronisée (les copies abîmées y sont marquées *Texte abîmé*). |
| *Instrumental* | LRCLIB indique un titre instrumental. |
| *LRCLIB est injoignable / surchargée* | Aucun serveur LRCLIB n'a répondu ; l'app réessaie chaque minute. Un miroir aide — voir *Sources de paroles* ci-dessous. |

## Préférences

Réglages (roue dentée) → **Préférences de l'application** :

- **Thème** — comme le système, clair ou sombre.
- **Mode capture d'écran** — remplace à l'écran votre Core, vos zones, enceintes, compte et dossiers
  par des noms neutres, pour partager des captures sans risque.
- **Pas de volume** et **intervalle de rafraîchissement** du lecteur.

Réglages → **Sources de paroles** : les serveurs LRCLIB d'où viennent les paroles, par ordre de
préférence — lrclib.net par défaut. Ajoutez un miroir (une copie de la base de LRCLIB sur un serveur
que vous gérez, par ex. `http://192.168.1.20:3300`), déplacez-le avec ↑ ↓ et vérifiez-le avec
**Tester**. Quand un serveur est en panne, surchargé ou n'a pas la chanson, le suivant est
interrogé. Chaque serveur interrogé reçoit le titre, l'artiste, l'album et la durée du morceau.
Avec un jeton TextFromTrack, TFT-LYRICS-API est affiché à part : il est interrogé après vos serveurs,
avant lrclib.net. Monter un miroir, et où le compagnon garde les paroles trouvées : [les paroles à la
maison](../lyrics-database.fr.md).

Réglages → **À propos**, tout en bas : la version et le build dont elle est issue (un commit, avec
sa date), la disponibilité d'une version plus récente, et des liens vers le code source sur GitHub,
les notes de cette version, ce guide et la page pour signaler un problème. Indiquez la version et le
build quand vous en signalez un.

Une pastille en haut de l'écran annonce les nouvelles versions (`UPDATE_CHECK=false` désactive la
vérification). L'app de bureau peut aussi vous prévenir à la fin d'un lot ou d'une transcription IA (bientôt)
(barre des menus → *Notifications*).

---

*Les captures montrent des chansons de Josh Woodward — « The Nest », « My Favorite Regret »,
« Wake Up » — sous licence CC BY 4.0. Téléchargement gratuit : https://www.joshwoodward.com/.
Sans lien avec Roon Labs.*
