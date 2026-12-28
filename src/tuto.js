/* Démos guidées : une voix, un curseur et un projecteur sur les vrais écrans, avec un dossier inventé gardé en mémoire.
   Étape : t = texte dit et affiché, s = [rubrique, fenêtre ouverte], c = élément éclairé, clic = le curseur clique, f = ce que la démo remplit.
   Après avoir changé un texte, relancer voix.py : l'assemblage refuse une voix qui ne correspond plus. */
/*DEBUT-TUTOS*/
const TUTOS={
visite:{n:'Faire le tour du logiciel',a:'Les rubriques et à quoi elles servent',e:[
  {t:"Bienvenue. En une minute, on fait le tour du logiciel, avec un dossier inventé. Vos vrais dossiers ne bougent pas.",s:['accueil']},
  {t:"En haut à gauche, c'est la personne protégée. Cliquez ici pour passer d'un dossier à un autre.",s:['accueil'],c:'.etiq'},
  {t:"En dessous, les rubriques. Chacune s'occupe d'une seule chose.",s:['accueil'],c:'nav'},
  {t:"L'accueil vous dit quoi faire, le plus urgent en premier. Si vous ne savez pas par où commencer, c'est ici.",s:['accueil'],c:'main .deux>div:first-child section'},
  {t:"Dans Comptes, vous notez ce qui entre et ce qui sort. Les calculs se font tout seuls.",s:['comptes'],c:'main .tete'},
  {t:"Dans Échéances, vous trouvez les dates à ne pas rater, calculées à partir du jugement.",s:['echeances'],c:'main .liste>li'},
  {t:"Dans la rubrique Juge et actes, écrivez ce que vous voulez faire. Le logiciel vous dit si vous pouvez le faire seul.",s:['juge'],c:'main .filtres'},
  {t:"Dans Documents, le compte de gestion, l'inventaire et les lettres sont déjà remplis, prêts à relire et à imprimer.",s:['documents'],c:'.modeles button'},
  {t:"Vous êtes perdu ? Ce bouton rouvre les démos à tout moment.",s:['accueil'],c:'#aide'}]},
jugement:{n:'Créer un dossier avec le jugement',a:'Le logiciel lit le papier et remplit la fiche',bureau:1,e:[
  {t:"Pour commencer un dossier, le plus simple est de donner le jugement au logiciel. Cliquez sur Remplir avec un papier.",s:['accueil'],c:'main [data-act=papier]',clic:1},
  {t:"Choisissez le fichier du jugement, ou une photo du papier. Vous pouvez aussi le glisser dans ce cadre.",s:['accueil','papier'],c:'.depot',clic:1},
  {t:"Le logiciel lit le papier, sur votre ordinateur. Le jugement s'affiche à droite, pour comparer.",s:['accueil','jugementLu'],c:'.vu img'},
  {t:"À gauche, la fiche est déjà remplie. Les cases jaunes viennent du papier. Relisez-les une par une.",s:['accueil','jugementLu'],c:'label:has(#f-prenom)'},
  {t:"S'il manque quelque chose, c'est écrit ici. Vous complétez à la main.",s:['accueil','jugementLu'],c:'.avis'},
  {t:"Quand tout est bon, cliquez sur Enregistrer. Tant que vous ne cliquez pas, rien n'est gardé.",s:['accueil','jugementLu'],c:'dialog .pied .p',clic:1}]},
releve:{n:'Importer un relevé de banque',a:'Toutes les opérations du mois en une fois',bureau:1,e:[
  {t:"Pas besoin de taper chaque opération. Dans Comptes, cliquez sur Importer un relevé.",s:['comptes'],c:'main [data-act=csv]',clic:1},
  {t:"Choisissez le relevé téléchargé sur le site de la banque, ou une photo.",s:['comptes','importer'],c:'label:has(#im-f)',clic:1},
  {t:"Le logiciel lit chaque ligne et vérifie que le total tombe juste avec les soldes de la banque.",s:['comptes','releveLu'],c:'#im-r .note'},
  {t:"Il propose une catégorie pour chaque opération. Si elle est fausse, changez-la dans la liste.",s:['comptes','releveLu'],c:'#im-cat1',clic:1},
  {t:"Cliquez sur Importer. Les opérations déjà notées ne seront pas comptées deux fois.",s:['comptes','releveLu'],c:'dialog [data-o]',clic:1}]},
depense:{n:'Noter une dépense',a:'Et garder la facture avec',e:[
  {t:"Pour noter une dépense à la main, cliquez sur Ajouter une opération.",s:['comptes'],c:'main [data-act=op]',clic:1},
  {t:"Choisissez d'abord le type : une dépense, une recette, ou un virement entre deux de ses comptes.",s:['comptes','op'],c:'dialog .choix'},
  {t:"Écrivez le montant, puis la date.",s:['comptes','op'],c:'label:has(#f-m)',f:r=>taper('#f-m','24,80',r)},
  {t:"Dites ce que c'est. La catégorie se choisit toute seule.",s:['comptes','op'],c:'label:has(#f-l)',f:r=>taper('#f-l','Pharmacie du Marché',r)},
  {t:"Ajoutez ici la photo de la facture. C'est votre preuve si le juge la demande.",s:['comptes','op'],c:'label[for=f-pj]'},
  {t:"Cliquez sur Enregistrer. Le solde du compte se met à jour aussitôt.",s:['comptes','op'],c:'dialog .pied .p',clic:1}]},
compte:{n:'Préparer le compte de gestion',a:'Le document à remettre chaque année',e:[
  {t:"Chaque année, vous devez rendre un compte de gestion. Le logiciel le prépare avec vos opérations.",s:['documents'],c:'nav a[href="#documents"]'},
  {t:"Choisissez l'année en haut, puis cliquez sur Compte de gestion.",s:['documents'],c:'.modeles [data-id^="compte"]',clic:1},
  {t:"S'il manque une information, le logiciel vous le dit avant de continuer.",s:['documents','compte'],c:'dialog h2'},
  {t:"Relisez le document. Les recettes, les dépenses et les soldes sont déjà calculés.",s:['documents','compte'],c:'.papier'},
  {t:"Téléchargez le document, relisez-le, signez-le, et joignez les relevés de banque.",s:['documents','compte'],c:'dialog [data-w]',clic:1}]},
juge:{n:'Savoir si je peux le faire seul',a:'Et demander au juge quand il le faut',e:[
  {t:"Avant une décision importante, ouvrez la rubrique Juge et actes.",s:['juge'],c:'nav a[href="#juge"]'},
  {t:"Tapez avec vos mots, par exemple : vendre la maison.",s:['juge'],c:'#ui-aq',f:r=>taper('#ui-aq','vendre la maison',r)},
  {t:"La couleur donne la réponse : seul, avec l'accord du juge, ou interdit.",s:['juge'],c:'#actes li',f:()=>{const e=$('#ui-aq');if(e&&!e.value)taper('#ui-aq','vendre la maison',1)}},
  {t:"S'il faut l'accord du juge, cliquez sur Préparer la requête.",s:['juge'],c:'#actes [data-act=reqActe]',clic:1,f:()=>{const e=$('#ui-aq');if(e&&!e.value)taper('#ui-aq','vendre la maison',1)}},
  {t:"La demande est déjà commencée. Expliquez pourquoi c'est utile pour la personne, puis enregistrez.",s:['juge','requete'],c:'dialog .champs'},
  {t:"En cas de doute, demandez toujours au greffe avant d'agir.",s:['juge']}]},
patrimoine:{n:"Faire l'inventaire",a:'Les biens, les dettes, les meubles',e:[
  {t:"Dans Patrimoine, notez ce que la personne possède : maison, meubles de valeur, placements.",s:['patrimoine'],c:'main .deux section'},
  {t:"Cliquez sur Ajouter un bien, et indiquez sa valeur. Pour une dette, c'est le bouton d'à côté.",s:['patrimoine'],c:'main [data-act=bien]',clic:1},
  {t:"Les comptes bancaires sont repris tout seuls. L'inventaire pour le juge se prépare ici.",s:['patrimoine'],c:'main .tete [data-act=doc]',clic:1}]},
budget:{n:'Faire le budget',a:"Ce qui est prévu, comparé à ce qui est dépensé",e:[
  {t:"Le budget compare ce qui est prévu avec ce qui est vraiment dépensé.",s:['budget'],c:'main .tete'},
  {t:"Pour chaque charge ou ressource habituelle, cliquez sur Ajouter un poste.",s:['budget'],c:'main [data-act=budgetPlus]',clic:1},
  {t:"La barre se remplit au fil de l'année. Si ça va trop vite, le logiciel vous prévient.",s:['budget'],c:'main .lignes tbody tr'}]},
echeances:{n:'Suivre les échéances',a:'Les dates à ne pas rater',e:[
  {t:"Les dates légales se calculent toutes seules avec la date du jugement.",s:['echeances'],c:'main .liste'},
  {t:"Quand c'est terminé, cliquez sur Marquer comme fait.",s:['echeances'],c:'main .liste [data-act=echFait]',clic:1},
  {t:"Ce bouton met toutes les dates dans l'agenda de votre téléphone ou de votre ordinateur.",s:['echeances'],c:'main [data-act=ics]',clic:1}]},
suivi:{n:'Garder une trace des visites',a:'Visites, appels et contacts',e:[
  {t:"Après chaque visite ou appel important, cliquez sur Ajouter une note.",s:['suivi'],c:'main [data-act=jour]',clic:1},
  {t:"Deux phrases suffisent. Elles serviront pour le compte rendu de fin d'année.",s:['suivi'],c:'#jrn'},
  {t:"Gardez aussi les numéros utiles ici : le greffe, la banque, le médecin.",s:['suivi'],c:'main .deux section:last-child'}]},
sauver:{n:'Faire une sauvegarde',a:"Pour ne rien perdre si l'ordinateur tombe en panne",e:[
  {t:"Vos dossiers sont rangés sur cet appareil, et nulle part ailleurs. En cas de panne, seule une sauvegarde peut les ramener.",s:['donnees'],c:'main .deux section'},
  {t:"Une fois par mois, cliquez sur Télécharger une sauvegarde.",s:['donnees'],c:'main [data-act=sauver]',clic:1},
  {t:"Choisissez un mot de passe, et notez-le sur papier. Sans lui, le fichier ne s'ouvre plus.",s:['donnees','sauver'],c:'label[for=sv-m]'},
  {t:"Rangez le fichier ailleurs que sur cet ordinateur, par exemple sur une clé USB.",s:['donnees','sauver'],c:'dialog .pied .p'}]}
};
/*FIN-TUTOS*/
const PAGE_TUTO={accueil:'visite',personne:'jugement',comptes:'releve',budget:'budget',patrimoine:'patrimoine',echeances:'echeances',juge:'juge',suivi:'suivi',documents:'compte',donnees:'sauver'};
const tutoOk=k=>TUTOS[k]&&(!TUTOS[k].bureau||peutLire()),tutoDe=v=>{const k=PAGE_TUTO[v];return tutoOk(k)?k:v==='comptes'?'depense':null};

/* Papiers inventés, dessinés et lus comme des vrais */
function papierDemo(nom,lignes){
  const cv=document.createElement('canvas');cv.width=1000;cv.height=1300;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1000,1300);x.fillStyle='#16181f';const L=[];
  lignes.forEach((l,i)=>{const y=90+i*38,m=[];for(const[px,t,o={}]of l){x.font=`${o.g?'bold ':''}${o.z||21}px Arial`;let g=o.d?px-x.measureText(t).width:o.m?px-x.measureText(t).width/2:px;for(const w of t.split(' ')){const n=x.measureText(w).width;x.fillText(w,g,y);m.push({t:w,x:g,y:y-18,l:n,h:22});g+=n+x.measureText(' ').width}}
    if(m.length)L.push({m,c:y-7,h:22,p:0,t:m.map(z=>z.t).join(' ')})});
  return new Promise(ok=>cv.toBlob(b=>ok({p:{t:L.map(l=>l.t).join('\n'),lignes:L,conf:100,vues:[b]},fic:new File([b],nom,{type:'image/png'}),sur:true}),'image/png'))}
const jugementDemo=()=>papierDemo('jugement.png',[[[500,'TRIBUNAL JUDICIAIRE DE VALENCE',{g:1,m:1,z:26}]],[[500,'Juge des tutelles',{m:1}]],[],[[80,'N° RG 26/00123']],[],[[500,'JUGEMENT DU 3 NOVEMBRE 2026',{g:1,m:1,z:26}]],[],[[80,'Madame Lucette DEMO, née le 8 avril 1942 à Valence,']],[[80,'demeurant 5 rue des Marronniers, 26000 VALENCE']],[],[[80,'PAR CES MOTIFS',{g:1}]],[],[[80,'Ouvre une mesure de tutelle aux biens et à la personne']],[[80,'au profit de Madame Lucette DEMO ;']],[],[[80,'Fixe la durée de la mesure à 60 mois ;']],[],[[80,'Désigne Monsieur Marc DEMO, son fils, en qualité de tuteur ;']]]);
function releveDemo(){
  const m=plusMois(auj().slice(0,8)+'01',-1),j=n=>`${String(n).padStart(2,'0')}/${m.slice(5,7)}/${m.slice(0,4)}`,fin=fcourt(new Date(+m.slice(0,4),+m.slice(5,7),0).toLocaleDateString('sv')),E=c=>(c/100).toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+,)/g,' '),O=[[4,'CARTE PHARMACIE CENTRALE',-1840],[7,'PRLV EDF',-6215],[11,'CARTE COIFFEUR',-3200],[16,'VIR CPAM REMBOURSEMENT',1575],[22,'PRLV ASSURANCE HABITATION',-2890]];
  return papierDemo('releve.png',[[[80,'BANQUE DE LA PLACE',{g:1,z:28}]],[],[[80,'RELEVÉ DE COMPTE n° 000004821']],[],[[80,'Date',{g:1}],[250,'Opération',{g:1}],[760,'Débit',{g:1,d:1}],[920,'Crédit',{g:1,d:1}]],[[250,`Ancien solde au ${fcourt(plusJours(m,-1))}`],[920,'1 500,00',{d:1}]],...O.map(([d,l,v])=>[[80,j(d)],[250,l],[v<0?760:920,E(Math.abs(v)),{d:1}]]),[[250,`Nouveau solde au ${fin}`,{g:1}],[920,E(150000+somme(O,o=>o[2])),{d:1,g:1}]]])}
const FENETRES={papier:()=>A.papier(),importer:()=>A.csv(),op:()=>A.op(),compte:()=>A.doc('compte:'+ui.an),requete:()=>A.reqActe(10),sauver:()=>A.sauver(),
  jugementLu:async()=>remplir({...await jugementDemo(),type:'jugement'}),releveLu:async()=>remplir({...await releveDemo(),type:'releve'})};

/* --- Lecteur --- */
let demo=null; // tant qu'une démo tourne, les vrais dossiers sont mis de côté et rien n'est écrit
const pause=ms=>new Promise(r=>setTimeout(r,ms)),douce=()=>!matchMedia('(prefers-reduced-motion:reduce)').matches;
async function taper(s,v,vite){const e=$(s),d=demo,n=d?.n;if(!e)return;if(!vite&&douce())for(let i=1;i<v.length;i++){e.value=v.slice(0,i);await pause(55);if(demo!==d||d.n!==n||!e.isConnected)return}e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}
async function lancerDemo(k){
  if(demo||!TUTOS[k])return;if(!tutoOk(k))return A.papier();
  toutVider();for(let i=0;i<40&&(Object.keys(pend).length||Object.keys(occupe).length);i++)await pause(50);
  if(Object.keys(pend).length||Object.keys(occupe).length)return toast('Un enregistrement est en cours. Réessayez dans un instant.');
  const av={mem:new Map(mem),S,cour,ui:{...ui},hash:location.hash,memo:memo.get('cour')};
  demo={k,n:-1,av,scene:null,auto:true,son:memo.get('muet')!=='1',tour:0};$('#toast').hidden=true;
  S={type:av.S?.type||'local',put:async()=>{},del:async()=>{},fput:async()=>uid(),fget:async()=>null,fdel:async()=>{}};mem.clear();exemple();Object.assign(ui,{an:auj().slice(0,4),q:'',cpt:'',cat:'',mois:'',pj:'',jq:'',aq:'',av:'',faits:false,n:80});
  const g=document.createElement('dialog');g.className='guide';g.setAttribute('aria-label','Démo : '+TUTOS[k].n);
  g.innerHTML=rendu(h`<div class="trou"></div><svg class="souris" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2l14 11.5-6.3.8 3.6 6.9-2.9 1.5-3.6-7L5 20z"/></svg><div class="bulle"><p class="sous" id="g-n"></p><p id="g-t" aria-live="polite"></p><div class="avance"><i></i></div><div class="btns"><button type="button" class="b" data-g="prec">Précédent</button><button type="button" class="b p" data-g="suiv">Suivant</button><button type="button" class="b" data-g="pause"></button></div><div class="btns"><button type="button" class="lien" data-g="son"></button><button type="button" class="lien" data-g="fin">Quitter la démo</button></div></div>`);
  document.body.append(g);demo.g=g;
  g.addEventListener('click',e=>{const a=e.target.closest('[data-g]')?.dataset.g;if(a==='prec')etape(demo.n-1);if(a==='suiv')etape(demo.n+1);if(a==='fin')finirDemo();if(a==='pause'){demo.auto=!demo.auto;demo.auto?(demo.fini?etape(demo.n+1):parler()):taire();boutons()}if(a==='son'){demo.son=!demo.son;memo.set('muet',demo.son?'':'1');boutons();parler()}if(a==='autre'){const z=e.target.closest('[data-k]').dataset.k;finirDemo();lancerDemo(z)}});
  g.addEventListener('cancel',e=>{e.preventDefault();finirDemo()});g.addEventListener('keydown',e=>{if(e.key==='ArrowRight')etape(demo.n+1);if(e.key==='ArrowLeft')etape(demo.n-1)});
  await etape(0);
}
const boutons=()=>{const{g,auto,son,n,k}=demo,fin=n>=TUTOS[k].e.length;$('[data-g=pause]',g).textContent=auto?'Pause':'Reprendre';$('[data-g=son]',g).textContent=son?'Couper la voix':'Remettre la voix';$('[data-g=prec]',g).disabled=n<1;$('[data-g=pause]',g).hidden=fin;$('[data-g=son]',g).hidden=fin};
function fermerFenetres(){for(const x of $$('dialog[open]'))if(x!==demo?.g)x.close()}
async function etape(n){
  const d=demo;if(!d||n<0)return;const E=TUTOS[d.k].e,g=d.g,tour=++d.tour,perime=()=>demo!==d||d.tour!==tour;taire();d.fini=false;
  if(n>=E.length)return bilanDemo();
  const e=E[n],cle=e.s.join('/');d.n=n;boutons();$('#g-n',g).textContent=`${TUTOS[d.k].n}, ${n+1} sur ${E.length}`;$('#g-t',g).textContent=e.t;$('.avance i',g).style.width='0';g.classList.remove('clic');
  if(d.scene!==cle){ // change d'écran : ouvre la bonne rubrique et la bonne fenêtre, puis remet la démo devant
    g.classList.add('voile');papierEnCours=null;fermerFenetres();if(location.hash!=='#'+e.s[0]){history.replaceState(null,'','#'+e.s[0])}ui.aq='';rendre();if(e.s[1])await FENETRES[e.s[1]]();if(perime())return;d.scene=cle;
    for(let i=0;i<n;i++)if(E[i].s.join('/')===cle&&E[i].f)await E[i].f(true);
    if(g.open)g.close();g.showModal();g.classList.remove('voile');await pause(190);if(perime())return}
  $('[data-g=suiv]',g).focus({preventScroll:true});
  let c=null;for(const x of e.c?$$(e.c):[])if(!g.contains(x)&&x.getClientRects().length){c=x;break}
  if(c){const r=c.getBoundingClientRect();c.scrollIntoView({block:r.height>innerHeight*.6?'start':'center',inline:'nearest'})}else if(e.c)console.warn('Démo : introuvable',d.k,n+1,e.c);
  d.cible=c;placer();parler();
  if(e.f){await pause(douce()?500:0);if(!perime())await e.f(false)}
  if(e.clic&&!perime()){await pause(900);if(!perime())g.classList.add('clic')}
}
/* Projecteur, curseur et bulle : suivent l'élément, la bulle va là où il y a de la place */
function placer(){
  const d=demo;if(!d?.g.open)return;const{g,cible:c}=d,T=$('.trou',g),B=$('.bulle',g),M=$('.souris',g),W=innerWidth,H=innerHeight,b=B.getBoundingClientRect(),bw=b.width,bh=b.height,p=8;
  let r=c?.isConnected?c.getBoundingClientRect():null;
  if(!r||!r.width){T.style.cssText=`left:${W/2}px;top:${H/2}px;width:0;height:0`;M.style.opacity=0;B.style.left=(W-bw)/2+'px';B.style.top=(H-bh)/2+'px';return}
  const l=Math.max(4,r.left-p),t=Math.max(4,r.top-p),R=Math.min(W-4,r.right+p),bas=Math.min(H-4,r.bottom+p);
  T.style.cssText=`left:${l}px;top:${t}px;width:${Math.max(0,R-l)}px;height:${Math.max(0,bas-t)}px`;
  const cale=(v,m)=>Math.max(12,Math.min(v,m-12)),X=cale(l,W-bw),Y=cale(t,H-bh);
  const[x,y]=H-bas>bh+26?[X,bas+16]:t>bh+26?[X,t-bh-16]:W-R>bw+26?[R+16,Y]:l>bw+26?[l-bw-16,Y]:[W-bw-16,H-bh-16];
  B.style.left=x+'px';B.style.top=y+'px';M.style.opacity=1;M.style.left=Math.min(R-14,(l+R)/2+(R-l>300?-(R-l)*.2:0))+'px';M.style.top=Math.min(bas-10,(t+bas)/2)+'px';
}
addEventListener('resize',placer);
/* Voix enregistrée, sinon celle de l'ordinateur, sinon le temps de lire */
let son=null,minuteur=0;
function taire(){clearTimeout(minuteur);if(son){son.onended=null;son.pause();URL.revokeObjectURL(son.src);son=null}self.speechSynthesis?.cancel();const i=demo&&$('.avance i',demo.g);if(i){const w=getComputedStyle(i).width;i.style.transition='none';i.style.width=w}}
function parler(){
  taire();const d=demo,e=TUTOS[d.k].e[d.n];if(!e||!d.auto&&d.fini)return;const tour=d.tour,lire=1500+e.t.length*62,suite=()=>{if(demo!==d||d.tour!==tour)return;d.fini=true;if(d.auto)minuteur=setTimeout(()=>{if(demo===d&&d.tour===tour&&d.auto)etape(d.n+1)},1100)};
  const barre=ms=>{const i=$('.avance i',d.g);i.style.transition='none';i.style.width='0';i.offsetWidth;i.style.transition=`width ${ms}ms linear`;i.style.width='100%'};
  const muet=()=>{barre(lire);minuteur=setTimeout(suite,lire)};if(!d.son)return muet();
  const v=self.VOIX?.[`${d.k}-${d.n+1}`];
  const machine=()=>{const s=self.speechSynthesis,f=s?.getVoices().find(v=>/^fr[-_]FR/i.test(v.lang));if(!f)return muet();const u=new SpeechSynthesisUtterance(e.t);u.lang='fr-FR';u.voice=f;u.onend=suite;barre(lire);s.speak(u)};
  if(!v)return machine();
  son=new Audio(URL.createObjectURL(new Blob([de64(v)],{type:'audio/ogg'})));const s=son;s.onloadedmetadata=()=>{if(son===s)barre(s.duration*1000)};s.onended=suite;s.play().catch(()=>{if(son===s&&demo===d&&d.tour===tour)machine()});
}
function bilanDemo(){
  const d=demo,g=d.g,cles=Object.keys(TUTOS).filter(tutoOk),k=cles[(cles.indexOf(d.k)+1)%cles.length];memo.set('vu-'+d.k,'1');d.n=TUTOS[d.k].e.length;d.cible=null;
  g.classList.add('voile');fermerFenetres();d.scene=null;if(g.open)g.close();g.showModal();g.classList.remove('voile');boutons();
  $('#g-n',g).textContent=TUTOS[d.k].n;$('#g-t',g).textContent="C'est fini. À vous !";$('.avance i',g).style.width='100%';
  $('.bulle .btns',g).innerHTML=rendu(h`<button type="button" class="b p" data-g="fin">Retourner à mon travail</button><button type="button" class="b" data-g="autre" data-k="${k}">Démo suivante : ${TUTOS[k].n.toLowerCase()}</button>`);$$('.bulle .btns',g)[1].remove();placer();$('[data-g=fin]',g).focus();
}
function finirDemo(){
  const d=demo;if(!d)return;taire();fermerFenetres();d.g.close();d.g.remove();$('#toast').hidden=true;papierEnCours=null;ouvert=null;
  pend={};S=d.av.S;mem.clear();for(const[k,v]of d.av.mem)mem.set(k,v);cour=d.av.cour;for(const k in ui)delete ui[k];Object.assign(ui,d.av.ui);memo.set('cour',d.av.memo||'');demo=null;
  history.replaceState(null,'',d.av.hash||location.pathname+location.search);if(d.recu)recevoir(dernier,true);rendre();
}
A.demo=k=>lancerDemo(k);
A.aide=()=>{const g=dialogue(h`<div class="in"><h2>Aide et démos</h2><p>Chaque démo vous montre les gestes à l'écran, avec une voix qui explique. Elle utilise un dossier inventé : vos dossiers ne changent pas.</p><div class="modeles">${Object.entries(TUTOS).filter(([k])=>tutoOk(k)).map(([k,t])=>h`<button type="button" data-k="${k}"><b>${t.n}</b>${t.a}${memo.get('vu-'+k)?' (déjà vue)':''}</button>`)}</div><div class="pied"><button class="b" data-x>Fermer</button></div></div>`,1);
  g.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k){g.close();lancerDemo(k)}else if(e.target.closest('[data-x]'))g.close()})};
