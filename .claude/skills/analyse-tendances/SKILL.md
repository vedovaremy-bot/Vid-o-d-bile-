---
name: analyse-tendances
description: Analyse les stats des vidéos publiées (TikTok Studio, Instagram) et les tendances du moment, en tire ce qui marche et ce qui ne marche pas, puis met à jour la stratégie et la liste d'idées (IDEES.md) que le skill video-debile utilise pour les prochaines vidéos. À utiliser quand l'utilisateur dit « analyse mes stats », « qu'est-ce qui marche », « c'est quoi la tendance », « comment percer », ou quand la tâche planifiée hebdomadaire se déclenche.
---

# Analyse des stats + tendances → prochaines vidéos

But : **percer** (vues, % de visionnage, abonnés). On ne copie aucune vidéo ni aucun personnage d'un autre créateur :
on reprend des **formats**, des **sujets** et des **moments**, jamais du contenu.

## 1. Récupérer les stats (sur l'ordinateur de l'utilisateur)
Même accès que `publier-video` : `list_computer_folders` / `request_computer_folder`, puis le skill navigateur disponible
(`anthropic-skills:chrome-browser`, sinon `built-in-browser`, sinon `computer-use`). **Lecture seule** : ne clique sur rien
qui modifie le compte.
- **TikTok Studio** `https://www.tiktok.com/tiktokstudio/content` puis la page « Analytique » de chaque vidéo des
  30 derniers jours : vues, durée moyenne de visionnage, **% regardé en entier**, likes, commentaires, partages,
  enregistrements, nouveaux abonnés, sources de trafic (Pour toi / profil / recherche).
- **Instagram** (profil → reel → « Voir les statistiques ») : vues, durée de visionnage, likes, partages, enregistrements.
- Vue d'ensemble du compte : abonnés gagnés sur 7 et 28 jours, heures où l'audience est active.
- Fais le lien vidéo ↔ dossier `videoNN` avec `publications.json` (sinon le titre ou la légende).
Si l'ordinateur n'est pas disponible : fais quand même la partie 2 et dis que les stats manquent. **N'invente aucun chiffre.**

Enregistre les chiffres bruts dans `stats/AAAA-MM-JJ.json` (une entrée par vidéo et par plateforme) pour pouvoir suivre
l'évolution d'une semaine à l'autre.

## 2. Tendances du moment (WebSearch, plusieurs recherches en parallèle)
- Sons, formats et hashtags qui montent sur TikTok et Reels **en France** cette semaine (TikTok Creative Center,
  articles « tendances TikTok » de la semaine).
- Le calendrier des 2 prochaines semaines : fêtes, vacances scolaires, événements sportifs, météo (canicule, neige),
  rentrée, soldes, sorties qui font parler… → sujets relatables à préparer **avant** le jour J.
- Les formats humour qui marchent en ce moment (POV, « quand… », « personne : / moi : », séries à épisodes, choix en
  commentaire…).
Cite les sources (lien) de chaque tendance retenue.

## 3. Analyser
Compare les vidéos entre elles et répond, chiffres à l'appui :
- Qu'est-ce qui distingue le **top 3** du **bas 3** ? (sujet, série engins vs courtes relatables vs Zombies, durée,
  voix Piper vs ElevenLabs, accroche, présence d'un like / abonne-toi, heure de publication)
- Où les gens décrochent (durée moyenne vs durée totale) → l'accroche ou la longueur est-elle en cause ?
- Quelles vidéos amènent des **abonnés** (pas seulement des vues) ?
- Quels commentaires reviennent (demandes de suite, de machines, de personnages) ?
Avec moins de 5 vidéos ou peu de vues, dis que les conclusions sont fragiles.

## 4. Écrire le résultat
1. `ANALYSE.md` (on remplace l'ancienne, en gardant en bas un historique d'1 ligne par semaine) : chiffres clés,
   ce qui marche, ce qui ne marche pas, tendances retenues avec leurs sources, et **3 décisions** pour la semaine.
2. `IDEES.md` : la liste **classée** des 7 à 10 prochaines vidéos. Une ligne par idée :
   `- [ ] (date conseillée) Format – « HOOK_TITLE » – idée en une phrase – pourquoi (stat ou tendance)`.
   Garde les idées pas encore faites de la semaine d'avant si elles restent bonnes ; supprime celles qui sont dépassées.
3. Si une décision change les règles (ex. « les engins font 3× plus de vues → 5 engins pour 1 courte », « publier à
   12h30 »), mets à jour `ETAT.md` et, si c'est durable, `STRATEGIE.md`. Ne change pas `CLAUDE.md` (règles de l'utilisateur)
   sans son accord : propose-le-lui.
4. Si l'heure de publication doit changer, **propose-le** à l'utilisateur au lieu de modifier la tâche planifiée.
5. Commit (« Analyse du AAAA-MM-JJ ») et push sur `ccr-ab6f6d21-vgtdlf`.
6. Résumé pour l'utilisateur : 5 lignes max (meilleure vidéo, pire vidéo, la raison, les 3 décisions, les 3 prochaines idées).
