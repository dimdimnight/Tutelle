// Contrôle utilisé par GitHub. node verifier-maj.js avant 1.1.1 : crée l'exemple et attend la mise à jour ; apres 1.1.1 : vérifie version et données
const [, , etape, voulue] = process.argv, attendre = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [p] = (await (await fetch('http://127.0.0.1:9333/json/list')).json()).filter(x => x.type === 'page');
  const ws = new WebSocket(p.webSocketDebuggerUrl); await new Promise((ok, non) => { ws.onopen = ok; ws.onerror = non; });
  let n = 0; const js = expression => new Promise(ok => { const id = ++n; ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id === id) ok(m.result.result.value); }); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
  const lire = async () => JSON.parse(await js("(async()=>JSON.stringify({version:VERSION,operations:ops().length,attente:(await bureau.maj('etat')).attente?.version}))()"));
  if (etape === 'avant') {
    await js("document.querySelector('[data-act=exemple]').click()"); await attendre(2500);
    let e; for (let i = 0; i < 15; i++) { e = await lire(); if (e.attente === voulue) break; await attendre(2000); }
    console.log('AVANT', JSON.stringify(e)); process.exit(e.attente === voulue && e.operations > 100 ? 0 : 1);
  }
  const e = await lire(); console.log('APRES', JSON.stringify(e)); process.exit(e.version === voulue && e.operations > 100 ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
