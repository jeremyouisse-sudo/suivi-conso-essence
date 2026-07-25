# Carnet de pleins

Application web installable sur l'écran d'accueil. Tout reste sur le téléphone.

## Les fichiers

Les dix fichiers vont ensemble, à la racine, sans sous-dossier.

| Fichier | Rôle |
|---|---|
| `index.html` | structure et styles |
| `tdb.js` | les dix tableaux de bord |
| `donnees.js` | stockage IndexedDB et calculs |
| `lecture.js` | photos, appels au modèle, import |
| `app.js` | interface |
| `manifest.json`, `sw.js` | installation et fonctionnement hors ligne |
| `icon-192.png`, `icon-512.png`, `icon-180.png` | l'icône |

## Mettre en ligne

Il faut du HTTPS, sinon Android refuse l'installation.

1. Sur GitHub, créez un dépôt **public** (les pages GitHub gratuites ne marchent pas sur un dépôt privé). Aucune donnée personnelle ne s'y trouve : ni clé API, ni pleins, ni photos.
2. **Add file → Upload files**, déposez les dix fichiers, **Commit changes**.
3. **Settings → Pages**, source `Deploy from a branch`, branche `main`, dossier `/ (root)`, **Save**.
4. L'adresse apparaît après une minute : `https://votrecompte.github.io/nom-du-depot/`.

Ouvrez-la dans Chrome sur le téléphone, menu à trois points, **Ajouter à l'écran d'accueil**.

## La clé API

Dans **Réglages**, collez une clé créée sur `console.anthropic.com`. Elle reste dans ce navigateur et n'est envoyée qu'à Anthropic.

Deux modèles selon la tâche. Les pleins courants passent par Haiku 4.5 : environ **0,3 centime par plein**, soit moins de 4 centimes par an pour une voiture de collection. Les pages de carnet manuscrit passent par Sonnet, plus solide sur l'écriture à la main : environ **1 centime par page**, une seule fois.

Sans clé, l'application marche entièrement. Vous tapez les valeurs à la main.

## Comment ça marche

**Les photos.** Prenez-les avec l'appareil photo du téléphone, puis chargez-les depuis la galerie : elles restent dans vos photos, sauvegardées par Google Photos, et l'application n'en garde aucune copie. Les boutons avec l'appareil photo lancent la caméra directement, plus rapide à la pompe, mais la conservation de la photo dépend alors du téléphone.

Les photos chargées sont conservées dans la fiche jusqu'à ce que vous confirmiez les valeurs, puis supprimées.

**La date** vient des métadonnées de la photo, c'est-à-dire l'heure exacte du déclenchement. Vous pouvez photographier à la station et enregistrer le soir.

**Le prix est facultatif.** Un plein sans prix compte pour la consommation, pas pour le budget. Les écrans le signalent au lieu d'afficher des chiffres faux.

**La consommation** se calcule d'un plein complet au suivant. Décochez *Plein complet* si vous n'avez pas rempli jusqu'au bord : les litres sont reportés sur le calcul suivant.

**Le passage à zéro** du compteur est détecté tout seul, à 100 000 ou 1 000 000 selon le nombre de chiffres réglé pour la voiture.

**Le garage.** Autant de voitures que vous voulez, chacune avec son tableau de bord, sa teinte, son carburant et son compteur. Bouton en haut à droite.

## Importer un ancien carnet

Trois sources. **Notes collées** : analysées sur le téléphone, sans coût, dans à peu près tous les formats de date. **Photos du carnet papier** : une par page, à plat, sans ombre. **Fichier CSV** : exporté d'Excel ou Google Sheets, lu sur le téléphone.

Une question vous est posée une fois : vos kilométrages sont-ils le relevé au compteur, ou la distance depuis le plein précédent ? Les deux se ressemblent et donnent des résultats absurdes si on se trompe.

Rien n'est enregistré avant votre validation. Chaque ligne est contrôlée : compteur en recul, doublon de date, volume dépassant le réservoir, consommation invraisemblable, calcul qui ne tombe pas juste. Tant qu'une ligne est bloquante, l'import refuse de partir.

## Vos données

Le carnet vit dans IndexedDB, dans ce navigateur. L'application demande au téléphone de ne pas l'effacer automatiquement quand la mémoire manque.

**Mais si vous videz les données de navigation de Chrome, le carnet part avec.** C'est vrai de toute application web, sans exception. La sauvegarde télécharge un fichier `.json` que vous rangez ailleurs : c'est la seule protection qui tienne. L'application vous le rappelle tous les dix pleins et au bout de trois mois.

**Exporter en CSV** donne un tableau ouvrable dans un tableur, point-virgule en séparateur, virgule décimale.
