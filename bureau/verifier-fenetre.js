// Contrôle utilisé par GitHub : crée le dossier d'exemple dans le logiciel installé et lit ce qui s'affiche
(async () => {
  const [p] = (await (await fetch('http://127.0.0.1:9333/json/list')).json()).filter(x => x.type === 'page');
  const ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise((ok, non) => { ws.onopen = ok; ws.onerror = non; });
  let n = 0; const js = expression => new Promise(ok => { const id = ++n; ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id === id) ok(m.result.result.value); }); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
  const accueil = await js('document.body.innerText'); console.log('ACCUEIL', JSON.stringify(accueil).slice(0, 250));
  await js("document.querySelector('[data-act=exemple]').click()"); await new Promise(r => setTimeout(r, 2500));
  const r = await js("JSON.stringify({version:VERSION,operations:ops().length,texte:document.querySelector('main').innerText.slice(0,250)})"); console.log('DOSSIER', r);
  // Lecteur de papiers : une facture en image et la même en PDF
  const lu = await js(`(async () => {
    const lignes = ['EDF', '', 'Facture du 20/11/2026', 'Montant total TTC 47,18 €', 'Montant prélevé le 25/11/2026'];
    const c = document.createElement('canvas'); c.width = 1200; c.height = 900; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1200, 900); x.fillStyle = '#000'; x.font = '34px Arial'; lignes.forEach((l, i) => x.fillText(l, 80, 120 + i * 80));
    const image = new File([await new Promise(ok => c.toBlob(ok, 'image/png'))], 'a.png', { type: 'image/png' });
    const flux = 'BT /F1 14 Tf 60 780 Td 40 TL ' + lignes.map(l => '(' + l.replaceAll('é', '\\\\351').replace('€', 'EUR') + ") Tj T*").join(' ') + ' ET';
    const o = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>', '<</Length ' + flux.length + '>>stream\\n' + flux + '\\nendstream', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'];
    const pdf = new File(['%PDF-1.4\\n' + o.map((t, i) => (i + 1) + ' 0 obj' + t + 'endobj\\n').join('') + 'trailer<</Root 1 0 R>>'], 'a.pdf', { type: 'application/pdf' });
    const r = []; for (const f of [image, pdf]) try { const p = await lirePapier(f, () => {}); r.push([quelPapier(p).type, lireFacture(p).m, lireFacture(p).d]) } catch (e) { r.push(String(e.message)) } return JSON.stringify(r) })()`);
  console.log('LECTURE', lu);
  process.exit(JSON.parse(r).operations > 100 && lu === '[["facture",4718,"2026-11-25"],["facture",4718,"2026-11-25"]]' ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
