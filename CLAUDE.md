# Consignes du projet (vidéos débiles monétisables)

- **⚠️ DÉCISION ACTUELLE (demande de l'utilisateur, 2026-12-19, après la vidéo 58)** : les vidéos **engins ne marchent pas → ARRÊTÉES**
  (et l'alternance engins / « Fais le test » aussi). On **revient aux vidéos débiles du début** (pigeon, escargot, caca…) :
  histoire **sans aucun sens**, racontée à « tu », objets/animaux qui parlent, **voix ElevenLabs** (`"engine": "elevenlabs"`, `"el_voice": "3Tp5mYhT9wrfnry9pzvV"`, demande de l'utilisateur, vidéo 59), **dessin animé 2D**
  (`lib/engine.js`), hook à l'écran, bruitages, like/abonne-toi en alternance. Pas de 3D, pas de photo réaliste, sauf demande.

- **Voix off : la voix 1 d'origine = `fr_FR-tom-medium` (Piper)**, défaut de `lib/tts.py` (length_scale 0.86, noise 0.667,
  noise_w 0.8, sans mastering). L'utilisateur est revenu à cette voix à partir de la vidéo 18 car les premières vidéos
  faisaient plus de vues. ElevenLabs (voix `3Tp5mYhT9wrfnry9pzvV`, `"engine": "elevenlabs"`) reste disponible mais
  uniquement si l'utilisateur le redemande. Si `voices/` est vide, télécharger la voix :
  `https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-fr_FR-tom-medium.tar.bz2`
- Format : vertical 1080x1920, **plus de 60 s** en général, MAIS **de temps en temps (≈ 1 vidéo sur 3-4) une vidéo courte de 20 à 30 s**
  (demande de l'utilisateur ; une seule idée débile, 3-5 scènes, ~60-80 mots avec la voix 1). Le dire quand c'est une courte.
  Reste du format : histoire VRAIMENT débile et absurde (nonsense, jeux de mots idiots, personnages objets/animaux qui parlent — comme le pigeon ou le caca ; éviter les histoires trop logiques) racontée à la 2e personne (« tu »),
  hook très fort dans la 1re phrase, sous-titres mot par mot (blanc + mots-clés jaunes), style dessin animé 2D.
- Pipeline : `videoXX/script.json` + `videoXX/scene.html` → `python3 ../lib/tts.py` → `node ../lib/render.js`.
- Demande de like : **pas dans toutes les vidéos** (environ une sur deux, en variant). Quand il y en a une, c'est le
  **personnage principal** qui regarde la caméra et réclame le like à sa façon (« lâche un like », « oublie pas le like »,
  « mets-moi un like »… avec une menace ou une blague débile), à un **moment différent à chaque fois** (début, milieu,
  juste avant la chute…), pas toujours vers 10 s. Exemple : vidéo 10 (la saucisse).
- **Pas de musique de fond** (défaut de `lib/tts.py`, demandé par l'utilisateur). À la place, des **bruitages qui collent
  à l'action** (bibliothèque `lib/sfx.py`) : alarme en fond quand une alarme sonne, bruit de chute quand quelqu'un retombe,
  plouf, sirène, pas, porte, applaudissements, trombone de l'échec… Les déclarer dans `script.json` → `sfx`
  (par mot : `{"word": "...", "type": "land"}`, ou par scène : `{"scene": "...", "at": 0.5, "type": "alarm", "dur": 3}`).
  Mettre des bruitages à chaque action visible.
- **Demande d'abonnement en cours de vidéo** : de temps en temps (pas à chaque vidéo, et pas toujours avec la demande de like),
  glisser un « abonne-toi » au milieu de l'histoire, dit par un personnage à sa façon (« abonne-toi ou je… », « t'es pas encore
  abonné ? »…), avec un petit visuel (bouton S'ABONNER qui apparaît). Varier le moment, comme pour le like.
- **PHASE ACTUELLE = CROISSANCE (voir STRATEGIE.md)** : vidéos courtes 15-30 s par défaut (`length_scale` 0.8, `tail` 0.15),
  titre d'accroche à l'écran dès l'image 0 (`window.HOOK_TITLE`, « POV : … » / « Quand … »), situation vécue par tout le monde
  + escalade absurde, **fin qui boucle** sur la 1re phrase (pas d'outro « abonne-toi »). Les longues (> 60 s) reviendront en phase 2.
- **Série interactive « Zombies »** (vidéo 38 = épisode 1) : chaque épisode finit sur un CHOIX (🏠 maison / 🏢 immeuble…) et
  « ton commentaire décide de la suite ». L'épisode suivant reprend le choix le plus liké en commentaire (l'utilisateur me le dit).
  Voix ElevenLabs pour cette série (demande de l'utilisateur), badge « ÉPISODE N », fin sur choix + compte à rebours (pas de boucle).
- **Série « engins » (abatteuse, porteur, pelle, bull, tracteur…)** : toujours citer une **vraie marque + modèle**
  (ex. « une abatteuse Ponsse Scorpion King », porteur Ponsse / John Deere, pelle Caterpillar, tracteur Fendt…), dans la voix
  et sur les fiches à l'écran, avec des caractéristiques **vérifiées** du modèle (WebSearch avant d'écrire le script).
  **Voix ElevenLabs pour cette série** (demande de l'utilisateur à partir de la vidéo 47).
- **Miniature à chaque vidéo** (demande de l'utilisateur) : `videoNN_<slug>_miniature.jpg` 1080x1920 faite avec `lib/thumbnail.js`
  (gros visage expressif, titre de 2-4 mots, tout dans la zone centrale 3:4), envoyée **avec** la vidéo dans le même envoi.
  Règles détaillées : skill `video-debile`, étape 3.
- **Alternance 1 sur 2 (demande de l'utilisateur, vidéo 55)** : une vidéo **engins**, puis une vidéo débile **« Fais le test »**, etc.
  « Fais le test » = TRÈS courte (12-18 s, **voix ElevenLabs** `3Tp5mYhT9wrfnry9pzvV`, demande de l'utilisateur) : le **narrateur blasé** (sweat violet, paupières mi-closes,
  `video55/scene.html`) affirme un faux fait « il est impossible de … » qui pousse le spectateur à faire un **geste physique un peu
  gênant** → « Tu viens d'essayer, hein. » → « Ouais. » → la vraie raison, honteuse (« je voulais juste que tu fasses un bisou à ton
  téléphone ») → une chute qui l'enfonce (« et ta mère t'a vu ») → « Bonne journée. » Phrases sèches, pas d'explication, pas
  d'escalade longue. Le but : qu'il rigole « ah le bâtard il m'a eu » et lâche un like de lui-même. (1er essai avec une patate et
  « ne pense pas à ta langue » = jugé nul par l'utilisateur : trop long, piège mental mou.)
  Une blague/un test différent à chaque fois, jamais copié d'un autre créateur. `HOOK_TITLE` « Fais le test … », miniature avec
  étiquette « FAIS LE TEST ».
- **Titre TikTok/Insta à chaque vidéo** (demande de l'utilisateur) : `videoNN/caption.txt` = **1 ou 2 lignes de titre courtes**
  (accroche qui donne envie de regarder/commenter, 1-2 emojis) + **exactement 5 hashtags** sur la ligne suivante.
  À mettre aussi dans le message qui accompagne la vidéo, prêt à copier.
- **Style visuel 3D (demande de l'utilisateur, vidéo 56)** : « plus fluide, plus pro, moins 2D ». Les vidéos se font maintenant en **3D**
  avec `lib/three3d.js` (Three.js r158 dans `lib/vendor/`, rendu WebGL recopié sur le canvas 2D : sous-titres, fiches, popText,
  like/abonne-toi restent en 2D par-dessus). Modèle : `video56/scene.html` (monde construit une fois, `world()` met à jour l'état,
  `G3.camMove()` pour des mouvements de caméra doux, `G3.draw()` puis overlays). Briques dispo : `person()` (visage avec
  `face({mouth, shock, kiss, lids, look})`, bras `armL/armR`), `loader()`, `xmasTree()`, `house()`, `snowman()`, `gnome()`,
  `pine()`, `snowfall()`, `ground()`, `rbox()` pour modéliser d'autres machines. Miniature 3D : `THUMB.bg` dessine le décor avec
  `G3.draw('noSky')`, `THUMB.fg` filme le héros avec **sa propre caméra** de face et `G3.draw([hero.g])`.
  Si `import piper` échoue dans un nouveau conteneur : `pip install piper-tts`.
- **Style PHOTORÉALISTE (essai vidéo 57, JUGÉ NUL par l'utilisateur → ne plus l'utiliser sauf demande ; style par défaut = 3D de la vidéo 56 en attendant son choix parmi `demo_style1-4.mp4`)** : la 3D en formes simples faisait « Minecraft / enfant ».
  Maintenant : plans **photoréalistes générés** avec `lib/gen_photo.py` (RealVisXL V4 Lightning, CPU, ~2 min/image ; installer
  `pip install torch torchvision diffusers transformers accelerate` si absent, 1er téléchargement avec `HF_HUB_DISABLE_XET=1`),
  clin d'œil / yeux fermés par inpainting `lib/inpaint_eye.py`, montage avec `lib/photo.js` (`PHOTO.shot()` zoom lent + caméra
  à l'épaule, `PHOTO.post()` étalonnage + grain, `PHOTO.flash()` pour les coupes) ; images embarquées dans `videoNN/photos.js`
  (data URL). Modèle : `video57/scene.html`. Humour d'adulte (boulot, réunions, situations gênantes). Pas d'animation du visage
  par IA (bloquée) : on raconte par des coupes entre images (ouvert → clin d'œil, neutre → sourire).
