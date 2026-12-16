---
name: publier-video
description: Publie les vidéos pas encore publiées de la chaîne sur TikTok et Instagram (Reels) depuis l'ordinateur de l'utilisateur, avec son navigateur déjà connecté, puis note la publication dans publications.json. À utiliser quand l'utilisateur dit « publie la vidéo », « poste sur tiktok / insta », ou quand la tâche planifiée de publication se déclenche.
---

# Publier sur TikTok et Instagram

La publication passe par **l'ordinateur de l'utilisateur** : ses comptes TikTok et Instagram y sont déjà connectés dans
son navigateur. Aucune clé d'API, aucun mot de passe : ne demande jamais d'identifiants et n'en tape jamais.

## 1. Accéder à l'ordinateur
- Session cloud : `list_computer_folders` puis `request_computer_folder` sur le dossier de la chaîne (en général
  `videos-debiles`). Si l'ordinateur est hors ligne ou ne répond pas : arrête-toi et préviens l'utilisateur
  (« allume l'ordi et ouvre l'appli Claude »), ne publie rien d'autre.
- Session déjà sur l'ordinateur : rien à faire.
- **Ordinateur inutilisable depuis le cloud** (ex. PC Windows : `cannot_be_used`, raison `windows_off`) → **mode téléphone** :
  1. Trouve la vidéo à publier comme à l'étape 2, mais dans le dépôt du cloud.
  2. Envoie-la à l'utilisateur avec `SendUserFile` (status `proactive`, display `attach`), **avec sa miniature dans le même envoi**, avec en légende le texte de
     `caption.txt` prêt à copier, suivi de : « Enregistre la vidéo → TikTok + → coche Contenu IA → colle la légende.
     Pareil sur Insta (Reel). Réponds "publié" quand c'est fait. »
  3. Quand l'utilisateur répond « publié » (dans cette session ou plus tard), ajoute l'entrée dans `publications.json`
     (`"lien": "publié depuis le téléphone"`), puis commit et push. S'il ne répond pas, ne note rien : la vidéo sera
     proposée de nouveau le lendemain, en même temps que la nouvelle.

## 2. Récupérer les vidéos à publier
1. Dans ce dossier, sur l'ordinateur : s'il n'y a pas de dépôt git, `git clone` le dépôt `vedovaremy-bot/Vid-o-d-bile-` ;
   puis `git fetch origin ccr-ab6f6d21-vgtdlf && git checkout ccr-ab6f6d21-vgtdlf && git pull`.
2. Lis `publications.json`. Les vidéos à publier = les `videoNN_*.mp4` de la racine **numéro ≥ 54** (les plus anciennes ont
   déjà été postées à la main) qui ne sont pas dans `publiees` pour la plateforme visée. Par défaut : **la plus ancienne non
   publiée, une seule** (1 vidéo par jour). Si l'utilisateur demande « toutes », publie-les une par une.
3. Miniature : `videoNN_*_miniature.jpg` (à mettre en couverture sur les deux plateformes).
4. Légende : `videoNN/caption.txt` (sinon écris-en une courte à partir du titre dans `script.json`).
5. Chemin absolu du fichier sur l'ordinateur : nécessaire pour l'envoyer dans le navigateur.

## 3. Publier
Charge d'abord le skill du navigateur disponible (`anthropic-skills:chrome-browser` si Claude in Chrome est là, sinon
`anthropic-skills:built-in-browser`, sinon `anthropic-skills:computer-use`). La fenêtre de choix de fichier du système
se gère avec computer-use si le navigateur ne sait pas joindre un fichier.

**TikTok** — `https://www.tiktok.com/tiktokstudio/upload`
1. Importer le fichier `.mp4`.
2. Description = légende. Visibilité : **Tout le monde**. Commentaires autorisés.
3. Coche **« Contenu généré par IA »** (option « Plus d'options » / « AI-generated content ») : obligatoire.
4. Publier, attendre la confirmation, récupérer le lien de la vidéo si visible.

**Instagram** — `https://www.instagram.com/` → **Créer** → **Publication** (devient un Reel)
1. Importer le fichier, recadrage **Original (9:16)**, Suivant, Suivant.
2. Légende = légende. Dans « Paramètres avancés », active **l'étiquette IA** si elle est proposée.
3. Partager, attendre « Votre reel a été partagé ».

Règles :
- Ne publie **jamais deux fois** la même vidéo : en cas de doute (coupure, erreur), va voir le profil avant de réessayer.
- Captcha, vérification de connexion, compte déconnecté, avertissement de la plateforme : **arrête** et préviens
  l'utilisateur. Ne contourne rien.
- Ne modifie rien d'autre sur les comptes (profil, abonnements, messages, commentaires).

## 4. Noter et prévenir
1. Ajoute à `publications.json` → `publiees` :
   `{"video": "videoNN_xxx.mp4", "plateforme": "tiktok" | "instagram", "date": "AAAA-MM-JJ HH:MM", "lien": "..."}`.
2. Commit (« Publication vidéo NN ») et push sur `ccr-ab6f6d21-vgtdlf`.
3. Dis à l'utilisateur ce qui a été publié, où, avec les liens ; et ce qui a échoué, avec la raison.
