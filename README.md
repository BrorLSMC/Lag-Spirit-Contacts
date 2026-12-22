# Lag Spirit MC — GitHub Pages

Ce dossier contient le site, ses logos et ses données séparées. Aucun abonnement, base de données ou clé d'accès n'est nécessaire. Les modifications sont publiées via le dépôt GitHub.

Version 1.11.0

## Publier depuis un téléphone (première fois)

1. Décompresser le ZIP avec l'application Fichiers du téléphone.
2. Dans le navigateur, se connecter à GitHub avec le compte BrorLSMC (dépôt `Lag-Spirit-Contacts`).
3. Ouvrir `https://github.com/BrorLSMC/Lag-Spirit-Contacts/upload/main`.
   Toucher « choose your files », sélectionner **tous les fichiers** du dossier `lag-spirit` (pas le dossier `assets`), puis « Commit changes ».
4. Ouvrir `https://github.com/BrorLSMC/Lag-Spirit-Contacts/upload/main/assets`.
   Envoyer **toutes les images** du dossier `assets`, puis « Commit changes ».
5. Ouvrir `https://github.com/BrorLSMC/Lag-Spirit-Contacts/settings/pages`.
   Source : « Deploy from a branch ». Branche : `main`, dossier : `/ (root)`, puis « Save ».
6. Attendre quelques minutes, puis ouvrir `https://brorlsmc.github.io/Lag-Spirit-Contacts/`.

Si une page GitHub s'affiche mal, activer « Version pour ordinateur » dans le menu du navigateur.

**Si un dépôt existe déjà**, ne pas remplacer son `index.html` sans vérifier à quoi il sert. Si des puces NFC sont déjà programmées, garder exactement la même adresse de site. Les chemins sont relatifs : le site fonctionne à la racine d'un dépôt comme dans un sous-dossier.

## Modifier ou ajouter un chapitre

1. Ouvrir `https://brorlsmc.github.io/Lag-Spirit-Contacts/gestion.html` et la recharger pour partir de la dernière version.
2. Choisir un chapitre, ou « Ajouter un chapitre ». Remplir, puis « Appliquer la fiche ».
3. « Télécharger chapitres.json ». **À ce stade, le site n'est pas encore modifié.**
4. « Envoyer chapitres.json sur GitHub », choisir le fichier, puis « Commit changes ».
5. Attendre 3 à 5 minutes et recharger le site. La fiche, la carte, la liste et la vignette de partage sont à jour.

Si le téléphone a nommé le fichier `chapitres (1).json`, il peut être envoyé tel quel : GitHub le range à la place de `chapitres.json`.

**Annuler une erreur :** sur GitHub, ouvrir `chapitres.json`, puis « History », ouvrir la version précédente, copier son contenu et le remettre avec le crayon.

Le formulaire est public, mais il n'a aucun accès au compte GitHub : seules les personnes autorisées sur le dépôt peuvent publier. Ne jamais y saisir de mot de passe, de clé ou de donnée privée. Si plusieurs personnes modifient les données, se coordonner : envoyer un ancien fichier écrase les changements récents.

Il est aussi possible de modifier `chapitres.json` directement sur GitHub (crayon). Respecter les guillemets et les virgules : un fichier mal formé empêche tout le site de s'afficher.

## Champs du fichier

| Champ | Utilisation |
| --- | --- |
| `demonstration` | `true` : les liens ouvrent une présentation ; `false` : les liens fonctionnent réellement. |
| `chapitreParDefaut` | N'est plus utilisé : l'adresse seule ouvre la carte. Conservé pour les navigateurs qui ont encore l'ancienne version en mémoire. |
| `club` | Nom du club dans la configuration. |
| `logoFrance` | Logo de repli, par exemple `assets/logo-france.png`. |
| `chapitres` | Liste des chapitres. L'ordre est celui de la liste à l'écran. |
| `id` | Identifiant permanent, minuscules sans accent ni espace, par exemple `ljonskar`. Ne jamais modifier après diffusion des liens NFC. |
| `nom`, `region` | Nom affiché et territoire. |
| `logo` | Chemin relatif de l'image ou URL HTTPS. Vide : logo France. |
| `latitude`, `longitude` | Point indicatif sur la carte de France métropolitaine. Utiliser le centre d'une ville ou d'une région, sans adresse de local. Nombres avec un point décimal. |
| `accent` | Couleur au format `#d5b87d`. |
| `ville` | Facultatif. Ville et département, par exemple `Beauvais (60)`. Affichée sous le nom du chapitre, dans l'aperçu de la carte et sur la vignette ; trouvée par la recherche. Vide : la région est affichée. |
| `slogan`, `description` | Textes de la fiche. |
| `liens` | Site, boutique, réseaux, Linktree, e-mail et téléphone (facultatif). Chaîne vide `""` : bouton masqué. |

## Ajouter un chapitre directement dans le JSON

Copier un objet existant dans la liste `chapitres`, séparer les objets par une virgule, puis remplacer ses valeurs. Exemple d'objet (à insérer dans la liste, pas à la place du fichier entier) :

```json
{
  "id": "nouveau-chapitre",
  "nom": "Nouveau chapitre",
  "region": "Territoire",
  "logo": "",
  "longitude": 6.86,
  "latitude": 47.64,
  "liens": {
    "site": "",
    "boutique": "",
    "facebook": "",
    "instagram": "",
    "tiktok": "",
    "youtube": "",
    "linktree": "",
    "email": "",
    "telephone": ""
  },
  "accent": "#d5b87d",
  "slogan": "Fort ensemble",
  "description": "Présentation du chapitre."
}
```

La nouvelle fiche, son point et son entrée dans la liste apparaissent automatiquement. Si des noms sont proches sur la carte, contrôler leur lisibilité. La projection de cette carte couvre la France métropolitaine, Corse comprise.

## Logos

Envoyer le logo dans `assets/` via GitHub. Préférer un nom simple sans accent ni espace, par exemple `logo-nouveau-chapitre.png`. Renseigner exactement `assets/logo-nouveau-chapitre.png`. Respecter majuscules et minuscules. Un PNG transparent convient. Les emblèmes `embleme-….png` viennent des pages officielles des chapitres (Facebook, et TikTok pour Hø-Nørr).

## Quitter le mode démonstration

1. Dans `gestion.html`, saisir les vrais liens de chaque chapitre.
2. Toucher « Préparer la version réelle » : les liens fictifs restants sont vidés (boutons masqués), les emblèmes marqués « DÉMONSTRATION » sont remplacés par le logo du club et le mode démonstration est désactivé.
3. Télécharger puis envoyer `chapitres.json` sur GitHub.

## Vignettes de partage

Le bouton « Partager la fiche » envoie l'adresse `partage/identifiant/`. WhatsApp et Facebook y lisent la vignette du chapitre (emblème, nom, ville, slogan), puis la personne arrive sur la fiche. L'adresse seule du site affiche la vignette du club, `assets/partage.jpg`.

Ces pages se refont toutes seules : après chaque envoi de `chapitres.json` ou d'un logo, GitHub lance `.github/workflows/vignettes.yml`, qui recrée les vignettes changées et republie le site. En cas d'échec, GitHub envoie un e-mail ; le détail est dans l'onglet « Actions ». Le bouton Partager envoie l'adresse directe de la fiche tant que la vignette n'existe pas. Les adresses des puces NFC ne changent pas. Si le site change d'adresse, corriger les lignes `og:` de `index.html`, puis relancer « Vignettes de partage » dans « Actions ».

## Lettres du club

Les noms des chapitres et les titres sont des dessins (`titres.js`), faits avec la police des patchs. Le fichier de la police, protégé, n'est volontairement pas dans ce dépôt public. Un nouveau chapitre, ou un nom modifié, s'affiche dans la police habituelle du site tant que son dessin n'a pas été ajouté.

## QR code

Sur chaque fiche, le petit bouton en haut à droite de l'emblème affiche le QR code en grand. « Enregistrer » télécharge une image à imprimer ou à envoyer. Il ouvre la même adresse que la puce NFC : tant que l'identifiant ne change pas, un QR code imprimé reste valable.

## NFC et liens directs

Lien d'une fiche : `https://brorlsmc.github.io/Lag-Spirit-Contacts/#ljonskar`.
Carte : `https://brorlsmc.github.io/Lag-Spirit-Contacts/#carte`.

Utiliser l'adresse réelle du site déjà diffusée. Les puces restent valables si l'adresse du site, le chemin du fichier et l'identifiant restent les mêmes. Changer seulement le nom affiché, les liens ou le logo ne change pas l'adresse de la fiche. L'adresse sans rien à la fin, ou avec un identifiant supprimé ou inconnu, ouvre la carte.

## Vérification locale facultative

L'ouverture de index.html par double-clic ne charge pas le JSON dans les navigateurs habituels. Depuis le dossier, lancer `python3 -m http.server 8158` puis ouvrir `http://localhost:8158/`. Sinon tester directement sur GitHub Pages.

Si Node.js est installé, `node verifier.cjs` contrôle le fichier et les chemins des logos locaux. Après toute modification, vérifier aussi la fiche, la carte et les liens sur téléphone.

## Fichiers

- `index.html` : présentation du site.
- `chapitres.json` : données à modifier.
- `assets/` : images.
- `gestion.html`, `gestion.js` : formulaire facultatif de préparation des données.
- `validation.js` : contrôles partagés.
- `verifier.cjs` : vérification locale facultative.
- `LICENCE-CARTE.txt` : attribution de la carte, à conserver.
