// Contrôle utilisé par GitHub : crée le dossier d'exemple dans le logiciel installé et lit ce qui s'affiche
(async () => {
  const [p] = (await (await fetch('http://127.0.0.1:9333/json/list')).json()).filter(x => x.type === 'page');
  const ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise((ok, non) => { ws.onopen = ok; ws.onerror = non; });
  let n = 0; const js = expression => new Promise(ok => { const id = ++n; ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id === id) ok(m.result.result.value); }); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
  const accueil = await js('document.body.innerText'); console.log('ACCUEIL', JSON.stringify(accueil).slice(0, 250));
  await js("document.querySelector('[data-act=exemple]').click()"); await new Promise(r => setTimeout(r, 2500));
  const r = await js("JSON.stringify({version:VERSION,operations:ops().length,texte:document.querySelector('main').innerText.slice(0,250)})"); console.log('DOSSIER', r);
  process.exit(JSON.parse(r).operations > 100 ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
