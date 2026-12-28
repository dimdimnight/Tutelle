/* Mises à jour. Un fichier .majtutelle contient la nouvelle page, signée (Ed25519).
   Sans signature valable, rien n'est installé. Les données sont copiées avant chaque installation. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const PUB = crypto.createPublicKey({ key: Buffer.from(require('./cle-publique.json'), 'base64'), format: 'der', type: 'spki' });
const DONNEES = ['IndexedDB', 'Local Storage'], MAX = 30 * 1048576;
const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

function lire(buf) { // renvoie {version, date, notes, coque, html} ou lève une erreur lisible
  if (buf.length > MAX) throw Error('Ce fichier est trop gros pour une mise à jour.');
  let f, d; try { f = JSON.parse(buf.toString('utf8')); } catch { throw Error("Ce fichier n'est pas une mise à jour de Ma tutelle."); }
  if (f?.format !== 'ma-tutelle-maj' || typeof f.contenu !== 'string' || typeof f.signature !== 'string') throw Error("Ce fichier n'est pas une mise à jour de Ma tutelle.");
  const c = Buffer.from(f.contenu, 'base64');
  if (!crypto.verify(null, c, PUB, Buffer.from(f.signature, 'base64'))) throw Error("La signature de cette mise à jour n'est pas valable. Elle n'a pas été installée.");
  d = JSON.parse(c.toString('utf8'));
  if (!/^\d+\.\d+\.\d+$/.test(d.version) || !/^\d+\.\d+\.\d+$/.test(d.coque) || !Array.isArray(d.notes) || typeof d.html !== 'string') throw Error('Cette mise à jour est incomplète.');
  return d;
}

function creer(racine, coque) { // racine : dossier de données de l'appli ; coque : version de l'exe
  const dir = path.join(racine, 'maj'), P = n => path.join(dir, n), existe = n => fs.existsSync(P(n));
  fs.mkdirSync(dir, { recursive: true });
  let etat = { auto: true, essais: 0, refusees: [] };
  try { etat = { ...etat, ...JSON.parse(fs.readFileSync(P('etat.json'), 'utf8')) }; } catch {}
  const noter = v => { Object.assign(etat, v); fs.writeFileSync(P('etat.tmp'), JSON.stringify(etat)); fs.renameSync(P('etat.tmp'), P('etat.json')); };
  const charger = n => { try { return lire(fs.readFileSync(P(n))); } catch { return null; } };
  const oter = n => fs.rmSync(P(n), { recursive: true, force: true });
  let page = null, version = coque, info = null, message = '';

  function copier() {
    oter('copie.tmp'); fs.mkdirSync(P('copie.tmp'));
    for (const d of DONNEES) if (fs.existsSync(path.join(racine, d))) fs.cpSync(path.join(racine, d), path.join(P('copie.tmp'), d), { recursive: true, filter: s => path.basename(s) !== 'LOCK' });
    oter('copie'); fs.renameSync(P('copie.tmp'), P('copie'));
  }
  function remettreDonnees() {
    if (!existe('copie')) return;
    oter('ecartees'); fs.mkdirSync(P('ecartees'));
    for (const d of DONNEES) { const v = path.join(racine, d); if (fs.existsSync(v)) fs.renameSync(v, path.join(P('ecartees'), d)); const c = path.join(P('copie'), d); if (fs.existsSync(c)) fs.cpSync(c, v, { recursive: true }); }
  }
  function reculer(avecDonnees) {
    const c = charger('courante.majtutelle');
    if (avecDonnees) remettreDonnees();
    oter('courante.majtutelle'); if (existe('precedente.majtutelle')) fs.renameSync(P('precedente.majtutelle'), P('courante.majtutelle'));
    noter({ essais: 0, retour: null, installee: null, recul: false, refusees: c ? [...new Set([...etat.refusees, c.version])] : etat.refusees });
    return c;
  }
  // À appeler au lancement, avant toute fenêtre : les fichiers de données ne sont pas encore ouverts
  function preparer() {
    try {
      if (etat.retour) { reculer(etat.retour === 'donnees'); message = 'La version précédente est de nouveau en place.'; }
      else if (etat.essais >= 2) { const c = reculer(true); message = `La version ${c?.version || ''} ne démarrait pas correctement. L'ancienne version et vos données ont été remises en place.`; }
      const a = existe('attente.majtutelle') && charger('attente.majtutelle'), c = charger('courante.majtutelle'), act = c && cmp(c.version, coque) > 0 ? c.version : coque;
      if (a && cmp(a.version, act) > 0 && cmp(a.coque, coque) <= 0) {
        copier();
        if (c) fs.copyFileSync(P('courante.majtutelle'), P('precedente.majtutelle')); else oter('precedente.majtutelle');
        fs.renameSync(P('attente.majtutelle'), P('courante.majtutelle'));
        noter({ essais: 0, installee: a.version, recul: true });
      } else if (a !== false) oter('attente.majtutelle');
    } catch (e) { message = "La mise à jour n'a pas pu être installée, elle sera réessayée au prochain lancement. " + e.message; }
    const c = charger('courante.majtutelle');
    if (c && cmp(c.version, coque) > 0) { page = P('page.html'); fs.writeFileSync(page, c.html); version = c.version; info = { version: c.version, notes: c.notes, date: c.date }; if (etat.installee) noter({ essais: etat.essais + 1 }); }
    return page;
  }
  return {
    preparer, cmp, message: () => { const m = message; message = ''; return m; },
    enEssai: () => !!etat.installee,
    pret() { if (etat.installee) { noter({ installee: null, essais: 0 }); return info; } return null; },
    echec() { noter({ essais: 2 }); },
    // Met une mise à jour en attente. Renvoie {maj} ou {raison}
    deposer(buf, manuel) {
      const d = lire(buf);
      if (cmp(d.version, version) <= 0) return { raison: 'ajour', maj: d };
      if (cmp(d.coque, coque) > 0) return { raison: 'coque', maj: d };
      if (!manuel && etat.refusees.includes(d.version)) return { raison: 'refusee', maj: d };
      const a = charger('attente.majtutelle'); if (a && cmp(a.version, d.version) > 0) return { maj: a };
      fs.writeFileSync(P('attente.tmp'), buf); fs.renameSync(P('attente.tmp'), P('attente.majtutelle'));
      return { maj: d };
    },
    retour(avecDonnees) { oter('attente.majtutelle'); noter({ retour: avecDonnees ? 'donnees' : 'code' }); },
    auto(v) { noter({ auto: !!v }); },
    etat() { const a = existe('attente.majtutelle') && charger('attente.majtutelle'); return { version, coque, auto: etat.auto, info, recul: !!etat.recul && !!info, vue: etat.vue, attente: a && cmp(a.version, version) > 0 ? { version: a.version, notes: a.notes } : null }; },
    vue(d) { noter({ vue: d }); }
  };
}
module.exports = { creer, lire, cmp, MAX };
