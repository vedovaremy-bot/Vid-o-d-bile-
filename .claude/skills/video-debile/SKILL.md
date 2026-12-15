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
2. Choix :
   - si le compteur « engins d'affilée » est < 3 → **vidéo engins** avec la machine annoncée à la fin de la précédente
     (vraie marque + modèle, caractéristiques vérifiées par WebSearch, voix ElevenLabs, fiches à l'écran, dinosaure/tonton,
     fin « DEMAIN … EN <machine suivante> ») ;
   - sinon → **courte relatable qui boucle** (15-30 s, voix Piper `length_scale` 0.8, `tail` 0.15, `HOOK_TITLE` « POV : … »),
     sujet jamais traité (vérifie `README.md`). Remets le compteur à 0. La série engins reprend ensuite avec la machine annoncée.
   - Zombies : **jamais** automatiquement (l'utilisateur donne le choix gagnant).
3. Appel à l'action : alterne (like → abonne-toi ou rien → like…), à un moment différent de la précédente.

## 2. Fabriquer
- Nouveau dossier `videoNN` (NN = dernier + 1), `script.json` + `scene.html` en réutilisant les fonctions des vidéos
  précédentes de la même série (machines, `spec()`, `dino()`, `human()`…).
- `cd videoNN && python3 ../lib/tts.py` puis vérifie des images fixes (`node ../lib/render.js 1 5 10 …`) : textes qui
  débordent, personnages hors cadre, visages masqués. Corrige, puis `rm -f out/still_*` et
  `NODE_PATH=$(npm root -g) node ../lib/render.js`.
- Si `voices/` est vide, télécharge la voix Piper (lien dans `CLAUDE.md`).

## 3. Légende (obligatoire, lue par le skill `publier-video`)
Écris `videoNN/caption.txt` : 1-2 phrases qui poussent au commentaire + 3-5 hashtags (#humour #drole #pov … + thème,
+ marque pour les engins). Pas plus de 2 000 caractères.

## 4. Livrer
1. Copie `out/video.mp4` vers `videoNN_<slug>.mp4` à la racine, ajoute une ligne dans `README.md`.
2. Mets à jour `ETAT.md` (numéro, dernier appel, machine annoncée, compteur).
3. `git add -A videoNN videoNN_*.mp4 README.md ETAT.md IDEES.md` puis commit (« Vidéo NN : … ») et push sur
   `ccr-ab6f6d21-vgtdlf` (`git fetch origin ccr-ab6f6d21-vgtdlf && git merge --no-edit FETCH_HEAD` avant si besoin).
   Si cette branche est refusée, pousse sur la branche de la session et dis laquelle.
4. Envoie la vidéo à l'utilisateur (SendUserFile, status `proactive` si personne n'a parlé) avec la légende, et un
   résumé de 3 lignes. N'ajoute pas l'entrée dans `publications.json` : c'est le travail de `publier-video`.
