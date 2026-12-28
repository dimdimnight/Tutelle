# Ma tutelle

Logiciel de gestion d'une tutelle. Les dossiers restent sur l'ordinateur : ce dépôt ne contient que le programme.

**Installer** : prendre `Ma-tutelle-installation.exe` dans la [dernière version](../../releases/latest).

## Envoyer une mise à jour

1. Modifier les fichiers de `src/`.
2. Écrire les nouveautés dans `NOUVEAUTES.txt`, une par ligne.
3. Augmenter le numéro dans `VERSION` et pousser sur `main`.

GitHub signe alors la mise à jour (`publication/maj.majtutelle`). Le logiciel la trouve à son prochain lancement et l'installe au suivant. Sans Internet, envoyer ce même fichier par mail ou clé USB : il s'ouvre d'un double-clic.

Si `main.js`, `preload.js` ou `maj.js` changent, il faut un nouvel installateur : augmenter aussi la version dans `bureau/package.json`, et mettre la même dans `COQUE`. GitHub le construit alors sur Windows.

## Clé de signature

Le secret `CLE_MAJ` (Settings, Secrets and variables, Actions) contient la clé privée. Elle ne doit jamais entrer dans le dépôt. Si elle est perdue, il faut refaire et réinstaller l'exe avec une nouvelle clé.

## Lecture des papiers

`src/lire.js` lit un PDF ou une photo et prépare le bon formulaire. Tout se passe sur l'ordinateur, avec PDF.js et Tesseract, rangés dans `bureau/ia/` (licence Apache 2.0). Rien n'est enregistré sans validation. Ces fichiers sont dans l'installateur, pas dans les mises à jour.

`src/tuto.js` contient les démos guidées (textes, éléments montrés, gestes). Leur voix est enregistrée dans `src/voix/` par `voix.py`, à relancer quand un texte change. Voix de synthèse « siwis » de Piper, entraînée sur le corpus SIWIS French Speech Synthesis Database (université d'Édimbourg, https://datashare.is.ed.ac.uk/handle/10283/2353), licence CC-BY 4.0.

## Licence

Copyright (C) 2026 dimdimnight. Ma tutelle est un logiciel libre sous [licence AGPL v3](LICENSE) : toute version modifiée, distribuée ou proposée en ligne, doit rester sous cette licence, avec son code source. Les éléments tiers gardent leur propre licence.
