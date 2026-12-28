// Fenêtre de bureau autour de ma-tutelle.html. Les données des dossiers ne sortent jamais de l'ordinateur :
// la page n'a aucun accès au réseau, et la recherche de mise à jour ne fait que lire un fichier public.
const { app, BrowserWindow, Menu, dialog, ipcMain, shell, session } = require('electron');
const path = require('path'), fs = require('fs/promises');
const { creer, MAX } = require('./maj');
const DEPOT = 'dimdimnight/Tutelle';
const SOURCE = process.env.MA_TUTELLE_TEST_SOURCE && !app.isPackaged ? process.env.MA_TUTELLE_TEST_SOURCE : `https://raw.githubusercontent.com/${DEPOT}/main/publication/maj.majtutelle`;
const PAGE_EXE = `https://github.com/${DEPOT}/releases/latest`;
let fen, garde, M, page;

app.commandLine.appendSwitch('lang', 'fr'); // dates en jj/mm/aaaa et boutons en français
// Chromium demande un dictionnaire à Google à la création d'une session, même correcteur coupé : adresse bloquée
app.commandLine.appendSwitch('host-resolver-rules', 'MAP *.gvt1.com ~NOTFOUND');
const seule = app.requestSingleInstanceLock();
const fichierMaj = args => args.find(a => /\.majtutelle$/i.test(a));
if (!seule) app.quit();
else {
  M = creer(app.getPath('userData'), app.getVersion());
  page = M.preparer() || path.join(__dirname, 'ma-tutelle.html');
}
app.on('second-instance', (e, args, cwd) => { if (!fen) return; if (fen.isMinimized()) fen.restore(); fen.focus(); const f = fichierMaj(args); if (f) depuisFichier(path.resolve(cwd, f)); });

const deLaPage = e => fen && e.senderFrame === fen.webContents.mainFrame;
const dire = (message, detail, type = 'info') => dialog.showMessageBox(fen, { type, message, detail, buttons: ['OK'], title: 'Ma tutelle' });
const prevenir = () => fen?.webContents.send('maj', M.etat());
const relancer = () => { app.relaunch(); app.quit(); };
ipcMain.handle('enregistrer', async (e, nom, data) => {
  if (!deLaPage(e)) return false;
  const propre = path.basename(String(nom)).replace(/[<>:"/\\|?*\x00-\x1f]/g, '-');
  const r = await dialog.showSaveDialog(fen, { defaultPath: path.join(app.getPath('documents'), propre) });
  if (r.canceled) return false;
  await fs.writeFile(r.filePath, Buffer.from(data));
  return true;
});

// Fichiers du lecteur de documents, fournis avec le logiciel
const OUTILS = ['pdf.min.mjs', 'pdf.worker.min.mjs', 'tesseract.js', 'fra.traineddata.gz'];
ipcMain.handle('outil', (e, nom) => deLaPage(e) && OUTILS.includes(nom) ? fs.readFile(path.join(__dirname, 'ia', nom)) : null);

/* --- Mises à jour --- */
async function telecharger() {
  const s = session.fromPartition('mises-a-jour', { cache: false });
  s.setSpellCheckerEnabled(false); // sinon Chromium télécharge des dictionnaires
  const r = await s.fetch(SOURCE, { cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(30000) });
  if (r.status === 404) return null;
  if (!r.ok) throw Error('Le serveur répond ' + r.status + '.');
  const b = Buffer.from(await r.arrayBuffer());
  if (b.length > MAX) throw Error('Fichier trop gros.');
  return b;
}
async function chercher(manuel) {
  let b; try { b = await telecharger(); } catch (e) { if (manuel) dire('Impossible de vérifier les mises à jour.', 'Vérifiez la connexion à Internet puis réessayez.\n' + e.message, 'warning'); return; }
  M.vue(new Date().toISOString());
  if (!b) { if (manuel) dire("Aucune mise à jour n'est publiée pour le moment."); prevenir(); return; }
  try { await traiter(M.deposer(b, manuel), manuel); } catch (e) { if (manuel) dire('Mise à jour refusée.', e.message, 'error'); }
  prevenir();
}
async function depuisFichier(f) {
  try {
    if ((await fs.stat(f)).size > MAX) throw Error('Ce fichier est trop gros pour une mise à jour.');
    await traiter(M.deposer(await fs.readFile(f), true), true);
  } catch (e) { dire('Mise à jour refusée.', e.message, 'error'); }
  prevenir();
}
async function traiter({ raison, maj }, manuel) {
  if (raison === 'coque') {
    if (!manuel) return;
    const r = await dialog.showMessageBox(fen, { type: 'info', title: 'Ma tutelle', message: `La version ${maj.version} demande de réinstaller le logiciel.`, detail: 'Téléchargez le nouvel installateur et lancez-le : vos dossiers restent en place.', buttons: ['Ouvrir la page de téléchargement', 'Plus tard'], cancelId: 1 });
    if (r.response === 0) shell.openExternal(PAGE_EXE);
  } else if (raison) { if (manuel) dire(`Ma tutelle est à jour (version ${M.etat().version}).`); }
  else if (manuel) {
    const r = await dialog.showMessageBox(fen, { type: 'info', title: 'Ma tutelle', message: `La version ${maj.version} est prête.`, detail: maj.notes.map(n => '- ' + n).join('\n') + "\n\nVos dossiers sont copiés avant l'installation.", buttons: ['Redémarrer et installer', 'Au prochain lancement'], cancelId: 1 });
    if (r.response === 0) relancer();
  }
}
async function choisir() { const r = await dialog.showOpenDialog(fen, { title: 'Choisir une mise à jour', filters: [{ name: 'Mise à jour Ma tutelle', extensions: ['majtutelle'] }], properties: ['openFile'] }); if (!r.canceled) await depuisFichier(r.filePaths[0]); }
async function revenir() {
  if (!M.etat().recul) return dire("Il n'y a pas de version précédente à remettre.");
  const r = await dialog.showMessageBox(fen, { type: 'warning', title: 'Ma tutelle', message: 'Revenir à la version précédente ?', detail: "Vous pouvez garder vos données actuelles, ou reprendre aussi la copie faite juste avant la mise à jour. Dans ce cas, tout ce qui a été saisi depuis sera perdu.", buttons: ['Garder mes données actuelles', "Reprendre aussi les données d'avant", 'Annuler'], defaultId: 0, cancelId: 2 });
  if (r.response < 2) { M.retour(r.response === 1); relancer(); }
}
const ACTIONS = { etat() {}, chercher: () => chercher(true), fichier: choisir, redemarrer: () => { if (M.etat().attente) relancer(); }, revenir, auto: v => M.auto(v) };
ipcMain.handle('maj', async (e, a, v) => { if (!deLaPage(e) || !Object.hasOwn(ACTIONS, a)) return null; await ACTIONS[a](v); return M.etat(); });
ipcMain.handle('pret', e => { if (!deLaPage(e)) return null; clearTimeout(garde); return M.pret(); });
const secours = () => { if (M.enEssai()) { M.echec(); app.relaunch(); app.exit(); } };

function ouvrir() {
  fen = new BrowserWindow({ width: 1280, height: 860, minWidth: 380, minHeight: 500, backgroundColor: '#f0c84b', title: 'Ma tutelle',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false } });
  const wc = fen.webContents;
  wc.on('will-navigate', (e, url) => { e.preventDefault(); dehors(url); });
  wc.setWindowOpenHandler(({ url }) => { dehors(url); return { action: 'deny' }; });
  wc.on('render-process-gone', secours);
  wc.on('will-prevent-unload', e => {
    const n = dialog.showMessageBoxSync(fen, { type: 'warning', buttons: ['Rester', 'Quitter quand même'], defaultId: 0, cancelId: 0, message: 'Un enregistrement est en cours.', detail: 'En quittant maintenant, vous perdriez les dernières modifications.' });
    if (n === 1) e.preventDefault();
  });
  fen.on('closed', () => { fen = null; clearTimeout(garde); });
  if (M.enEssai()) garde = setTimeout(secours, 40000); // la nouvelle version doit signaler qu'elle a démarré
  fen.loadFile(page);
  const m = M.message(); if (m) dire(m);
}
const dehors = url => { if (/^(mailto|tel):/.test(url)) shell.openExternal(url); };

if (seule) app.whenReady().then(() => {
  session.defaultSession.setSpellCheckerEnabled(false);
  // Aucun accès réseau pour la page
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (d, ok) => ok({ cancel: true }));
  session.defaultSession.setPermissionRequestHandler((w, p, ok) => ok(p === 'persistent-storage'));
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'Fichier', submenu: [{ label: 'Imprimer', accelerator: 'Ctrl+P', click: () => fen?.webContents.print() }, { type: 'separator' }, { label: 'Quitter', role: 'quit' }] },
    { label: 'Édition', submenu: [{ label: 'Annuler', role: 'undo' }, { label: 'Rétablir', role: 'redo' }, { type: 'separator' }, { label: 'Couper', role: 'cut' }, { label: 'Copier', role: 'copy' }, { label: 'Coller', role: 'paste' }, { label: 'Tout sélectionner', role: 'selectAll' }] },
    { label: 'Affichage', submenu: [{ label: 'Agrandir le texte', role: 'zoomIn', accelerator: 'Ctrl+=' }, { label: 'Réduire le texte', role: 'zoomOut' }, { label: 'Taille normale', role: 'resetZoom' }, { type: 'separator' }, { label: 'Plein écran', role: 'togglefullscreen' }] },
    { label: 'Aide', submenu: [{ label: 'Chercher une mise à jour', click: () => chercher(true) }, { label: 'Installer une mise à jour reçue...', click: choisir }, { label: 'Revenir à la version précédente...', click: revenir }, { type: 'separator' }, { label: 'À propos', click: () => dire(`Ma tutelle, version ${M.etat().version}`, `Installateur ${app.getVersion()}`) }] }
  ]));
  ouvrir();
  const f = fichierMaj(process.argv); if (f) depuisFichier(path.resolve(f));
  else if (M.etat().auto) setTimeout(() => chercher(false), 4000);
  setInterval(() => { if (M.etat().auto && fen) chercher(false); }, 12 * 3600e3);
});
app.on('window-all-closed', () => app.quit());
