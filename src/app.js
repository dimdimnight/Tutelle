/* Formulaires, actions, démarrage */
function toast(t,act,f){const z=$('#toast');z.replaceChildren(document.createTextNode(t));if(act){const b=document.createElement('button');b.textContent=act;b.onclick=()=>{z.hidden=true;f()};z.append(b)}
  const hote=$$('dialog[open]').at(-1)||document.body;hote.append(z);z.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>z.hidden=true,act?9000:4500)}
function etat(){const z=$('#etat');if(!z)return;const n=Object.keys(pend).length,o=Object.keys(occupe).length;
  z.innerHTML=rendu(erreur?h`${erreur} <button type="button" data-act="reessayer">Réessayer</button>`:n||o?'Enregistrement...':S?.type==='local'?(S.temp?"Non conservé : ce navigateur bloque l'enregistrement. Téléchargez une sauvegarde.":'Enregistré sur cet appareil'):'Enregistré en ligne')}
let bas={};
function rendre(){
  if(!S)return;const d=D(),r=$('#racine');
  if(!d){document.body.dataset.chemise='';r.innerHTML=rendu(accueilVide());return}
  document.body.dataset.chemise=d.couleur||'';
  let v=location.hash.slice(1);if(!VUES[v])v='accueil';const change=v!==ui.vue||!$('main');ui.vue=v;
  const ret=echeances().filter(e=>!e.fait&&e.date<auj()).length,foc=document.activeElement?.id,sel=document.activeElement?.selectionStart,navx=$('nav')?.scrollLeft;
  r.innerHTML=rendu(h`<div class="app"><aside><button type="button" class="etiq" data-act="dossiers"><b>${nomP(d)}</b><span>${majeur(d)?'Tutelle':'Tutelle de mineur'}</span><i>${dossiers().length>1?'Changer de dossier':'Mes dossiers'}</i></button><nav aria-label="Rubriques">${ONGLETS.map(([k,n])=>h`<a href="#${k}" ${{H:k===v?'aria-current="page"':''}}>${n}${k==='echeances'&&ret?h`<em aria-label="${ret} en retard">${ret}</em>`:''}</a>`)}</nav><div class="etat" id="etat" role="status"></div></aside><main tabindex="-1">${VUES[v]()}</main></div>`);
  etat();
  const n=$('nav');if(n&&navx!=null)n.scrollLeft=navx;
  if(change){scrollTo(0,0);const a=$('nav [aria-current]');if(a&&n.scrollWidth>n.clientWidth)n.scrollLeft=a.offsetLeft-n.clientWidth/2+a.offsetWidth/2}
  else if(foc&&$('#'+CSS.escape(foc))){const f=$('#'+CSS.escape(foc));f.focus({preventScroll:true});try{f.setSelectionRange(sel,sel)}catch{}}
}
const accueilVide=()=>h`<div class="vide"><h1>Gérer une tutelle, sans rien oublier</h1><p>Un dossier par personne protégée. Vous notez l'argent, les biens et les visites ; le logiciel calcule les dates légales et rédige les documents pour le juge.</p>
<div class="chemise"><ul><li>Comptes, relevés à importer, justificatifs</li><li>Budget prévu et réel</li><li>Inventaire et dettes</li><li>Échéances légales et agenda</li><li>Requêtes au juge, actes permis ou non</li><li>Compte de gestion en Word</li></ul><div class="btns">${B('dossierPlus','Créer un dossier','','p')}${B('exemple',"Explorer un dossier d'exemple")}${B('restaurer','Restaurer une sauvegarde')}</div><input type="file" id="fic-restaurer" accept=".json,application/json" hidden></div></div>`;

/* --- Dialogues --- */
function dialogue(contenu,large){const g=document.createElement('dialog');if(large)g.className='large';g.innerHTML=rendu(contenu);document.body.append(g);g.addEventListener('close',()=>{if(g.contains($('#toast')))document.body.append($('#toast'));g.remove()});g.showModal();return g}
function confirmer(t,txt,oui,f){const g=dialogue(h`<div class="in"><h2>${t}</h2><p>${txt}</p><div class="pied"><button class="b" data-x>Annuler</button><button class="b p" data-o>${oui}</button></div></div>`);$('[data-x]',g).onclick=()=>g.close();$('[data-o]',g).onclick=()=>{g.close();f()}}
/* Champ : [nom, libellé, type, {opt, req, aide, m (demi-largeur), si}] */
let ouvert=null;
function form(cle,titre,champs,val,ok,suppr){
  const pieces=[...(val.pj||[])];
  const un=([n,l,t='text',o={}])=>{const v=val[n],id='f-'+n,r={H:o.req?'required':''},c=o.m?'m':'';
    if(t==='titre')return h`<h3>${l}</h3>`;
    if(t==='check')return h`<label class="ck ${c}" for="${id}"><input type="checkbox" id="${id}" name="${n}" ${{H:v?'checked':''}}><span>${l}</span></label>`;
    if(t==='radio')return h`<div class="choix" role="radiogroup" aria-label="${l}">${o.opt.map(([k,x])=>h`<label for="${id+k}"><input type="radio" id="${id+k}" name="${n}" value="${k}" ${{H:v===k?'checked':''}}>${x}</label>`)}</div>`;
    if(t==='pj')return h`<div><label for="${id}">${l}<small>Photo ou PDF, 30 Mo maximum.</small></label><div id="pieces"></div><input type="file" id="${id}" multiple accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"></div>`;
    const a=o.aide?h`<small>${o.aide}</small>`:'';
    if(t==='select')return h`<label class="${c}" for="${id}">${l}${a}<select id="${id}" name="${n}" ${r}>${o.opt.map(x=>Array.isArray(x)?opt(x[0],x[1],v):opt(x,x,v))}</select></label>`;
    if(t==='textarea')return h`<label class="${c}" for="${id}">${l}${a}<textarea id="${id}" name="${n}" ${r}>${v||''}</textarea></label>`;
    if(t==='argent')return h`<label class="${c}" for="${id}">${l}${a}<input id="${id}" name="${n}" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${v==null?'':(v/100).toFixed(2).replace('.',',')}" ${r}></label>`;
    return h`<label class="${c}" for="${id}">${l}${a}<input id="${id}" name="${n}" type="${t}" value="${v??''}" ${r} autocomplete="off"></label>`};
  const g=dialogue(h`<form novalidate><h2>${titre}</h2><div class="champs">${champs.map(un)}</div><p class="err" role="alert" hidden></p><div class="pied">${suppr?h`<button type="button" class="b d" data-s>Supprimer</button>`:''}<button type="button" class="b" data-x>Annuler</button><button class="b p">Enregistrer</button></div></form>`);
  const f=$('form',g),err=t=>{const z=$('.err',g);z.textContent=t;z.hidden=!t};
  const lire=()=>{const r={};for(const[n,,t]of champs){const e=f.elements[n];if(!e||t==='pj')continue;r[n]=t==='check'?e.checked:t==='argent'?(e.value.trim()?cents(e.value):null):t==='number'?(e.value===''?null:+e.value):e.value.trim()}return r};
  const montrer=()=>{const z=$('#pieces',g);if(z)z.innerHTML=rendu(pieces.map((p,i)=>h`<div class="btns" style="gap:16px"><button type="button" class="lien" data-v="${i}">${p.nom}</button><button type="button" class="lien d" data-r="${i}">Retirer</button></div>`))};montrer();
  let modif=false,occ=false;f.addEventListener('input',()=>{modif=true;err('')});
  const fermer=()=>modif&&!occ?confirmer('Quitter sans enregistrer ?','Ce que vous avez saisi dans cette fenêtre sera perdu.','Quitter',()=>g.close()):g.close();
  g.addEventListener('cancel',e=>{e.preventDefault();fermer()});$('[data-x]',g).onclick=fermer;
  if(suppr)$('[data-s]',g).onclick=()=>{g.close();suppr()};
  g.addEventListener('click',e=>{const v=e.target.closest('[data-v]'),r=e.target.closest('[data-r]');if(v)voirPiece(pieces[v.dataset.v]);if(r){pieces.splice(r.dataset.r,1);modif=true;montrer()}});
  f.onsubmit=async e=>{e.preventDefault();if(occ)return;
    const v=lire();for(const[n,l,t,o={}]of champs){const c=f.elements[n];if(o.req&&(v[n]===''||v[n]==null)){err(`Renseignez « ${l} ».`);c?.focus?.();return}if(t==='argent'&&Number.isNaN(v[n])){err(`« ${l} » n'est pas un montant lisible. Exemple : 1 250,40`);c.focus();return}if(c?.validity&&!c.validity.valid&&!c.validity.valueMissing){err(`Vérifiez « ${l} ».`);c.focus();return}}
    const ch=champs.find(c=>c[2]==='pj');
    if(ch){v.pj=pieces;const fs=[...f.elements['f-'+ch[0]]?.files||[]];if(fs.length){if(!S.fput)return err("Les pièces jointes ne sont pas disponibles dans cette vue.");if(fs.some(x=>x.size>30*1048576))return err('Un fichier dépasse 30 Mo.');occ=true;$('.p[class*=b]',f).disabled=true;try{for(const x of fs)pieces.push({id:await S.fput(x),nom:x.name,type:x.type,t:x.size})}catch(x){occ=false;f.querySelector('.pied .p').disabled=false;return err("La pièce jointe n'a pas pu être enregistrée. "+(x?.message||''))}occ=false}}
    const m=ok(v);if(m){const b=f.querySelector('.pied .p');b.disabled=false;return err(m)}g.close()};
  if(cle){ouvert={cle,lire:()=>{const r={};for(const e of f.elements)if(e.name&&(e.type!=='radio'||e.checked))r[e.name]=e.type==='checkbox'?e.checked:e.value;return r},modif:()=>modif};g.addEventListener('close',()=>ouvert=null)}
  return{g,f,poser:v=>{for(const n in v){const e=f.elements[n];if(e)typeof v[n]==='boolean'?e.checked=v[n]:e.value=v[n]}f.dispatchEvent(new Event('change',{bubbles:true}));modif=true}};
}
async function voirPiece(p){
  try{const b=await S.fget(p.id);if(!b)throw 0;
    if(/^image\//.test(p.type)){const u=URL.createObjectURL(b),g=dialogue(h`<div class="in"><h2>${p.nom}</h2><img src="${u}" alt="${p.nom}" style="max-width:100%"><div class="pied"><button class="b" data-t>Télécharger</button><button class="b p" data-x>Fermer</button></div></div>`,1);$('[data-x]',g).onclick=()=>g.close();$('[data-t]',g).onclick=()=>enregistrerFichier(p.nom,b);g.addEventListener('close',()=>URL.revokeObjectURL(u))}
    else enregistrerFichier(p.nom,b);
  }catch{toast('Cette pièce jointe est introuvable.')}
}
/* Ajoute, modifie ou retire un élément d'une liste du dossier, avec annulation */
function liste(cle,id,v,msg){majD(d=>{const i=d[cle].findIndex(x=>x.id===id);if(i<0)d[cle].push({id:uid(),...v});else d[cle][i]={...d[cle][i],...v}});toast(msg||'Enregistré')}
function retirer(cle,id){const av=D()[cle].find(x=>x.id===id),did=cour;majD(d=>{d[cle]=d[cle].filter(x=>x.id!==id)});toast('Supprimé','Annuler',()=>{cour=did;majD(d=>{d[cle].push(av)})})}
const chercher=(cle,id)=>D()[cle].find(x=>x.id===id);

/* --- Actions --- */
const A={
reessayer(){erreur='';toutVider();etat()},
vers(id){location.hash=id},
dossiers(){const g=dialogue(h`<div class="in"><h2>Mes dossiers</h2><ul class="liste">${dossiers().map(d=>h`<li><div><button type="button" class="lien" data-d="${d.id}"><b>${nomP(d)}</b></button><br><small>${d.finMission?'mission terminée':d.mesure.tribunal||''}${d.id===cour?' (ouvert)':''}</small></div></li>`)}</ul><div class="pied"><button class="b" data-n>Créer un dossier</button><button class="b p" data-x>Fermer</button></div></div>`);
  g.onclick=e=>{const d=e.target.closest('[data-d]');if(d){cour=d.dataset.d;memo.set('cour',cour);Object.assign(ui,{q:'',cpt:'',cat:'',mois:'',pj:'',jq:''});g.close();rendre()}if(e.target.closest('[data-x]'))g.close();if(e.target.closest('[data-n]')){g.close();A.dossierPlus()}}},
dossierPlus(){fiche(null)},
fiche(){fiche(D())},
sante(){const d=D();return form('sante','Santé et volontés',[['medecin','Médecin traitant'],['traitements','Traitements, allergies','textarea'],['mutuelle','Mutuelle'],['confiance','Personne de confiance'],['directives','Directives anticipées','textarea',{aide:'Existent-elles, où sont-elles ?'}],['souhaits','Souhaits et habitudes','textarea',{aide:"Ce qui compte pour la personne : lieu de vie, proches, religion, animaux, obsèques..."}]],d.sante,v=>{majD(d=>{d.sante=v});toast('Enregistré')})},
mission(){const d=D();return form('mission','Fin de la mission',[['finMission','Date de fin','date',{aide:'Décès, mainlevée, majorité ou changement de tuteur. Laissez vide si la mission continue.'}]],d,v=>{majD(d=>{d.finMission=v.finMission});toast(v.finMission?'Le compte définitif est ajouté aux échéances':'Enregistré')})},
dossierSuppr(){const d=D();confirmer(`Supprimer le dossier de ${nomP(d)} ?`,"Comptes, opérations, journal et pièces jointes seront effacés définitivement. Téléchargez d'abord une sauvegarde si vous avez un doute.",'Supprimer définitivement',()=>{
  for(const p of[...ops(),...journal(),...d.biens,...d.requetes].flatMap(x=>x.pj||[]))Promise.resolve(S.fdel(p.id)).catch(()=>{});
  const cles=[...mem.keys()].filter(k=>k==='d-'+d.id||k.startsWith(`o-${d.id}-`)||k.startsWith(`j-${d.id}-`));for(const k of cles)ecrire(k,null);cour=null;location.hash='accueil';rendre();toast('Dossier supprimé')})},
exemple(){exemple();location.hash='accueil';rendre()},
compte(id){const c=id&&chercher('comptes',id);return form('compte:'+(id||''),c?'Modifier le compte':'Ajouter un compte',[['nom','Nom du compte','text',{req:1,aide:'Compte courant, Livret A...'}],['banque','Banque','text',{m:1}],['fin4','4 derniers chiffres','text',{m:1}],['dateInit','Début du suivi','date',{req:1,m:1}],['soldeInit','Solde ce jour-là, avant toute opération','argent',{req:1,m:1}],['clos','Compte clôturé','check']],c||{dateInit:D().mesure.jugement>ui.an+'-01-01'?D().mesure.jugement:ui.an+'-01-01'},v=>{if(c&&ops().some(o=>(o.c===id||o.vers===id)&&o.d<v.dateInit))return'Des opérations existent avant cette date de début.';liste('comptes',id,c?v:{...v,releves:[]})},
  c&&(()=>{if(ops().some(o=>o.c===id||o.vers===id)||D().recurrents.some(r=>r.compte===id))return toast('Ce compte a des opérations. Cochez plutôt « Compte clôturé ».');retirer('comptes',id)}))},
compteVoir(id){const c=chercher('comptes',id),r=[...(c.releves||[])].sort((a,b)=>b.date.localeCompare(a.date));
  const g=dialogue(h`<div class="in"><h2>${c.nom}</h2><p class="gros">${eur(solde(c,auj()))}</p><p class="sous">Solde calculé à partir de ${eur(c.soldeInit)} au ${fdate(c.dateInit)}</p><h3 style="margin-top:22px">Pointer un relevé</h3><p>Recopiez la date et le solde indiqués par la banque : le logiciel vous dit si tout est saisi.</p><form class="champs" novalidate style="padding:0"><label class="m" for="rl-d">Date du relevé<input id="rl-d" type="date" required></label><label class="m" for="rl-s">Solde du relevé<input id="rl-s" inputmode="decimal" placeholder="0,00" autocomplete="off"></label><button class="b p">Pointer</button><p class="err" hidden></p></form>
  ${r.length?h`<table class="lignes" style="margin-top:18px">${r.map(x=>{const e=solde(c,x.date)-x.solde;return h`<tr><td>${fdate(x.date)}<br><small>${eur(x.solde)}</small></td><td><span class="tag ${e?'r':'o'}">${e?`écart ${eur(e)}`:'juste'}</span></td><td class="n"><button type="button" class="lien d" data-r="${x.id}">Retirer</button></td></tr>`})}</table>`:''}<div class="pied"><button type="button" class="b" data-m>Modifier le compte</button><button type="button" class="b" data-x>Fermer</button></div></div>`);
  const maj=f=>{majD(d=>f(d.comptes.find(x=>x.id===id)));g.close();A.compteVoir(id)};
  $('[data-x]',g).onclick=()=>g.close();$('[data-m]',g).onclick=()=>{g.close();A.compte(id)};
  $('form',g).onsubmit=e=>{e.preventDefault();const j=$('#rl-d',g).value,s=cents($('#rl-s',g).value),z=$('.err',g);if(!j||j<c.dateInit||Number.isNaN(s)){z.textContent=j&&j<c.dateInit?`La date doit suivre le début du suivi (${fcourt(c.dateInit)}).`:'Indiquez une date et un solde.';z.hidden=false;return}maj(c=>{c.releves=[...(c.releves||[]).filter(x=>x.date!==j),{id:uid(),date:j,solde:s}]})};
  g.addEventListener('click',e=>{const r=e.target.closest('[data-r]');if(r)maj(c=>{c.releves=c.releves.filter(x=>x.id!==r.dataset.r)})})},
op(id){const d=D(),o=id&&ops().find(x=>x.id===id);if(!d.comptes.length){toast("Ajoutez d'abord un compte bancaire");return A.compte()}
  const cs=d.comptes.filter(c=>!c.clos||o&&(o.c===c.id||o.vers===c.id)).map(c=>[c.id,c.nom]);
  const x=form('op:'+(id||''),o?"Modifier l'opération":'Ajouter une opération',[['s','Type','radio',{opt:[['d','Dépense'],['r','Recette'],['v','Virement entre ses comptes']]}],['m','Montant','argent',{req:1,m:1}],['d','Date','date',{req:1,m:1}],['l','Libellé','text',{req:1}],['cat','Catégorie','select',{opt:[...CATD,...CATR],m:1}],['c','Compte','select',{opt:cs,m:1}],['vers','Vers le compte','select',{opt:cs,m:1}],['note','Note','text'],['pj','Justificatifs','pj']],o||{s:'d',d:ui.dop||auj(),c:cs.some(c=>c[0]===ui.dcpt)?ui.dcpt:cs[0]?.[0],vers:cs[1]?.[0]},v=>{
    if(!v.c)return'Choisissez un compte.';if(!v.m||v.m<0)return'Le montant doit être supérieur à zéro.';
    for(const i of[v.c,...(v.s==='v'?[v.vers]:[])]){const c=chercher('comptes',i);if(!c)return'Choisissez les deux comptes.';if(v.d<c.dateInit)return`Le suivi de ${c.nom} commence le ${fcourt(c.dateInit)} : cette date est trop ancienne.`}
    if(v.s==='v'){if(v.c===v.vers)return'Choisissez deux comptes différents.';v.cat='Virement interne'}else v.vers='';
    ranger('o',[{id:o?.id||uid(),...v}]);if(!o){ui.dcpt=v.c;ui.an=v.d.slice(0,4)}rendre();toast('Opération enregistrée',o?null:'En ajouter une autre',()=>{ui.dop=v.d;A.op()})},
    o&&(()=>{const did=cour;ranger('o',[],[id]);toast('Opération supprimée','Annuler',()=>{cour=did;ranger('o',[o])})}));
  let main=!!o;const f=x.f,aj=()=>{const s=f.elements.s.value,l=s==='r'?CATR:CATD,c=f.elements.cat,av=c.value;c.innerHTML=rendu(l.map(k=>opt(k,k,av)));if(!l.includes(av))c.value=deviner(f.elements.l.value,s);c.closest('label').hidden=s==='v';f.elements.vers.closest('label').hidden=s!=='v'};
  f.elements.cat.addEventListener('change',()=>main=true);f.addEventListener('change',e=>{if(e.target.name==='s')aj()});f.elements.l.addEventListener('input',()=>{if(!main&&f.elements.s.value!=='v')f.elements.cat.value=deviner(f.elements.l.value,f.elements.s.value)});
  aj();f.elements.m.focus();const p=x.poser;x.poser=v=>{p({s:v.s});aj();p(v);main=true};return x},
plusOps(){ui.n+=200;rendre()},
moisVoir(i){Object.assign(ui,{mois:String(+i+1).padStart(2,'0'),q:'',cat:'',cpt:'',pj:''});location.hash='comptes'},
rec(id){const d=D(),r=id&&chercher('recurrents',id);if(!d.comptes.length){toast("Ajoutez d'abord un compte bancaire");return A.compte()}
  const x=form('rec:'+(id||''),r?"Modifier l'opération régulière":'Opération régulière',[['sens','Type','radio',{opt:[['d','Dépense'],['r','Recette']]}],['libelle','Libellé','text',{req:1}],['montant','Montant','argent',{req:1,m:1}],['freq','Fréquence','select',{opt:['mois','trim','sem','an'].map(k=>[k,FREQ[k][0]]),m:1}],['debut','Première date','date',{req:1,m:1}],['fin','Dernière date, si connue','date',{m:1}],['cat','Catégorie','select',{opt:[...CATD,...CATR],m:1}],['compte','Compte','select',{opt:d.comptes.map(c=>[c.id,c.nom]),m:1}]],r||{sens:'d',freq:'mois',debut:auj()},v=>{if(!(v.montant>0))return'Le montant doit être supérieur à zéro.';const c=chercher('comptes',v.compte);if(v.debut<c.dateInit)return`Le suivi de ${c.nom} commence le ${fcourt(c.dateInit)}.`;liste('recurrents',id,v)},r&&(()=>retirer('recurrents',id)));
  const f=x.f,aj=()=>{const s=f.elements.sens.value,l=s==='r'?CATR:CATD,c=f.elements.cat,av=c.value;c.innerHTML=rendu(l.map(k=>opt(k,k,av)));if(!l.includes(av))c.value=deviner(f.elements.libelle.value,s)};f.addEventListener('change',e=>{if(e.target.name==='sens')aj()});f.elements.libelle.addEventListener('change',()=>{if(!r)f.elements.cat.value=deviner(f.elements.libelle.value,f.elements.sens.value)});aj();const p=x.poser;x.poser=v=>{p({sens:v.sens});aj();p(v)};return x},
recAttente(){const l=attendues(),g=dialogue(h`<form><h2>Opérations régulières attendues</h2><p>Cochez celles qui figurent bien sur le relevé. Vous pourrez corriger un montant ensuite.</p><table class="lignes">${l.map((o,i)=>h`<tr><td style="width:34px"><input type="checkbox" id="ra${i}" checked aria-label="${o.l}"></td><td><label for="ra${i}">${o.l}<br><small>${fdate(o.d)}</small></label></td><td class="n">${o.s==='r'?'+':'-'} ${eur(o.m)}</td></tr>`)}</table><div class="pied"><button type="button" class="b" data-i>Ignorer les cochées</button><button type="button" class="b" data-x>Fermer</button><button class="b p">Ajouter les cochées</button></div></form>`);
  const ch=()=>l.filter((o,i)=>$('#ra'+i,g).checked);$('[data-x]',g).onclick=()=>g.close();
  $('form',g).onsubmit=e=>{e.preventDefault();const c=ch();g.close();if(c.length){ranger('o',c);toast(pl(c.length,'opération ajoutée','opérations ajoutées'))}};
  $('[data-i]',g).onclick=()=>{const c=ch();g.close();majD(d=>{for(const o of c){const r=d.recurrents.find(r=>o.id.startsWith('r'+r.id));(r.passes??=[]).push(o.id)}});toast(pl(c.length,'opération ignorée','opérations ignorées'))}},
budgetPlus(){return A.budget('')},
budget(id){const b=id&&chercher('budget',id);const x=form('budget:'+(id||''),b?'Modifier le poste':'Ajouter un poste au budget',[['sens','Type','radio',{opt:[['d','Charge'],['r','Ressource']]}],['cat','Catégorie','select',{opt:[...CATD,...CATR],m:1}],['libelle','Précision','text',{m:1}],['montant','Montant','argent',{req:1,m:1}],['freq','Fréquence','select',{opt:Object.entries(FREQ).map(([k,v])=>[k,v[0]]),m:1}]],b||{sens:'d',freq:'mois'},v=>{if(!(v.montant>0))return'Le montant doit être supérieur à zéro.';liste('budget',id,v)},b&&(()=>retirer('budget',id)));
  const f=x.f,aj=()=>{const l=f.elements.sens.value==='r'?CATR:CATD,c=f.elements.cat,av=c.value;c.innerHTML=rendu(l.map(k=>opt(k,k,av)))};f.addEventListener('change',e=>{if(e.target.name==='sens')aj()});aj();const p=x.poser;x.poser=v=>{p({sens:v.sens});aj();p(v)};return x},
bien(id){const b=id&&chercher('biens',id);return form('bien:'+(id||''),b?'Modifier le bien':'Ajouter un bien',[['cat','Nature','select',{opt:Object.entries(BIENS),m:1}],['valeur','Valeur estimée','argent',{req:1,m:1}],['libelle','Description','text',{req:1}],['date',"Date de l'estimation",'date',{req:1,m:1}],['notes','Précisions','textarea',{aide:"Adresse, état, qui l'a estimé, où il se trouve"}],['sorti','Vendu, donné ou perdu : ne plus compter ce bien','check'],['pj','Photos et documents','pj']],b||{cat:'immo',date:auj()},v=>liste('biens',id,v),b&&(()=>retirer('biens',id)))},
dette(id){const b=id&&chercher('dettes',id);return form('dette:'+(id||''),b?'Modifier la dette':'Ajouter une dette',[['libelle','Description','text',{req:1}],['creancier','Créancier','text',{m:1}],['restant','Reste dû','argent',{req:1,m:1}],['mensualite','Mensualité','argent',{m:1}],['fin','Fin prévue','date',{m:1}]],b||{},v=>liste('dettes',id,v),b&&(()=>retirer('dettes',id)))},
droit(id){const b=id&&chercher('droits',id);return form('droit:'+(id||''),b?'Modifier':'Ajouter un droit ou un contrat',[['type','Nature','select',{opt:DROITS,m:1}],['organisme','Organisme','text',{m:1}],['numero','N° de dossier ou de contrat','text',{m:1}],['fin','Valable jusqu\'au','date',{m:1}],['rappel','Me prévenir avant la fin','select',{opt:[['1','1 mois avant'],['2','2 mois avant'],['3','3 mois avant'],['6','6 mois avant']]}],['notes','Notes','textarea']],b?{...b,rappel:String(b.rappel??2)}:{type:'APA',rappel:'2'},v=>liste('droits',id,{...v,rappel:+v.rappel}),b&&(()=>retirer('droits',id)))},
ech(id){const b=id&&chercher('echeances',id);return form('ech:'+(id||''),b?"Modifier l'échéance":'Ajouter une échéance',[['titre','Quoi','text',{req:1}],['date','Pour quand','date',{req:1}],['notes','Précisions','textarea']],b||{},v=>liste('echeances',id,v),b&&(()=>retirer('echeances',id)))},
echFait(k){const av=D().faits[k];majD(d=>{if(av)delete d.faits[k];else d.faits[k]=auj()});toast(av?'Remise à faire':'Marquée comme faite','Annuler',()=>majD(d=>{if(av)d.faits[k]=av;else delete d.faits[k]}))},
ics(){const T=s=>s.replace(/[\\;,]/g,'\\$&').replace(/\n/g,'\\n'),l=echeances().filter(e=>!e.fait&&e.date>=auj());if(!l.length)return toast('Aucune échéance à venir');
  enregistrerFichier('echeances-tutelle.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ma tutelle//FR',...l.flatMap(e=>{const f=dt(e.date);f.setDate(f.getDate()+1);return['BEGIN:VEVENT',`UID:${e.k}-${cour}@ma-tutelle`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART;VALUE=DATE:${e.date.replace(/-/g,'')}`,`DTEND;VALUE=DATE:${iso(f).replace(/-/g,'')}`,`SUMMARY:${T('Tutelle : '+e.titre)}`,...(e.detail?[`DESCRIPTION:${T(e.detail)}`]:[]),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Rappel','TRIGGER:-P14D','END:VALARM','END:VEVENT']}),'END:VCALENDAR'].join('\r\n'))},
req(id,pre){const q=id&&chercher('requetes',id);return form('req:'+(id||''),q?'Requête':'Préparer une requête',[['objet',"Ce que vous demandez au juge",'text',{req:1}],['montant','Montant, si utile','argent',{m:1}],['statut','Où en est-elle ?','select',{opt:Object.entries(STATUTS).map(([k,v])=>[k,v[0]]),m:1}],['motif','Pourquoi, dans son intérêt','textarea',{aide:'Besoin, prix, solutions comparées, effet sur son budget.'}],['avis',"L'avis de la personne protégée",'text',{aide:"Si elle peut l'exprimer"}],['pieces','Pièces à joindre','textarea',{aide:'Une par ligne'}],['depot','Déposée le','date',{m:1}],['ordonnance',"Référence de l'ordonnance",'text',{m:1}],['pj','Lettre signée, ordonnance, devis','pj']],q||{statut:'brouillon',pieces:"Copie du jugement\nDernier relevé de compte",...pre},v=>{if(v.statut!=='brouillon'&&!v.depot)return'Indiquez la date de dépôt.';liste('requetes',id,q?v:{...v,d:auj()},'Requête enregistrée')},q&&(()=>retirer('requetes',id)))},
reqActe(i){const a=ACTES[i],p={9:"Avis de valeur ou projet de bail\nAvis médical si entrée en établissement\nJustificatif de l'accueil prévu",10:"Deux avis de valeur de professionnels\nTitre de propriété\nOffre d'achat",11:'Dernier relevé des comptes\nConditions de la nouvelle banque',14:'Offre de crédit\nBudget prévisionnel',15:'Devis\nBudget prévisionnel'}[i];return A.req('',{objet:a[1].charAt(0).toLowerCase()+a[1].slice(1)+(a[3].startsWith('art')?` (${a[3]} du code civil)`:` (${a[3]})`),pieces:'Copie du jugement\n'+(p||'Justificatifs')})},
jour(id){const j=id&&journal().find(x=>x.id===id);return form('jour:'+(id||''),j?'Modifier la note':'Ajouter une note',[['type','Nature','select',{opt:['Visite','Appel','Rendez-vous','Démarche','Courrier','Santé','Incident','Autre'],m:1}],['d','Date','date',{req:1,m:1}],['qui','Avec qui','text'],['texte','Ce qui a été fait ou dit','textarea',{req:1}],['pj','Pièces jointes','pj']],j||{type:'Visite',d:auj()},v=>{ranger('j',[{id:j?.id||uid(),...v}]);toast('Note enregistrée')},j&&(()=>{const did=cour;ranger('j',[],[id]);toast('Note supprimée','Annuler',()=>{cour=did;ranger('j',[j])})}))},
contact(id){const c=id&&chercher('contacts',id);return form('contact:'+(id||''),c?'Modifier le contact':'Ajouter un contact',[['nom','Nom','text',{req:1}],['role','Rôle','text',{aide:'Greffe, conseiller bancaire, médecin, fille...'}],['tel','Téléphone','tel',{m:1}],['email','E-mail','email',{m:1}],['notes','Notes','textarea']],c||{},v=>liste('contacts',id,v),c&&(()=>retirer('contacts',id)))},
doc(cle){const[k,p]=cle.split(':'),d=D();manque=new Set();const bl=MODELES[k].f(d,{an:p||ui.an,id:p}),nom=sansAcc(`${MODELES[k].n}${MODELES[k].an?' '+(p||ui.an):''} ${d.nom||''}`).trim().replace(/[^a-z0-9]+/g,'-')+'.docx';
  const g=dialogue(h`<div class="in"><div class="nopr"><h2>${MODELES[k].n}</h2>${manque.size?h`<p class="note w">À compléter dans le dossier ou dans Word : ${[...manque].join(', ')}.</p>`:''}<div class="btns" style="margin-bottom:18px"><button class="b p" data-w>Télécharger en Word</button>${dansClaude?'':h`<button class="b" data-p>Imprimer ou PDF</button>`}<button class="b" data-x>Fermer</button></div></div>${papier(bl)}</div>`,1);
  $('[data-w]',g).onclick=()=>enregistrerFichier(nom,docx(bl,`${MODELES[k].n} - ${nomP(d)}`));$('[data-x]',g).onclick=()=>g.close();const i=$('[data-p]',g);if(i)i.onclick=()=>print()},
csvOut(){const n=Object.fromEntries(D().comptes.map(c=>[c.id,c.nom])),q=s=>{s=String(s??'');if(/^[=+\-@\t]/.test(s)&&!/^-?\d+(,\d+)?$/.test(s))s="'"+s;return/[;"\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s},l=ops().filter(o=>o.d.startsWith(ui.an)).reverse();if(!l.length)return toast(`Aucune opération en ${ui.an}`);
  enregistrerFichier(`operations-${ui.an}.csv`,'\ufeff'+[['Date','Libellé','Catégorie','Compte','Vers','Recette','Dépense','Virement','Justificatif','Note'],...l.map(o=>[fcourt(o.d),o.l,o.cat,n[o.c],n[o.vers],...['r','d','v'].map(s=>o.s===s?(o.m/100).toFixed(2).replace('.',','):''),o.pj?.length?'oui':'non',o.note])].map(r=>r.map(q).join(';')).join('\r\n'))},
csv(){importer()},
majChercher(){majFaire('chercher')},majFichier(){majFaire('fichier')},majRedemarrer(){majFaire('redemarrer')},majRevenir(){majFaire('revenir')},
sauver(){sauver()},restaurer(){$('#fic-restaurer').click()}
};
function fiche(d){
  const m=d?.mesure||{},t=d?.tuteur||dossiers()[0]?.tuteur||{};
  const v0=d?{...d,...Object.fromEntries(Object.entries(m).map(([k,v])=>['m_'+k,v])),...Object.fromEntries(Object.entries(t).map(([k,v])=>['t_'+k,v]))}:{m_type:'majeur',m_duree:5,m_depuis:+auj().slice(0,4),couleur:['','rose','bleu','vert','orange'][dossiers().length%5],...Object.fromEntries(Object.entries(t).filter(([k])=>k!=='lien').map(([k,v])=>['t_'+k,v]))};
  return form(d?'fiche':'dossierPlus',d?'Modifier la fiche':'Nouveau dossier',[['prenom','Prénom','text',{req:1,m:1}],['nom','Nom','text',{req:1,m:1}],['naissance','Date de naissance','date',{m:1}],['lieu','Lieu de naissance','text',{m:1}],['adresse','Adresse','text'],['logement','Lieu de vie','select',{opt:['','Domicile, propriétaire','Domicile, locataire','Chez un proche','EHPAD','Foyer ou résidence','Hôpital','Autre'],m:1}],['tel','Téléphone','tel',{m:1}],['secu','N° de sécurité sociale','text',{m:1,aide:'Facultatif, repris dans les lettres'}],['couleur','Couleur du dossier','select',{opt:[['','Jaune'],['rose','Rose'],['bleu','Bleu'],['vert','Vert'],['orange','Orange']],m:1}],['situation','Situation actuelle','textarea',{aide:'Autonomie, entourage, aides en place. Repris dans les rapports au juge.'}],
  ['x1','La mesure','titre'],['m_type','Type','select',{opt:[['majeur',"Tutelle d'un majeur"],['mineur',"Tutelle d'un mineur"]],m:1}],['m_jugement',"Date du jugement d'ouverture",'date',{m:1}],['m_renouv','Dernier renouvellement','date',{m:1}],['m_duree','Durée, en années','number',{m:1}],['m_tribunal','Tribunal','text',{m:1,aide:'Exemple : Tribunal judiciaire de Lyon'}],['m_rg','N° de dossier (RG)','text',{m:1}],['m_subroge','Subrogé tuteur, s\'il y en a un','text',{m:1}],['m_depuis','Suivre les comptes à partir de l\'année','number',{m:1}],['m_dispense','Le juge a dispensé de compte de gestion','check'],
  ['x2','Vous, le tuteur','titre'],['t_nom','Prénom et nom','text',{m:1}],['t_lien','Lien avec la personne','text',{m:1}],['t_adresse','Adresse','text'],['t_tel','Téléphone','tel',{m:1}],['t_email','E-mail','email',{m:1}]],v0,v=>{
    if(v.naissance>auj())return'La date de naissance est dans le futur.';if(v.m_duree!=null&&(v.m_duree<1||v.m_duree>20))return'La durée doit être comprise entre 1 et 20 ans.';if(v.m_renouv&&v.m_renouv<v.m_jugement)return"Le renouvellement ne peut pas précéder le jugement d'ouverture.";
    const n=d?copie(D()):{...vierge(),id:uid()};for(const k in v){if(k.startsWith('m_'))n.mesure[k.slice(2)]=v[k];else if(k.startsWith('t_'))n.tuteur[k.slice(2)]=v[k];else if(!k.startsWith('x'))n[k]=v[k]}
    cour=n.id;memo.set('cour',cour);ecrire('d-'+n.id,n);if(!d)location.hash='accueil';rendre();toast(d?'Fiche enregistrée':'Dossier créé')});
}
const vierge=()=>({kind:'core',nom:'',prenom:'',mesure:{},tuteur:{},sante:{},comptes:[],biens:[],dettes:[],budget:[],recurrents:[],echeances:[],faits:{},droits:[],requetes:[],contacts:[]});

/* --- Import de relevé CSV --- */
function lireCSV(t){t=t.replace(/^\ufeff/,'');const l1=t.split(/\r?\n/).slice(0,12).join('\n'),sep=[';','\t',','].sort((a,b)=>l1.split(b).length-l1.split(a).length)[0],R=[];let r=[],c='',g=false;
  for(let i=0;i<t.length;i++){const x=t[i];if(g){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else g=false}else c+=x}else if(x==='"'&&!c.trim())g=true,c='';else if(x===sep){r.push(c.trim());c=''}else if(x==='\n'){r.push(c.trim());R.push(r);r=[];c=''}else if(x!=='\r')c+=x}
  r.push(c.trim());R.push(r);return R.filter(r=>r.some(Boolean))}
const lireDate=s=>{let m=/^(\d{4})-(\d\d)-(\d\d)/.exec(s);if(m)m=[0,m[3],m[2],m[1]];else m=/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/.exec(s);if(!m)return'';const a=m[3].length===2?'20'+m[3]:m[3],r=`${a}-${String(m[2]).padStart(2,'0')}-${String(m[1]).padStart(2,'0')}`;return iso(dt(r))===r?r:''};
function colonnes(R){ // repère la ligne d'en-tête et les colonnes utiles
  const n=Math.max(...R.map(r=>r.length));let e=R.findIndex(r=>r.some(c=>/^date/i.test(c))&&r.some(c=>/montant|d[ée]bit|cr[ée]dit|libell/i.test(c)));
  const t=e<0?[]:R[e],ix=re=>t.findIndex(c=>re.test(c)),data=R.slice(e+1);
  let date=ix(/^date/i),lib=ix(/libell|description|intitul|nature|op[ée]ration/i),deb=ix(/d[ée]bit/i),cre=ix(/cr[ée]dit/i),mon=ix(/montant|amount/i);
  if(lib===date)lib=t.findIndex((c,i)=>i!==date&&/libell|description|intitul|nature/i.test(c));
  if(e<0){const ok=(i,f)=>data.slice(0,30).filter(r=>f(r[i]||'')).length;const cols=[...Array(n).keys()];date=cols.find(i=>ok(i,c=>lireDate(c))>data.slice(0,30).length/2)??-1;mon=cols.find(i=>i!==date&&ok(i,c=>!Number.isNaN(cents(c)))>data.slice(0,30).length/2)??-1;lib=cols.filter(i=>i!==date&&i!==mon).sort((a,b)=>somme(data,r=>(r[b]||'').length)-somme(data,r=>(r[a]||'').length))[0]??-1}
  return{data,noms:[...Array(n).keys()].map(i=>t[i]||`Colonne ${i+1}`),date,lib,deb,cre,mon:deb>=0&&cre>=0?-1:mon}
}
function importer(){
  const d=D();if(!d.comptes.length){toast("Ajoutez d'abord un compte bancaire");return A.compte()}
  const g=dialogue(h`<div class="in"><h2>Importer un relevé</h2><p>Sur le site de la banque, exportez les opérations au format CSV, puis choisissez le fichier. Rien n'est enregistré avant votre validation.</p><div class="champs"><label class="m" for="im-c">Compte<select id="im-c">${d.comptes.filter(c=>!c.clos).map(c=>opt(c.id,c.nom,ui.cpt))}</select></label><label class="m" for="im-f">Fichier CSV<input type="file" id="im-f" accept=".csv,.txt,text/csv"></label></div><div id="im-r"></div><p class="err" hidden role="alert"></p><div class="pied"><button class="b" data-x>Annuler</button><button class="b p" data-o disabled>Importer</button></div></div>`,1);
  let K=null,prets=[];const err=t=>{const z=$('.err',g);z.textContent=t;z.hidden=!t};
  const calc=()=>{if(!K)return;const cid=$('#im-c',g).value,c=chercher('comptes',cid),vus={};for(const o of ops().filter(o=>o.c===cid||o.vers===cid)){const k=o.d+effet(o,cid);vus[k]=(vus[k]||0)+1}
    let rate=0,avant=0,dbl=0;prets=[];
    for(const r of K.data){const j=lireDate(r[K.date]||'');let m=K.mon>=0?cents(r[K.mon]):(()=>{const x=cents(r[K.deb]),y=cents(r[K.cre]);return Number.isNaN(x)&&Number.isNaN(y)?NaN:(y?Math.abs(y):0)-(x?Math.abs(x):0)})();
      if(!j||!m){rate++;continue}if(j<c.dateInit){avant++;continue}const k=j+m;if(vus[k]>0){vus[k]--;dbl++;continue}
      const s=m>0?'r':'d',l=(r[K.lib]||'Opération').replace(/\s+/g,' ').slice(0,140);prets.push({id:uid(),d:j,l,m:Math.abs(m),s,c:cid,vers:'',cat:deviner(l,s),pj:[]})}
    const S1=(n,t,v,vide)=>h`<label class="m" for="im-${n}">${t}<select id="im-${n}" data-k="${n}">${vide?opt('-1','Aucune',String(v)):''}${K.noms.map((x,i)=>opt(String(i),x,String(v)))}</select></label>`;
    $('#im-r',g).innerHTML=rendu(h`<div class="champs" style="margin-top:14px">${S1('date','Colonne date',K.date)}${S1('lib','Colonne libellé',K.lib)}${S1('mon','Colonne montant',K.mon,1)}${S1('deb','ou débit',K.deb,1)}${S1('cre','et crédit',K.cre,1)}</div><p style="margin-top:16px"><b>${pl(prets.length,'opération à importer','opérations à importer')}</b>${dbl?`, ${pl(dbl,'déjà présente ignorée','déjà présentes ignorées')}`:''}${avant?`, ${avant} avant le début du suivi`:''}${rate?`, ${pl(rate,'ligne illisible','lignes illisibles')}`:''}.</p><div class="scroll" style="max-height:300px;overflow:auto"><table class="lignes">${prets.slice(0,100).map((o,i)=>h`<tr><td>${fcourt(o.d)}</td><td>${o.l}<br><select data-c="${i}" id="im-cat${i}" aria-label="Catégorie de ${o.l}">${(o.s==='r'?CATR:CATD).map(x=>opt(x,x,o.cat))}</select></td><td class="n ${o.s==='r'?'plus':''}">${o.s==='r'?'+':'-'} ${eur(o.m)}</td></tr>`)}</table></div>${prets.length>100?h`<p><small>Les 100 premières sont affichées, toutes seront importées.</small></p>`:''}`);
    $('[data-o]',g).disabled=!prets.length};
  g.addEventListener('change',async e=>{const x=e.target;if(x.id==='im-f'&&x.files[0]){err('');const b=await x.files[0].arrayBuffer();let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{t=new TextDecoder('windows-1252').decode(b)}const R=lireCSV(t);if(R.length<1||Math.max(...R.map(r=>r.length))<2)return err("Ce fichier n'a pas l'air d'être un CSV de banque.");K=colonnes(R);calc()}
    else if(x.dataset.k){K[x.dataset.k]=+x.value;if(x.dataset.k==='mon'&&K.mon>=0)K.deb=K.cre=-1;if((x.dataset.k==='deb'||x.dataset.k==='cre')&&+x.value>=0)K.mon=-1;calc()}else if(x.dataset.c)prets[x.dataset.c].cat=x.value;else if(x.id==='im-c')calc()});
  $('[data-x]',g).onclick=()=>g.close();
  $('[data-o]',g).onclick=()=>{const l=prets;g.close();ui.an=l.map(o=>o.d).sort().at(-1).slice(0,4);ranger('o',l);toast(`${pl(l.length,'opération importée','opérations importées')}`,'Annuler',()=>ranger('o',[],l.map(o=>o.id)))};
}

/* --- Sauvegarde, chiffrée si un mot de passe est donné --- */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const cleDe=async(mdp,sel)=>crypto.subtle.deriveKey({name:'PBKDF2',salt:sel,iterations:310000,hash:'SHA-256'},await crypto.subtle.importKey('raw',new TextEncoder().encode(mdp),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
function sauver(){
  const g=dialogue(h`<form><h2>Télécharger une sauvegarde</h2><div class="champs"><label class="ck" for="sv-pj"><input type="checkbox" id="sv-pj" checked><span>Inclure les pièces jointes</span></label><label for="sv-m">Mot de passe<small>Conseillé, car le fichier contient des données de santé et d'argent. Sans lui, le fichier sera irrécupérable : notez-le.</small><input id="sv-m" type="password" autocomplete="new-password"></label></div><p class="err" hidden></p><div class="pied"><button type="button" class="b" data-x>Annuler</button><button class="b p">Préparer le fichier</button></div></form>`);
  let pret=null;$('[data-x]',g).onclick=()=>g.close();
  $('form',g).onsubmit=async e=>{e.preventDefault();const b=$('.p',g);
    if(!pret){b.disabled=true;b.textContent='Préparation...';try{const fichiers={};let perdu=0;if($('#sv-pj',g).checked)for(const p of pieces([...mem.values()]))try{const x=await S.fget(p.id);if(!x)throw 0;fichiers[p.id]={type:p.type,b:b64(new Uint8Array(await x.arrayBuffer()))}}catch{perdu++}
      let o={format:'ma-tutelle',version:1,date:auj(),docs:Object.fromEntries(mem),fichiers};const m=$('#sv-m',g).value;
      if(m){const sel=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));o={format:'ma-tutelle-chiffre',version:1,date:auj(),sel:b64(sel),iv:b64(iv),d:b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await cleDe(m,sel),new TextEncoder().encode(JSON.stringify(o)))))}}
      pret=JSON.stringify(o);if(perdu){const z=$('.err',g);z.textContent=`${pl(perdu,'pièce jointe introuvable','pièces jointes introuvables')}, le reste est complet.`;z.hidden=false}}catch(x){const z=$('.err',g);z.textContent='La sauvegarde a échoué : '+(x?.message||x);z.hidden=false}b.disabled=false;b.textContent=pret?'Télécharger':'Réessayer';$('.champs',g).hidden=!!pret;return}
    if(await enregistrerFichier(`sauvegarde-tutelle-${auj()}.json`,pret)){memo.set('sauv',auj());g.close();rendre()}};
}
const pieces=docs=>docs.flatMap(d=>d.kind==='core'?[...d.biens,...d.requetes]:d.items||[]).flatMap(x=>x.pj||[]);
async function restaurer(fic){
  let o;try{o=JSON.parse(await fic.text())}catch{return toast("Ce fichier n'est pas une sauvegarde de Ma tutelle.")}
  if(o.format==='ma-tutelle-chiffre')return form(null,'Sauvegarde protégée',[['mdp','Mot de passe','password',{req:1}]],{},v=>{dechiffrer(o,v.mdp).then(poser,()=>toast('Mot de passe incorrect ou fichier abîmé.'))});
  poser(o);
}
const dechiffrer=async(o,m)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:de64(o.iv)},await cleDe(m,de64(o.sel)),de64(o.d))));
function poser(o){
  const E=Object.entries(o?.docs||{}).filter(([k,d])=>/^[doj]-[\w-]+$/.test(k)&&d&&(d.kind==='core'?k==='d-'+d.id&&d.mesure:Array.isArray(d.items))),c=E.filter(([,d])=>d.kind==='core');
  if(o?.format!=='ma-tutelle'||!c.length)return toast("Ce fichier n'est pas une sauvegarde de Ma tutelle.");
  const deja=c.filter(([k])=>mem.has(k)).length;
  confirmer('Restaurer cette sauvegarde ?',`Sauvegarde du ${fdate(o.date)} : ${c.map(([,d])=>nomP(d)).join(', ')}.${deja?` ${pl(deja,'dossier déjà présent sera remplacé','dossiers déjà présents seront remplacés')}.`:''}`,'Restaurer',async()=>{
    let txt=JSON.stringify(E),perdu=0;for(const[id,f]of Object.entries(o.fichiers||{}))try{if(!S.fput)throw 0;const n=await S.fput(new Blob([de64(f.b)],{type:f.type}));txt=txt.split(JSON.stringify(id)).join(JSON.stringify(n))}catch{perdu++}
    const ids=c.map(([,d])=>d.id);for(const k of[...mem.keys()])if(ids.some(i=>k.startsWith(`o-${i}-`)||k.startsWith(`j-${i}-`)))ecrire(k,null);
    for(const[k,d]of JSON.parse(txt))ecrire(k,{...(d.kind==='core'?vierge():{}),...d});cour=ids[0];memo.set('cour',cour);rendre();toast(perdu?`Restauré, sauf ${pl(perdu,'pièce jointe','pièces jointes')}`:'Sauvegarde restaurée')});
}

/* --- Dossier d'exemple, inventé --- */
function exemple(){
  const a=+auj().slice(0,4),j=(m,d,y=a)=>`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`,C='excc',V='exliv',deb=j(1,1,a-1);
  const rec=[['ret','Pension Carsat','r',128450,9,CATR[0]],['agi','Agirc-Arrco','r',41230,3,CATR[1]],['apa','APA département','r',31200,12,CATR[4]],['ehp','Résidence Les Tilleuls','d',188600,5,CATD[0]],['mut','Mutuelle','d',11840,6,CATD[7]],['tel','Abonnement téléphone','d',1499,15,CATD[3]]];
  const O=[];for(let y=a-1;y<=a;y++)for(let m=1;m<=12;m++){for(const[i,l,s,v,q,cat]of rec){const x=j(m,q,y);if(x<=auj())O.push({id:`r${i}${y}${String(m).padStart(2,'0')}`,d:x,l,m:v+(y<a&&i==='ehp'?-5400:0),s,c:C,cat,pj:[]})}
    const v=[[`Argent de poche remis en main propre`,'d',4000+(m%3)*1000,18,CATD[10]],...(m%2?[['Pharmacie du Marché','d',2140+m*95,21,CATD[6]]]:[]),...(m%4===2?[['Pédicure','d',3800,24,CATD[6]]]:[]),...(m===3?[['Vêtements de printemps','d',14290,14,CATD[11]]]:[]),...(m===10?[['Taxe foncière','d',98700,15,CATD[9]]]:[]),...(m===6?[['Remboursement CPAM','r',8640,20,CATR[8]]]:[]),...(m===12?[['Cadeaux de Noël des petits-enfants','d',12000,10,CATD[12]]]:[]),...(m===4||m===11?[['Loyer du garage','r',36000,8,CATR[6]]]:[])];
    v.forEach(([l,s,mt,q,cat],i)=>{const x=j(m,q,y);if(x<=auj())O.push({id:`ex${y}${m}${i}`,d:x,l,m:mt,s,c:C,vers:'',cat,pj:[]})});if(m%3===0&&j(m,27,y)<=auj())O.push({id:`exv${y}${m}`,d:j(m,27,y),l:"Virement depuis l'épargne",m:60000,s:'v',c:V,vers:C,cat:'Virement interne',pj:[]})}
  const d={...vierge(),id:'exemple',exemple:true,couleur:'',prenom:'Jeanne',nom:'Exemple',naissance:'1941-05-14',lieu:'Annonay',adresse:'Résidence Les Tilleuls, 12 allée du Parc, 07100 Annonay',logement:'EHPAD',situation:"Vit en EHPAD depuis 2 ans. Marche avec un déambulateur, a besoin d'aide pour la toilette. Reconnaît ses proches et exprime ses choix du quotidien.",
    mesure:{type:'majeur',jugement:j(9,18,a-4),duree:5,tribunal:"Tribunal judiciaire de Privas",rg:'22/A/00000',subroge:'Paul Exemple',depuis:a-1},tuteur:{nom:'Claire Exemple',lien:'Fille',adresse:'3 rue des Écoles, 07100 Annonay',tel:'04 00 00 00 00',email:'claire@example.com'},sante:{medecin:'Dr Martin, Annonay',mutuelle:'Mutuelle du Vivarais',confiance:'Paul Exemple, son fils',directives:'Rédigées, copie au dossier de la résidence',souhaits:'Garder ses photos dans sa chambre, écouter la radio le matin.'},
    comptes:[{id:C,nom:'Compte courant',banque:'Banque de la Place',fin4:'4821',dateInit:deb,soldeInit:214530,releves:[]},{id:V,nom:'Livret A',banque:'Banque de la Place',fin4:'0937',dateInit:deb,soldeInit:1486200,releves:[]}],
    biens:[{id:'b1',cat:'immo',libelle:'Maison, 8 chemin des Vignes, Annonay',valeur:16800000,date:j(3,2),notes:"Inoccupée depuis l'entrée en EHPAD",pj:[]},{id:'b2',cat:'placement',libelle:'Assurance-vie',valeur:2435000,date:j(1,1),pj:[]},{id:'b3',cat:'meuble',libelle:'Meubles anciens et bijoux',valeur:310000,date:j(3,2),pj:[]}],dettes:[{id:'dt1',libelle:'Crédit travaux toiture',creancier:'Banque de la Place',restant:318000,mensualite:null,fin:''}],
    budget:[['r',0,128450,'mois'],['r',1,41230,'mois'],['r',4,31200,'mois'],['r',6,72000,'an'],['d',0,188600,'mois'],['d',7,11840,'mois'],['d',10,5000,'mois'],['d',9,98700,'an'],['d',6,30000,'an'],['d',3,1499,'mois'],['d',11,12000,'an']].map(([sens,c,montant,freq],i)=>({id:'bu'+i,sens,cat:(sens==='r'?CATR:CATD)[c],montant,freq,libelle:''})),
    recurrents:rec.map(([id,libelle,sens,montant,q,cat])=>({id,libelle,sens,montant,cat,freq:'mois',compte:C,debut:j(1,q,a-1),fin:''})),
    droits:[{id:'dr1',type:'APA',organisme:"Département de l'Ardèche",fin:plusMois(auj(),4),rappel:2},{id:'dr2',type:'Assurance habitation',organisme:'Assurance de la maison vide',fin:plusMois(auj(),8),rappel:2},{id:'dr3',type:"Carte d'identité",fin:plusMois(auj(),20),rappel:6}],
    echeances:[{id:'e1',titre:'Réunion avec la résidence',date:plusMois(auj(),1),notes:"Projet d'accompagnement de l'année"}],faits:{['cg'+(a-2)]:j(6,12,a-1),['cg'+(a-1)]:auj()>j(6,10)?j(6,10):undefined},
    requetes:[{id:'q1',objet:'vendre la maison du 8 chemin des Vignes',montant:16800000,statut:'brouillon',d:auj(),motif:"La maison est vide et coûte environ 1 900 € par an en taxe et assurance. La vente permettrait de financer l'hébergement en résidence, dont le coût dépasse les ressources mensuelles.",avis:'elle souhaite garder ses photos et son fauteuil, et accepte la vente.',pieces:'Deux avis de valeur\nTitre de propriété\nAvis médical',pj:[]},{id:'q2',objet:'financer un fauteuil adapté par un retrait sur le livret',montant:142000,statut:'accordee',d:j(2,3,a-1),depot:j(2,5,a-1),ordonnance:"ordonnance du "+fcourt(j(3,20,a-1)),pj:[]}],
    contacts:[{id:'c1',nom:'Greffe des tutelles',role:'Tribunal judiciaire de Privas',tel:'04 00 00 00 01'},{id:'c2',nom:'Résidence Les Tilleuls',role:'Accueil et direction',tel:'04 00 00 00 02',email:'accueil@example.com'},{id:'c3',nom:'Mme Durand',role:'Conseillère bancaire',email:'durand@example.com'}]};
  for(const k in d.faits)if(!d.faits[k])delete d.faits[k];
  cour='exemple';memo.set('cour',cour);ecrire('d-exemple',d);
  const der=plusMois(auj(),-1).slice(0,7),fin=iso(new Date(+der.slice(0,4),+der.slice(5),0)),l=O.filter(o=>o.d<=fin);
  d.comptes[0].releves=[{id:'rv1',date:fin,solde:solde(d.comptes[0],fin,l)}];
  ranger('o',O);ranger('j',[{id:'jo1',d:plusMois(auj(),-1),type:'Visite',qui:'Jeanne',texte:"En forme, contente de l'atelier chant. Demande un pull plus chaud.",pj:[]},{id:'jo2',d:plusMois(auj(),-2),type:'Appel',qui:'la résidence',texte:'Point sur la chute sans gravité du 12. Kiné mis en place 2 fois par semaine.',pj:[]},{id:'jo3',d:plusMois(auj(),-3),type:'Démarche',qui:'le notaire',texte:'Premier avis de valeur pour la maison.',pj:[]}]);
  ecrire('d-exemple',d);
}

/* --- Événements et démarrage --- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&A[b.dataset.act])A[b.dataset.act](b.dataset.id||'')});
const vueMaj={q:()=>$('#ops').innerHTML=rendu(tabOps(filtrer(ops()))),aq:()=>$('#actes').innerHTML=rendu(tabActes()),jq:()=>rendre()};
document.addEventListener('input',e=>{const k=e.target.dataset?.ui;if(k&&e.target.type==='search'){ui[k]=e.target.value;ui.n=80;vueMaj[k]()}});
document.addEventListener('change',e=>{const x=e.target,k=x.dataset?.ui;if(x.id==='fic-restaurer'&&x.files[0]){restaurer(x.files[0]);x.value=''}else if(k&&x.type!=='search'){ui[k]=k==='faits'?!!x.value:x.value;ui.n=80;rendre()}});
for(const t of['pointerover','focusin'])document.addEventListener(t,e=>{const b=e.target.closest?.('[data-info]');if(b&&$('#info')){$('#info').textContent=b.dataset.info;$$('.graph .on').forEach(x=>x.classList.remove('on'));b.classList.add('on')}});
addEventListener('hashchange',rendre);
const hot=self.claude?.hot;
hot?.snapshot?.(()=>({ui:{...ui},cour,f:ouvert?.modif()?{cle:ouvert.cle,v:ouvert.lire()}:null}));
async function demarrer(h0){
  if(h0?.ui){Object.assign(ui,h0.ui);cour=h0.cour||cour}
  const lent=()=>{$('#attente').textContent="Vos dossiers mettent du temps à arriver. Vérifiez votre connexion, la page continue d'essayer."};
  try{S=dansClaude?await stockClaude(recevoir,lent):await stockLocal(recevoir)}catch(e){console.error(e)}
  if(!S&&dansClaude){$('#racine').innerHTML=rendu(h`<div class="vide"><h1>Enregistrement en ligne indisponible</h1><p>${erreur||"Connectez-vous à Claude puis rouvrez cette page pour retrouver vos dossiers."}</p><div class="btns"><button class="b p" id="local">Continuer sur cet appareil seulement</button></div></div>`);
    $('#local').onclick=async()=>{erreur='';mem.clear();try{S=await stockLocal(recevoir)}catch{S=temporaire()}rendre()};return}
  S??=temporaire();
  if(!mem.has('d-'+cour))cour=dossiers()[0]?.id;
  rendre();
  if(!S.temp)self.bureau?.pret?.().then(n=>{if(n)toast(`Ma tutelle est passée en version ${n.version}`,'Voir ce qui change',()=>location.hash=D()?'maj':'')});
  if(h0?.f&&D()){const[k,i]=h0.f.cle.split(':');A[k]?.(i||'')?.poser?.(h0.f.v)}
}
const temporaire=()=>({type:'local',temp:1,f:new Map(),put:async()=>{},del:async()=>{},async fput(b){const i=uid();this.f.set(i,b);return i},async fget(i){return this.f.get(i)},async fdel(i){this.f.delete(i)}});
/* Version de bureau : mises à jour */
const majFaire=async(a,v)=>{majEtat=await bureau.maj(a,v)||majEtat;if(ui.vue==='maj'||ui.vue==='accueil')rendre()};
if(self.bureau?.maj){bureau.surMaj(e=>{majEtat=e;if(ui.vue==='maj'||ui.vue==='accueil')rendre()});majFaire('etat');document.addEventListener('change',e=>{if(e.target.id==='maj-auto')majFaire('auto',e.target.checked)})}
hot?.ready?hot.ready(demarrer):demarrer(hot?.data);
