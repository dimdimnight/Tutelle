# Ma tutelle

A free, offline Windows app that helps families in France run a legal guardianship (*tutelle*). The app is in French. [Version française plus bas](#en-français).

![Home screen with an invented case](docs/home.jpg)

When a French court appoints a relative as guardian of a vulnerable adult, that person has to file inventories, hand in yearly accounts and ask the judge before many decisions. Ma tutelle does the bookkeeping and the paperwork with them.

- **Reads the papers.** A court ruling, bank statement or invoice, as a PDF or a photo, pre-fills the right form. Nothing is saved until the user has checked it.
- **Tracks legal deadlines**, calculated from the date of the ruling.
- **Answers "can I do this?"** Alone, with the judge's permission, or forbidden, with the article of law.
- **Writes the documents.** Yearly accounts, inventory, budget and letters, as Word files to review and sign.
- **Teaches as it goes**, with 11 narrated demos on an invented case.

| Can I do this? | Documents |
|---|---|
| ![](docs/judge.jpg) | ![](docs/documents.jpg) |

**Privacy.** Case files stay on the computer. Text recognition runs locally and the app page has no network access. The only connection is the check for updates, which are signed.

**Not legal advice.** The rules shown are reference points in French law. The court ruling and the judge's orders always come first.

**Install:** get `Ma-tutelle-installation.exe` from the [latest release](../../releases/latest). The installer is not signed yet, so Windows SmartScreen shows a warning. It is built by GitHub from this source and scanned with Microsoft Defender before each release, and its SHA-256 is in the release notes. **Uninstall** from Windows Settings, Apps. Case files are kept.

**License:** [AGPL-3.0](LICENSE). Bundled third-party parts keep their own licenses: PDF.js and Tesseract (Apache 2.0, see `bureau/ia/LICENCES.txt`), the Atkinson Hyperlegible Next font, and the demo voice (credited at the end of this page).

Built with Claude. Bug reports and corrections to the legal rules are welcome in [Issues](../../issues).

## En français

Logiciel de gestion d'une tutelle. Les dossiers restent sur l'ordinateur : ce dépôt ne contient que le programme.

**Installer** : prendre `Ma-tutelle-installation.exe` dans la [dernière version](../../releases/latest). **Désinstaller** : Paramètres de Windows, Applications. Les dossiers sont gardés.

### Windows ou l'antivirus affiche un avertissement

L'installateur n'est pas encore signé par un certificat reconnu. Windows affiche donc « Windows a protégé votre ordinateur » : c'est un éditeur qu'il ne connaît pas, pas un virus trouvé. GitHub construit l'installateur à partir du code de ce dépôt, et la publication s'arrête si Microsoft Defender signale quelque chose.

Avant de passer outre, vérifiez que le fichier vient bien d'ici. Dans PowerShell, `Get-FileHash .\Ma-tutelle-installation.exe` doit donner l'empreinte SHA-256 écrite dans les notes de la version. Si elle est différente, n'ouvrez pas le fichier.

Si votre antivirus nomme une menace précise, ne le désactivez pas : ouvrez une [Issue](../../issues) avec le nom de l'antivirus et de la menace.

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
