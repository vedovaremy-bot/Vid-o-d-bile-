---
name: video-debile
description: Crée la vidéo du jour de la chaîne « histoires débiles » (script, voix, bruitages, rendu 1080x1920), avec légende prête à publier, puis l'enregistre et la pousse. À utiliser quand l'utilisateur dit « fait moi une vidéo », « vidéo du jour », ou quand la tâche planifiée quotidienne se déclenche.
---

# Vidéo du jour

Suis **toutes** les règles de `CLAUDE.md` et `STRATEGIE.md` (voix, bruitages, like/abonne-toi en alternance, hook, boucle,
séries). Ce skill ne les remplace pas : il dit seulement dans quel ordre travailler.

## 1. Choisir le sujet
0. Lis `IDEES.md` (idées classées par le skill `analyse-tendances`) et `ANALYSE.md` s'il existe : prends la première
   idée non cochée qui respecte l'alternance ci-dessous, et coche-la une fois la vidéo faite. Applique les « décisions »
   d'`ANALYSE.md`, elles passent avant les habitudes.
1. Lis `ETAT.md` : numéro de la dernière vidéo, dernier appel (like / abonne-toi), machine annoncée, compteur engins.
2. **ACTUELLEMENT (voir la décision en tête de `CLAUDE.md`) : uniquement des vidéos débiles nonsense comme au début (2D, voix ElevenLabs). Engins et « Fais le test » en pause.**
   Ancien choix (en pause) : **alternance 1 sur 2** (voir `ETAT.md`, qui dit laquelle vient ensuite) :
   - **vidéo engins** avec la machine annoncée à la fin de la précédente engins (vraie marque + modèle, caractéristiques
     vérifiées par WebSearch, voix ElevenLabs, fiches à l'écran, dinosaure/tonton, fin « DEMAIN … EN <machine suivante> ») ;
   - **« Fais le test »** (règles strictes dans `CLAUDE.md`) : 12-18 s, **voix ElevenLabs** (`"engine": "elevenlabs"`), le narrateur blasé de `video55/scene.html`
     (copie `NAR`, `TOI`, `room()`, `closeBg()`, `speaking()`/`mouth()`), un geste physique gênant jamais fait (liste dans
     `ETAT.md`), « Tu viens d'essayer, hein. » / « Ouais. » / la vraie raison honteuse montrée en image / la chute / « Bonne
     journée. » Pas de teaser de machine à la fin.
   - Zombies : **jamais** automatiquement (l'utilisateur donne le choix gagnant).
3. Appel à l'action : alterne (like → abonne-toi ou rien → like…), à un moment différent de la précédente.

## 2. Fabriquer
- **Style 2D dessin animé par défaut** (`lib/engine.js`, comme les vidéos du début : `video01`-`video03`, `video10`). Ancien style 3D (en pause) : (`lib/three3d.js`, voir `video56/scene.html` et `video58/scene.html`). La photo réaliste (57) a été jugée nulle : ne pas l'utiliser sauf demande. Si l'utilisateur choisit un style parmi `demo_style1-4.mp4`, suivre son choix.
- Nouveau dossier `videoNN` (NN = dernier + 1), `script.json` + `scene.html` en réutilisant les fonctions des vidéos
  précédentes de la même série (machines, `spec()`, `dino()`, `human()`…).
- `cd videoNN && python3 ../lib/tts.py` puis vérifie des images fixes (`node ../lib/render.js 1 5 10 …`) : textes qui
  débordent, personnages hors cadre, visages masqués. Corrige, puis `rm -f out/still_*` et
  `NODE_PATH=$(npm root -g) node ../lib/render.js`.
- Si `voices/` est vide, télécharge la voix Piper (lien dans `CLAUDE.md`).

## 3. Miniature (obligatoire, à chaque vidéo)
Couverture à mettre sur TikTok (« Modifier la couverture » → importer) et Instagram (« Modifier la couverture » → pellicule).
Règles tirées de ce qui marche (études vidIQ / guides TikTok et Insta 2026) :
- **Un visage net, grand et expressif** (choc, joie, colère) du personnage principal, au centre : c'est le facteur n°1.
- **Titre de 2 à 4 mots**, curiosité ou absurde, différent de la 1re phrase (ex. « DÉMÉNAGER EN GRUE »). Jamais plus de ~8 mots.
- Couleurs vives, fort contraste (fond sombre en haut, sujet clair), 2-3 éléments maximum : lisible en tout petit dans la grille.
- **Tout ce qui compte dans le rectangle central 3:4** (y 240 → 1680 sur 1920) : les grilles de profil TikTok et Insta coupent
  le haut et le bas. Rien d'important dans les 320 px du bas.
- **Même modèle à chaque fois** (titre Anton blanc/jaune contour noir, étiquette rouge) pour une grille de profil reconnaissable.
  Étiquette = marque + modèle (engins), « ÉPISODE N » (séries), ou rien.
Fabrication : dans `scene.html`, définis une miniature composée exprès (pas une image de la vidéo) :
```js
window.THUMB = {
  sky: g => { /* fond : ciel, sol (sous les rayons) */ },
  bg:  g => { /* machine, objets, personnage secondaire qui fait la blague (canapé, dino…) */ },
  fg:  g => { human(640, 2620, 1.6, 1, { expr: 'shock', armL: 2.7, armR: 2.7, ... }); },  // HÉROS en gros plan
  burst: { x: 640, y: 1330, c1: '#ffe66d', c2: '#ff9f1a' },  // rayons + halo derrière la tête du héros
};
```
`lib/thumbnail.js` dessine en 2x puis réduit (net), détoure le héros (contour blanc + ombre, effet autocollant), ajoute
rayons, halo, vignette, titre en relief 3D et étiquette. Commande : `node ../lib/thumbnail.js 0 "TITRE|LIGNE 2" "ÉTIQUETTE"`
→ `out/miniature.jpg` + `out/miniature_crop34.jpg` (aperçu de la grille). Regarde les DEUX : visage entier et pas caché,
blague secondaire visible (pas sous le titre), rien d'important coupé. Exemple complet : `video54/scene.html`.

## 4. Titre + hashtags (obligatoire, lu par le skill `publier-video`)
Écris `videoNN/caption.txt` :
- ligne 1 (et 2 au besoin) : **un titre court**, pas une description (ex. « Personne n'y arrive… et toi ? 😏😘 »),
  1-2 emojis, qui pousse à regarder jusqu'au bout ou à commenter ;
- dernière ligne : **exactement 5 hashtags** (thème + #humour #drole … ; marque pour les engins, #faisletest pour la série).
Recopie-le tel quel dans le message envoyé avec la vidéo, dans un bloc prêt à copier.

## 5. Livrer
1. Copie `out/video.mp4` vers `videoNN_<slug>.mp4` et `out/miniature.jpg` vers `videoNN_<slug>_miniature.jpg` à la racine, ajoute une ligne dans `README.md`.
2. Mets à jour `ETAT.md` (numéro, dernier appel, machine annoncée, compteur).
3. `git add -A videoNN videoNN_*.mp4 videoNN_*_miniature.jpg README.md ETAT.md IDEES.md` puis commit (« Vidéo NN : … ») et push sur
   `ccr-ab6f6d21-vgtdlf` (`git fetch origin ccr-ab6f6d21-vgtdlf && git merge --no-edit FETCH_HEAD` avant si besoin).
   Si cette branche est refusée, pousse sur la branche de la session et dis laquelle.
4. Envoie **la vidéo et la miniature ensemble** (un seul SendUserFile avec les 2 fichiers, pour qu'il les télécharge l'un après l'autre ; status `proactive` si personne n'a parlé) avec la légende, et un
   résumé de 3 lignes. N'ajoute pas l'entrée dans `publications.json` : c'est le travail de `publier-video`.
