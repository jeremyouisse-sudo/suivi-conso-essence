# Mettre le carnet en ligne

Comptez vingt minutes la première fois. Aucune ligne de commande, tout se fait dans un navigateur.

---

## Avant de commencer

Il vous faut trois choses :

- Un ordinateur, plus confortable que le téléphone pour cette étape
- Un compte GitHub, gratuit, à créer sur `github.com` si vous n'en avez pas
- Les onze fichiers de l'application, téléchargés dans un dossier de votre ordinateur

**Téléchargez d'abord les onze fichiers** depuis la conversation, et rangez-les tous ensemble dans un dossier. Vérifiez que vous les avez bien tous :

```
index.html        tdb.js          donnees.js      lecture.js
app.js            manifest.json   sw.js           LISEZ-MOI.md
icon-192.png      icon-512.png    icon-180.png
```

S'il en manque un, l'application ne démarrera pas.

---

## Étape 1 — Créer le dépôt

Sur `github.com`, connecté à votre compte :

1. En haut à droite, le bouton **+**, puis **New repository**
2. **Repository name** : `carnet-pleins` (ou ce que vous voulez, sans espaces ni accents)
3. Laissez la case **Public** cochée
4. Ne cochez rien d'autre. Pas de README, pas de .gitignore, pas de licence
5. **Create repository**

### Pourquoi public

Les pages GitHub gratuites ne fonctionnent pas sur un dépôt privé. Public veut dire que le **code** est visible, pas vos données. Il n'y a dans ces fichiers ni clé API, ni relevé, ni photo : tout ça vit sur votre téléphone et n'y montera jamais.

---

## Étape 2 — Envoyer les fichiers

Vous arrivez sur une page qui dit que le dépôt est vide.

1. Cliquez sur le lien **uploading an existing file** dans le texte de la page. S'il n'y est pas : **Add file → Upload files**
2. Ouvrez votre dossier, sélectionnez les **onze fichiers d'un coup** et glissez-les dans la zone
3. Attendez que les onze apparaissent dans la liste
4. Descendez en bas, bouton vert **Commit changes**

### Le piège à éviter

Glissez les **fichiers**, jamais le dossier qui les contient. Si vous voyez apparaître un nom de dossier dans la liste des fichiers du dépôt, c'est raté : l'adresse ne pointera pas au bon endroit. Vous devez voir les onze fichiers directement, les uns sous les autres.

---

## Étape 3 — Allumer la publication

1. Onglet **Settings**, en haut du dépôt
2. Dans la colonne de gauche, **Pages**
3. Sous *Source*, choisissez **Deploy from a branch**
4. Sous *Branch*, choisissez **main**, et à côté le dossier **/ (root)**
5. **Save**

Rien ne se passe tout de suite. Rafraîchissez la page au bout d'une minute ou deux : un bandeau apparaît en haut avec votre adresse, du genre

```
https://votrecompte.github.io/carnet-pleins/
```

**Notez cette adresse.** C'est celle de votre application, définitivement.

Si au bout de cinq minutes vous avez une page d'erreur 404, patientez encore : la première publication traîne parfois jusqu'à dix minutes.

---

## Étape 4 — Vérifier sur l'ordinateur

Ouvrez l'adresse dans Chrome, sur l'ordinateur. Vous devez voir l'écran de bienvenue avec l'aperçu du tableau de bord.

Ne créez pas encore de voiture, on va le faire sur le téléphone. C'est juste un contrôle.

**Si la page est blanche**, c'est presque toujours un fichier manquant ou rangé dans un sous-dossier. Retournez à l'onglet **Code** du dépôt et comptez : onze fichiers, à plat.

---

## Étape 5 — Installer sur le téléphone

Sur le Samsung, dans **Chrome** :

1. Tapez l'adresse, ou envoyez-la vous-même par message et cliquez dessus
2. Menu à trois points en haut à droite
3. **Ajouter à l'écran d'accueil**, ou **Installer l'application** selon la version
4. Confirmez

L'icône apparaît sur l'écran d'accueil. Ouvrez-la : l'application s'ouvre en plein écran, sans barre de navigateur, comme une vraie application. Elle fonctionne ensuite sans réseau, sauf pour la lecture des photos.

**Si l'option d'installation n'apparaît pas**, c'est que la page n'a pas fini de se charger ou que vous n'êtes pas en `https`. Rechargez, vérifiez que l'adresse commence bien par `https://`.

---

## Étape 6 — Créer la voiture

Dans l'application, à la première ouverture :

1. Le nom que vous lui donnez, pas la marque : « La coccinelle »
2. Le carburant, la contenance du réservoir
3. **Le nombre de chiffres au compteur**, à regarder sur le tableau de bord. Une Coccinelle de 66 en a cinq
4. Le style de tableau de bord et sa teinte
5. **Entrer au garage**

Vous pouvez tout modifier plus tard en ajoutant une autre voiture.

---

## Étape 7 — La clé API, si vous voulez la lecture des photos

Cette étape est facultative. Sans clé, l'application marche entièrement, vous tapez les quatre valeurs à la main.

**Faites cette étape depuis le téléphone, pas depuis l'ordinateur.** Une clé fait plus de cent caractères avec des majuscules, des tirets et des underscores : la recopier à la main est perdu d'avance, et une seule erreur donne « clé refusée » sans dire où.

1. Dans Chrome **sur le Samsung**, allez sur `console.anthropic.com` et créez un compte
2. Ajoutez du crédit. Cinq dollars durent des années à ce rythme
3. Cherchez la section des clés API, créez une clé, nommez-la « carnet »
4. **Servez-vous du bouton de copie affiché à côté de la clé.** Elle ne s'affiche qu'une fois
5. Dans l'application, onglet **Réglages**, bouton **Coller**
6. **Enregistrer la clé**, puis **Tester la clé**

Le test fait un aller-retour minuscule et vous dit tout de suite si ça marche, plutôt que de le découvrir devant une pompe. Le bouton en forme d'œil affiche la clé si vous voulez la relire.

### Si vous avez déjà créé la clé sur l'ordinateur

Elle n'est plus affichable, une clé ne se montre qu'une fois. Supprimez-la et refaites-en une depuis le téléphone, ça ne coûte rien.

Sinon, envoyez-la-vous dans une note Google Keep ou par mail à vous-même, puis récupérez-la sur le téléphone par appui long, copier, coller. Réservez cette méthode à une clé personnelle avec peu de crédit dessus, puisqu'elle transite par un service.

La clé reste dans le navigateur de votre téléphone. Elle n'est envoyée qu'à Anthropic, au moment de lire une photo.

---

## Étape 8 — Le premier vrai plein

À la station, prenez deux photos avec votre appareil photo normal : le compteur, puis l'afficheur de la pompe.

Ensuite, dans l'application : les deux boutons **Compteur** et **Pompe** ouvrent votre galerie. Choisissez les photos. Appuyez sur **Lire les photos**, contrôlez les quatre valeurs, corrigez si besoin, enregistrez.

Dans le carnet, la fiche porte une étiquette orange tant que vous n'avez pas confirmé. Ouvrez-la, regardez les photos à côté des chiffres, et appuyez sur **Valeurs justes** pour libérer la place.

### Le petit test que je vous dois

Prenez une photo avec le bouton **📷 Compteur** de l'application, puis ouvrez votre application Galerie. Si la photo y est, votre téléphone garde une copie et les deux façons de faire se valent. Si elle n'y est pas, passez toujours par la galerie quand vous tenez à l'archive.

---

## Modifier l'application plus tard

Pour remplacer un fichier : allez sur le fichier dans l'onglet **Code**, bouton **Add file → Upload files**, déposez la nouvelle version du même nom, **Commit changes**. Elle écrase l'ancienne.

**Et surtout, faites ceci à chaque modification.** Ouvrez `sw.js`, trouvez la première ligne qui ressemble à :

```js
const CACHE = "carnet-pleins-v2";
```

Changez le numéro : `v3`, puis `v4`, et ainsi de suite.

Sans ça, les téléphones qui ont déjà l'application continueront à afficher l'ancienne version pendant des jours. C'est le piège classique, et il donne l'impression que la mise à jour n'a pas marché alors qu'elle est bien en ligne.

---

## Si quelque chose ne va pas

**Page blanche.** Un fichier manque, ou ils sont dans un sous-dossier. Comptez-les dans l'onglet Code.

**404 sur l'adresse.** La publication n'est pas finie, ou vous avez oublié de choisir la branche `main`. Repassez par Settings → Pages.

**« Ce navigateur ne permet pas d'enregistrer le carnet ».** Vous êtes en navigation privée. Ouvrez l'adresse dans un onglet normal.

**« Clé API refusée ».** La clé est mal collée, ou le compte n'a pas de crédit. Recopiez-la sans espace avant ni après.

**« Pas de réseau, ou la clé n'autorise pas l'appel ».** Vérifiez le réseau. Si le réseau est bon, la clé est probablement d'un type qui n'autorise pas l'usage depuis un navigateur : recréez-en une simple.

**La lecture se trompe de chiffre.** Reprenez la photo plus près, bien en face, sans reflet sur le plexi. Sur un compteur à tambours, un chiffre à moitié tourné est ambigu même pour un humain : dans ce cas corrigez à la main, c'est plus rapide que de recommencer.

**Une mise à jour n'apparaît pas.** Vous avez oublié de changer le numéro dans `sw.js`. Changez-le, renvoyez le fichier, et sur le téléphone fermez complètement l'application avant de la rouvrir.

---

## Et ensuite

Quand l'application tournera depuis quelques semaines et que vous voudrez la donner ou la vendre, la même adresse peut être emballée en application Android et déposée sur le Play Store et le Galaxy Store, sans rien réécrire. Mais ne faites pas ça maintenant : servez-vous-en d'abord, les vrais défauts ne se voient qu'à l'usage.
