/* Outils, stockage et modèle de données */
const VERSION='@VERSION@';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// h`...` échappe tout ce qui est inséré, sauf ce qui vient déjà de h
const h=(t,...v)=>({H:t.reduce((a,s,i)=>a+s+(i<v.length?rendu(v[i]):''),'')});
const rendu=v=>v==null||v===false||v===true?'':Array.isArray(v)?v.map(rendu).join(''):v.H!=null&&typeof v==='object'?v.H:esc(v);
const uid=()=>[...crypto.getRandomValues(new Uint8Array(9))].map(b=>b.toString(36).padStart(2,'0')).join('').slice(0,14);
const copie=o=>JSON.parse(JSON.stringify(o));
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const auj=()=>iso(new Date());
const dt=s=>{const[a,m,j]=s.split('-').map(Number);return new Date(a,m-1,j)};
const fdate=s=>s?dt(s).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}).replace(/^1 /,'1er '):'';
const fcourt=s=>s?s.split('-').reverse().join('/'):'';
const peutLire=()=>!!self.bureau?.outil; // lecteur de papiers, version de bureau seulement
const plusMois=(s,n)=>{const d=dt(s),j=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(j,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return iso(d)};
const joursAvant=s=>Math.round((dt(s)-dt(auj()))/864e5);
const eur=c=>(c/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const eur0=c=>(c/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const somme=(l,f)=>l.reduce((a,x)=>a+f(x),0);
const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const pl=(n,s,p)=>`${n} ${n>1?(p||s+'s'):s}`;
// "1 234,56 €", "1.234,56", "1.250", "-12.5" -> centimes ; NaN si illisible ou ambigu ("1,250")
function cents(s){
  s=String(s??'').replace(/[\s\u00a0\u202f€]/g,'').replace(/[−–]/g,'-');
  if(!s)return NaN;
  if(/^[+-]?[1-9]\d{0,2}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');
  if(/^[+-]?[1-9]\d{0,2},\d{3}$/.test(s))return NaN;
  const v=s.lastIndexOf(','),p=s.lastIndexOf('.');
  if(v>-1&&p>-1)s=v>p?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');else if(v>-1)s=s.replace(',','.');
  return /^[+-]?\d*\.?\d+$|^[+-]?\d+\.$/.test(s)?Math.round(parseFloat(s)*100):NaN;
}

/* --- Stockage : en ligne (compte Claude, privé) ou sur l'appareil (IndexedDB) --- */
const demoEnCours=()=>typeof demo!=='undefined'&&!!demo; // une démo utilise ses propres données (tuto.js)
const mem=new Map();let S=null,pend={},occupe={},erreur='',dernier=null,dls=null;
const dansClaude=!!self.claude?.use;
async function stockLocal(maj){
  const bdd=await new Promise((ok,ko)=>{const r=indexedDB.open('ma-tutelle',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('fichiers')};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error);r.onblocked=()=>ko(new Error('bloqué'))});
  const tx=(m,mode,f)=>new Promise((ok,ko)=>{const t=bdd.transaction(m,mode),q=f(t.objectStore(m));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>ko(t.error)});
  const canal=self.BroadcastChannel?new BroadcastChannel('ma-tutelle'):null;
  const lire=async()=>{const[k,v]=await Promise.all([tx('docs','readonly',o=>o.getAllKeys()),tx('docs','readonly',o=>o.getAll())]);maj(new Map(k.map((x,i)=>[x,v[i]])),true)};
  if(canal)canal.onmessage=lire;
  navigator.storage?.persist?.().catch(()=>{});
  await lire();
  return{type:'local',put:async(i,d)=>{await tx('docs','readwrite',o=>o.put(d,i));canal?.postMessage(1)},del:async i=>{await tx('docs','readwrite',o=>o.delete(i));canal?.postMessage(1)},
    fput:async b=>{const i=uid();await tx('fichiers','readwrite',o=>o.put(b,i));return i},fget:i=>tx('fichiers','readonly',o=>o.get(i)),fdel:i=>tx('fichiers','readwrite',o=>o.delete(i))};
}
async function stockClaude(maj,lent){
  const[db,user,assets,dl]=await Promise.all(['db','user','assets','downloads'].map(n=>claude.use(n).catch(()=>null)));
  dls=dl;const id=user&&await user.id();
  if(!db||!id)return null;
  const col=db.collection('data/users/'+id);
  await new Promise((ok,ko)=>{
    const t=setTimeout(lent,10000);
    col.onSnapshot(s=>{maj(new Map(s.docs.map(d=>[d.id,copie(d.data())])),!s.metadata.fromCache);if(!s.metadata.fromCache){clearTimeout(t);ok()}},e=>{clearTimeout(t);erreur='La connexion aux données est coupée. Rouvrez la page.';etat();ko(e)});
  });
  return{type:'claude',put:(i,d)=>col.doc(i).set(d),del:i=>col.doc(i).delete(),
    fput:assets?async b=>(await assets.upload(b,b.type?{}:{type:'application/pdf'})).id:null,fget:async i=>{const r=await fetch('/_blob/'+i);if(!r.ok)throw Error('Fichier introuvable');return r.blob()},fdel:i=>assets?.delete(i)};
}
function recevoir(docs,sur){
  dernier=docs;let ch=false;if(demoEnCours()){demo.recu=true;return}
  for(const[i,d]of docs)if(!(i in pend)&&!occupe[i]&&JSON.stringify(mem.get(i))!==JSON.stringify(d)){mem.set(i,d);ch=true}
  if(sur)for(const i of[...mem.keys()])if(!docs.has(i)&&!(i in pend)&&!occupe[i]){mem.delete(i);ch=true}
  if(ch&&S)rendre();
}
function ecrire(i,d){d?mem.set(i,d):mem.delete(i);pend[i]=d||null;vider(i)}
async function vider(i){
  if(occupe[i]||!S)return;occupe[i]=1;etat();
  while(i in pend){const v=pend[i];delete pend[i];
    try{v?await S.put(i,v):await S.del(i);erreur=''}
    catch(e){if(!(i in pend))pend[i]=v;erreur=e?.code==='quota_exceeded'?"L'espace de stockage est plein : supprimez des pièces jointes.":"Vos dernières modifications ne sont pas enregistrées.";break}}
  delete occupe[i];etat();
}
const toutVider=()=>Object.keys(pend).forEach(vider);
addEventListener('beforeunload',e=>{if(Object.keys(pend).length||Object.keys(occupe).length)e.preventDefault()});

/* --- Modèle : un document par dossier, les opérations par mois, le journal par année --- */
const memo={get:k=>{try{return localStorage.getItem('mt-'+k)}catch{}},set:(k,v)=>{try{localStorage.setItem('mt-'+k,v)}catch{}}};
let cour=memo.get('cour');
const dossiers=()=>[...mem.values()].filter(d=>d.kind==='core').sort((a,b)=>(a.nom||'').localeCompare(b.nom||''));
const D=()=>{let d=mem.get('d-'+cour);if(!d){d=dossiers()[0];cour=d?.id}return d};
function majD(f){const d=copie(D());f(d);ecrire('d-'+d.id,d);rendre()}
const lot=(p,id=cour)=>[...mem].filter(([k])=>k.startsWith(`${p}-${id}-`)).flatMap(([,b])=>b.items);
const ops=()=>lot('o').sort((a,b)=>b.d.localeCompare(a.d)||b.id.localeCompare(a.id));
const journal=()=>lot('j').sort((a,b)=>b.d.localeCompare(a.d)||b.id.localeCompare(a.id));
const LG={o:7,j:4};
function ranger(p,ajouts,retraits=[]){ // ajoute ou remplace des lignes, puis n'écrit que les paquets touchés
  const paq={},cle=d=>`${p}-${cour}-${d.slice(0,LG[p])}`,lire=k=>paq[k]??=copie(mem.get(k)||{kind:p,did:cour,items:[]});
  const ids=new Set([...ajouts.map(x=>x.id),...retraits]);
  for(const[k,b]of mem)if(k.startsWith(`${p}-${cour}-`)&&b.items.some(x=>ids.has(x.id)))lire(k).items=b.items.filter(x=>!ids.has(x.id));
  for(const a of ajouts)lire(cle(a.d)).items.push(a);
  for(const k in paq)ecrire(k,paq[k].items.length?paq[k]:null);
  rendre();
}
/* Soldes : soldeInit est le solde au début du jour dateInit */
const effet=(o,c)=>o.c===c?(o.s==='r'?o.m:-o.m):o.s==='v'&&o.vers===c?o.m:0;
const solde=(c,fin,l=ops())=>c.soldeInit+somme(l.filter(o=>o.d>=c.dateInit&&o.d<=fin),o=>effet(o,c.id));
/* Solde à comparer au relevé : un chèque compte le jour où la banque l'a passé (o.banque), pas le jour où il a été noté */
const soldeBanque=(c,fin,l=ops())=>c.soldeInit+somme(l.filter(o=>o.d>=c.dateInit&&(o.banque||o.d)<=fin),o=>effet(o,c.id));
const totalComptes=(fin=auj())=>{const l=ops();return somme(D().comptes.filter(c=>c.dateInit<=fin),c=>solde(c,fin,l))};
function bilan(an){
  const d=D(),l=ops().filter(o=>o.d.startsWith(an+'-')),tous=ops(),par=s=>{const r={};for(const o of l)if(o.s===s)r[o.cat]=(r[o.cat]||0)+o.m;return Object.entries(r).sort((a,b)=>b[1]-a[1])};
  const comptes=d.comptes.filter(c=>c.dateInit<=an+'-12-31').map(c=>{const deb=c.dateInit>an+'-01-01'?c.dateInit:an+'-01-01';
    const avant=deb===c.dateInit?c.soldeInit:solde(c,(+an-1)+'-12-31',tous),x=l.filter(o=>o.d>=deb);
    const e=somme(x.filter(o=>o.c===c.id&&o.s==='r'),o=>o.m),s=somme(x.filter(o=>o.c===c.id&&o.s==='d'),o=>o.m),v=somme(x.filter(o=>o.s==='v'),o=>effet(o,c.id));
    return{c,deb,avant,e,s,v,fin:avant+e-s+v}});
  return{l,rec:par('r'),dep:par('d'),R:somme(l.filter(o=>o.s==='r'),o=>o.m),P:somme(l.filter(o=>o.s==='d'),o=>o.m),comptes,avant:somme(comptes,c=>c.avant),fin:somme(comptes,c=>c.fin)};
}
const FREQ={hebdo:['Par semaine',52],mois:['Par mois',12],trim:['Par trimestre',4],sem:['Par semestre',2],an:['Par an',1]};
const parAn=b=>b.montant*FREQ[b.freq][1];
/* Opérations régulières attendues et pas encore saisies */
function attendues(){
  const d=D(),fait=new Set(ops().map(o=>o.id)),r=[],fin=auj();
  for(const x of d.recurrents){const pas={mois:1,trim:3,sem:6,an:12}[x.freq]||1;
    for(let k=0;k<240;k++){const j=plusMois(x.debut,k*pas);if(j>fin||x.fin&&j>x.fin)break;
      const id=`r${x.id}${j.slice(0,7).replace('-','')}`;if(!fait.has(id)&&!(x.passes||[]).includes(id))r.push({id,d:j,l:x.libelle,m:x.montant,s:x.sens,c:x.compte,cat:x.cat,pj:[]})}}
  return r.sort((a,b)=>a.d.localeCompare(b.d));
}
async function enregistrerFichier(nom,data){
  try{if(dansClaude){if(!dls)return toast("Le téléchargement n'est pas disponible dans cette vue.");await dls.save({filename:nom,data})}
    else if(self.bureau){if(!await bureau.enregistrer(nom,await new Blob([data]).arrayBuffer()))return toast('Enregistrement annulé')}
    else{const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
    toast(nom+(self.bureau?' est enregistré':' est téléchargé'));return true}
  catch(e){toast(e?.code==='declined'?'Téléchargement annulé':`Le fichier n'a pas pu être enregistré.${self.bureau?" S'il est ouvert dans un autre logiciel, fermez-le puis réessayez.":' Réessayez depuis un ordinateur.'}`)}
}
