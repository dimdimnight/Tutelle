/* Prépare une mise à jour signée.
   node publier.js 1.2.0 /chemin/cle-privee.pem "Première nouveauté" "Deuxième nouveauté"
   Le fichier COQUE donne la version minimale de l'exe installé : à augmenter seulement si main.js, preload.js ou maj.js ont changé. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const { lire, cmp } = require('./bureau/maj');
const [version, cle, ...notes] = process.argv.slice(2), coque = fs.readFileSync(path.join(__dirname, 'COQUE'), 'utf8').trim();
if (!/^\d+\.\d+\.\d+$/.test(version || '') || !cle || !notes.length) { console.error('Usage : node publier.js 1.2.0 cle-privee.pem "Nouveauté" ...'); process.exit(1); }
const d = path.join(__dirname, 'publication'), sortie = path.join(d, 'maj.majtutelle');
if (fs.existsSync(sortie) && cmp(version, lire(fs.readFileSync(sortie)).version) <= 0) { console.error('Cette version doit être plus grande que la dernière publiée.'); process.exit(1); }
fs.writeFileSync(path.join(__dirname, 'VERSION'), version + '\n');
execFileSync('python3', [path.join(__dirname, 'construire.py')]);
const contenu = Buffer.from(JSON.stringify({ version, coque, date: new Date().toISOString().slice(0, 10), notes, html: fs.readFileSync(path.join(__dirname, 'ma-tutelle.html'), 'utf8') }));
const f = JSON.stringify({ format: 'ma-tutelle-maj', contenu: contenu.toString('base64'), signature: crypto.sign(null, contenu, crypto.createPrivateKey(fs.readFileSync(cle))).toString('base64') });
lire(Buffer.from(f)); // vérifie avec la clé publique de l'exe avant d'écrire
fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(sortie, f);
console.log(`Version ${version} signée : ${sortie} (${Math.round(f.length / 1024)} Ko)`);
