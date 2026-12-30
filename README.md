# Compte de dépenses, version 2

- `index.html` : l'application, avec l'aide dans chaque section
- `procedure.html` et `procedure.pdf` : la procédure illustrée (`etape-*.png`)
- `reglages.js` : l'adresse qui reçoit les comptes de dépenses; change aussi celle de l'Excel
- `calcul.js` : listes, taux et formules
- `modele.json` : le formulaire vierge, sans la liste des administrateurs
- `jszip.min.js` : JSZip 3.10.1 (licence MIT ou GPLv3)

Mise en ligne : tous les fichiers à la racine d'un dépôt public, puis Settings, Pages, branche `main`, dossier `/ (root)`, Save.

Les données restent dans le navigateur de chaque personne. Ne déposez jamais ici un formulaire rempli, un reçu ou le fichier Excel original : il contient une liste cachée de noms et de codes postaux.

Pour changer un taux : `calcul.js`, les formules de `modele.json`, l'aide de `index.html` et la procédure.
