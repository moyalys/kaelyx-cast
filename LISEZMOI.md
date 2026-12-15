# KAELYX CAST STUDIO

Outil de production pour les casts de Kaelyx E-Sport : régie, POV, scènes, bandeaux, scoreboard, alertes, overlays OBS.

## Installer
Télécharge **KAELYX-CAST-STUDIO-Setup.exe** dans la page *Releases* du dépôt et double-clique dessus.

**Mises à jour :** à chaque lancement, une petite fenêtre « Recherche de mises à jour… » s'affiche. Si une nouvelle version existe, elle est téléchargée, installée, et l'application se relance seule. Sans internet, elle s'ouvre normalement. Pendant l'utilisation, elle vérifie toutes les 30 min et propose d'installer (jamais de redémarrage forcé en plein cast). Les réglages ne changent pas.

## Overlays OBS
Les overlays sont servis sur `http://localhost:3100` (le port 3000 reste au Streampack Kaelyx). Liste complète dans l'onglet *Liens OBS*.

## Publier une mise à jour (mainteneur)
Prérequis une seule fois : [Node.js](https://nodejs.org) et [Git](https://git-scm.com/download/win) installés, connecté à GitHub.

1. **Première fois** : double-clic sur `PREMIERE-PUBLICATION.bat`. Il envoie le code sur GitHub et publie la version 1.0.0.
2. **Ensuite, à chaque modification** : double-clic sur `PUBLIER-MISE-A-JOUR.bat`. Il passe à la version suivante (1.0.1, 1.0.2…), te demande une phrase de notes de version, puis envoie tout sur GitHub.
3. GitHub Actions construit l'installateur et le publie dans *Releases* (environ 5 min). Les casters reçoivent la mise à jour tout seuls.

Tester sans publier : `LANCER.bat`.
