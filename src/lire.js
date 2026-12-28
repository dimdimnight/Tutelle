/* Lecture automatique des papiers, entièrement sur l'ordinateur : texte du PDF, ou reconnaissance d'image,
   puis repérage du type de papier, des dates, des montants et des noms. Rien n'est enregistré sans validation. */
const lien=async n=>URL.createObjectURL(new Blob([await bureau.outil(n)],{type:'text/javascript'}));
const OUVRIER=`onmessage=async e=>{const{coeur,langue}=e.data;try{importScripts(coeur);const T=await TesseractCore({print(){},printErr(){}});
T.FS.writeFile('fra.traineddata',langue);const api=new T.TessBaseAPI();if(api.Init(null,'fra',1))throw Error('langue');api.SetVariable('user_defined_dpi','300');api.SetVariable('preserve_interword_spaces','1');
onmessage=({data:u})=>{try{T.FS.writeFile('/input',u);if(api.SetImageFile(1,0)===1)throw Error('image');api.SetPageSegMode(3);api.FindLines();const a=api.GetGradient?api.GetGradient():api.GetAngle();
if(Math.abs(a)>=.005&&Math.abs(a)<.3){api.SetImageFile(1,a)}api.Recognize(null);const tsv=api.GetTSVText(0);api.SetPageSegMode(11);api.Recognize(null);postMessage({tsv,tsv2:api.GetTSVText(0)})}catch(x){postMessage({err:String(x?.message||x)})}};postMessage({pret:1})}catch(x){postMessage({err:String(x?.message||x)})}}`;
async function lecteur(){ // reconnaissance de texte dans une image
  const gz=await bureau.outil('fra.traineddata.gz'),langue=new Uint8Array(await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const w=new Worker(URL.createObjectURL(new Blob([OUVRIER],{type:'text/javascript'})));
  const dire=(m,t)=>new Promise((ok,ko)=>{w.onmessage=({data})=>data.err?ko(Error(data.err)):ok(data);w.onerror=e=>ko(Error(e.message));w.postMessage(m,t||[])});
  await dire({coeur:await lien('tesseract.js'),langue});
  return{fin:()=>w.terminate(),async lire(cv){const b=new Uint8Array(await(await new Promise(ok=>cv.toBlob(ok,'image/png'))).arrayBuffer());
    const r=await dire(b,[b.buffer]),k=1000/cv.width,lus=t=>t.split('\n').map(l=>l.split('\t')).filter(c=>+c[0]===5&&c[11]?.trim()).map(c=>({g:c.slice(1,5).join(),t:c[11].trim(),x:+c[6]*k,y:+c[7]*k,l:+c[8]*k,h:+c[9]*k,c:+c[10]})).filter(m=>m.c>20||/\d/.test(m.t));
    const mots=lus(r.tsv),couvre=(a,b)=>Math.min(a.x+a.l,b.x+b.l)-Math.max(a.x,b.x)>1&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>Math.min(a.h,b.h)*.3,VRG=/\d[,.]\d{2}\b/;
    // Sens de lecture : d'un mot au suivant sur la même ligne, on doit aller vers la droite
    const v=[0,0,0,0];mots.forEach((m,i)=>{const a=mots[i-1];if(a?.g!==m.g)return;const dx=m.x+m.l/2-a.x-a.l/2,dy=m.y+m.h/2-a.y-a.h/2;v[Math.abs(dx)>=Math.abs(dy)?(dx>0?0:2):(dy>0?3:1)]++});const sens=v.indexOf(Math.max(...v));
    // Seconde lecture : ajoute les mots sautés, et reprend les montants dont la virgule a été perdue
    for(const m of lus(r.tsv2)){const i=mots.findIndex(x=>couvre(x,m));if(i<0){if(m.c>55&&/[\p{L}\d]/u.test(m.t))mots.push(m)}else if(VRG.test(m.t)&&!/[,.]/.test(mots[i].t)&&/^\d+$/.test(mots[i].t)&&mots[i].t.replace(/\D/g,'')===m.t.replace(/\D/g,''))mots[i]=m}
    return{mots,sens,conf:mots.length?somme(mots,m=>m.c*m.t.length)/somme(mots,m=>m.t.length):0}}};
}
function tourner(cv,q){const n=document.createElement('canvas');[n.width,n.height]=q%2?[cv.height,cv.width]:[cv.width,cv.height];const x=n.getContext('2d');x.translate(n.width/2,n.height/2);x.rotate(q*Math.PI/2);x.drawImage(cv,-cv.width/2,-cv.height/2);return n}
async function lireImage(oc,cv){ // photo couchée ou à l'envers : cherche le sens où le texte se lit, puis remet les lignes à l'horizontale
  let m=await oc.lire(cv),ici=cv;const bon=r=>r.conf*Math.min(1,r.mots.filter(m=>/^[\p{L}'-]{3,}$/u.test(m.t)).length/12);
  if(bon(m)<70)for(const q of[1,3,2]){const c=tourner(cv,q),r=await oc.lire(c);if(bon(r)>bon(m)+5){m=r;ici=c}if(bon(m)>82)break}
  if(m.sens&&m.mots.length>5){const c=tourner(ici,m.sens),r=await oc.lire(c);if(!r.sens&&bon(r)>bon(m)-15){m=r;ici=c}}
  m.vue=ici===cv?null:await new Promise(ok=>ici.toBlob(ok,'image/jpeg',.85));return m;
}
/* Regroupe les mots en lignes, de haut en bas */
function enLignes(mots){
  const L=[];for(const m of[...mots].sort((a,b)=>(a.y+a.h/2)-(b.y+b.h/2))){const c=m.y+m.h/2,l=L.findLast(l=>Math.abs(l.c-c)<Math.max(3,Math.min(l.h,m.h)*.55));if(l){l.m.push(m);l.c=(l.c*(l.m.length-1)+c)/l.m.length;l.h=Math.max(l.h,Math.min(m.h,l.h*1.6))}else L.push({c,h:m.h,m:[m]})}
  for(const l of L){l.m.sort((a,b)=>a.x-b.x);l.t=l.m.map(m=>m.t).join(' ')}
  return L.sort((a,b)=>a.c-b.c);
}
async function lirePapier(fic,dire){ // -> {t, lignes:[{t,m,h,c,p}], conf, vues:[blob]}
  const pages=[],vues=[];let oc=null,conf=100,doc=null;const ocr=async()=>oc??=(dire('Préparation du lecteur...'),await lecteur());
  try{
    if(fic.type==='application/pdf'||/\.pdf$/i.test(fic.name)){
      const P=await import(await lien('pdf.min.mjs'));P.GlobalWorkerOptions.workerPort??=new Worker(await lien('pdf.worker.min.mjs'),{type:'module'});
      try{doc=await P.getDocument({data:await fic.arrayBuffer(),isEvalSupported:false,useSystemFonts:true,verbosity:0}).promise}catch(e){throw Error(e.name==='PasswordException'?'Ce PDF est protégé par un mot de passe.':"Ce PDF est illisible ou abîmé.")}
      const n=Math.min(doc.numPages,30);
      for(let i=1;i<=n;i++){dire(`Lecture de la page ${i} sur ${n}...`);const pg=await doc.getPage(i),vp=pg.getViewport({scale:1}),k=1000/vp.width,mots=[];
        const peindre=async s=>{const v=pg.getViewport({scale:s}),cv=document.createElement('canvas');cv.width=v.width;cv.height=v.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:v}).promise;return cv};
        for(const it of(await pg.getTextContent()).items){if(!it.str?.trim())continue;const[x,y]=vp.convertToViewportPoint(it.transform[4],it.transform[5]),h=it.height||Math.abs(it.transform[3]),u=it.width/it.str.length;
          for(const r of it.str.matchAll(/\S+/g))mots.push({t:r[0],x:(x+r.index*u)*k,y:(y-h)*k,l:r[0].length*u*k,h:h*k})}
        if(i<=3)vues.push(await new Promise(async ok=>(await peindre(1.6)).toBlob(ok,'image/jpeg',.85)));
        if(somme(mots,m=>m.t.length)<40&&i<=8){const r=await lireImage(await ocr(),await peindre(Math.min(4.2,2600/vp.width)));conf=Math.min(conf,r.conf);if(r.vue&&i<=3)vues[i-1]=r.vue;pages.push(r.mots)}else pages.push(mots)}
    }else{
      let im;try{im=await createImageBitmap(fic)}catch{throw Error("Cette image n'est pas lisible ici. Utilisez une photo JPEG ou PNG, ou un PDF.")}
      const k=Math.min(3,Math.max(.2,2400/Math.max(im.width,im.height*.72))),cv=document.createElement('canvas');cv.width=im.width*k;cv.height=im.height*k;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.imageSmoothingQuality='high';x.drawImage(im,0,0,cv.width,cv.height);
      vues.push(fic);const o=await ocr();dire('Lecture du texte...');const r=await lireImage(o,cv);conf=r.conf;if(r.vue)vues[0]=r.vue;pages.push(r.mots)}
  }finally{oc?.fin();doc?.destroy()}
  const lignes=pages.flatMap((m,p)=>enLignes(m).map(l=>({...l,p})));
  return{t:lignes.map(l=>l.t).join('\n').normalize('NFC').replace(/[’‘`´]/g,"'"),lignes,conf,vues};
}

/* --- Comprendre --- */
const MOISN=['janvier','fevrier','mars','avril','mai','juin','juillet','aout','septembre','octobre','novembre','decembre'];
const RD='(?:\\d{1,2}\\s?[\\/.\\-]\\s?\\d{1,2}\\s?[\\/.\\-]\\s?\\d{2,4}|\\d{1,2}(?:er)?\\s+(?:'+MOISN.join('|')+')\\s+\\d{4})';
function uneDate(s){const t=sansAcc(s||''),m=/(\d{1,2})(?:er)?\s+([a-z]+)\s+(\d{4})/.exec(t);if(m&&MOISN.includes(m[2]))return lireDate(`${m[1]}/${MOISN.indexOf(m[2])+1}/${m[3]}`);return lireDate(t.replace(/\s/g,''))}
const trouver=(t,...rs)=>{const n=sansAcc(t);for(const r of rs){const m=r.exec(n);if(m)return{m,i:m.index,t:t.slice(m.index,m.index+m[0].length)}}};
const dateApres=(t,avant)=>{const x=trouver(t,new RegExp('(?:'+avant+')[^\\d\\n]{0,25}('+RD+')'));return x?uneDate(x.m[1]):''};
const dates=t=>[...sansAcc(t).matchAll(new RegExp(RD,'g'))].map(m=>uneDate(m[0])).filter(Boolean);
const Titre=s=>s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu,(_,a,b)=>a+b.toUpperCase()).replace(/(?<=\s)(?:(?:De|Du|Des|La|Le|Les|En|Sur|Et|Au|Aux)(?=\s)|[DL]'(?=\p{L}))/gu,m=>m.toLowerCase());
const joli=s=>{s=s.replace(/\s+/g,' ').replace(/^[\s,;:.*-]+|[\s,;:*-]+$/g,'');return s===s.toUpperCase()?Titre(s):s};
/* Montants d'une ligne, avec leur bord droit. « 2 310,45 » peut être en 2 mots : on recolle si l'écart est petit */
function montants(l){
  const r=[];for(let i=l.m.length-1;i>=0;i--){const mot=l.m[i],x=/^([+-]?)(€?)(\d[\d.]*)[,.](\d{2})(€|EUR)?([+-]?)$/i.exec(mot.t.replace(/[−–]/g,'-'));if(!x||/^(0[1-9]|[12]\d|3[01])\.(0[1-9]|1[0-2])$/.test(mot.t)&&i<4)continue;
    let ent=x[3].replace(/\./g,''),sg=x[1]||x[6],j=i,g=mot.x;
    while(ent.length%3===0&&j>0&&/^[+-]?\d{1,3}$/.test(l.m[j-1].t)&&g-(l.m[j-1].x+l.m[j-1].l)<mot.h*.75){j--;const y=l.m[j];sg||=/^[+-]/.exec(y.t)?.[0]||'';ent=y.t.replace(/\D/g,'')+ent;g=y.x}
    if(j>0&&/^[+-]$/.test(l.m[j-1].t)&&!sg)sg=l.m[--j].t;
    r.unshift({m:(+ent*100+ +x[4])*(sg==='-'?-1:1),sg,x:g,d:mot.x+mot.l,i:j,f:i});i=j}
  return r;
}
const TYPES={jugement:'Un jugement de tutelle',releve:'Un relevé de banque',facture:'Une facture ou un ticket',droit:'Un droit, un contrat, une carte',courrier:'Un autre courrier'};
function quelPapier(p){
  const n=sansAcc(p.t),c=(...r)=>r.filter(x=>x.test(n)).length,lig=p.lignes.filter(l=>/^\d{2}[\/. ]\d{2}/.test(l.t)&&montants(l).length).length;
  const s={jugement:2*c(/par ces motifs/,/(ouvre|place|prononce|maintient|renouvelle)[^.]{0,60}(tutelle|curatelle)/)+c(/jugement|ordonnance/,/juge des (tutelles|contentieux)/,/tribunal/,/\brg\b/,/greffier/,/design[a-z]+[^.]{0,120}(tuteur|tutrice)/),
    releve:2*c(/releve (de |du |d[' ])?(vos )?(compte|operation)|releve bancaire|extrait de compte/,/(ancien|nouveau|precedent) solde|solde (precedent|initial|final|crediteur|debiteur|au \d)/)+Math.min(3,lig/2),
    facture:2*c(/factur|ticket|quittance|avis d[' ]echeance|avis des sommes|avis d[' ]impot|avis de taxe|taxes? (fonciere|d[' ]habitation)s?|note d[' ]honoraires/,/net a payer|total ttc|montant (total )?(ttc|du|a payer|preleve|regle)|(reste|total|somme) (a|du)[a-z]* ?(payer|regler)?|reste a (votre )?charge/)+c(/\btva\b/,/\bttc\b/,/carte bancaire|cb |especes|cheque/,/\btotal\b/,/caisse|articles?\b|rendu|a bientot|votre visite|ticket/,/(^|\n)total\b.*\d[,.]\d{2}\b/),
    droit:2*c(/(droits?|valable|valide|accorde\w*|ouvert\w*|attribue\w*)[^.]{0,80}(jusqu|du \d.{0,30} au )/,/date d[' ]expir|expire le|(date de )?fin (de validite|de droits?|:)|date de fin|(contrat|droits?|carte)[^.]{0,60}(echeance|prend fin|se termine)/,/attestation d[' ]assurance|notification (de|d')|carte nationale/)+c(/allocataire|beneficiaire|adherent|assure/,/(attribu|accord|renouvel|ouvert)[a-z]*/,/droits|allocation|prestation|garantie/,/\b(apa|aah|pch|apl|mdph|ald)\b/,/contrat/)};
  const o=Object.entries(s).sort((a,b)=>b[1]-a[1]);return o[0][1]>=3?{type:o[0][0],sur:o[0][1]-o[1][1]>=1.5}:{type:'courrier',sur:false};
}
/* « Madame Odette BLANC épouse VERNIER » -> civilité, prénom, nom, nom de naissance */
const CIV="(?:Monsieur|Madame|Mademoiselle|MONSIEUR|MADAME|Mme\\.?|MME\\.?|Mr\\.?|M\\.)",NOMS="(?:\\s+(?:(?:de|du|des|la|le|DE|DU|DES|LA|LE)\\s+|d'|D')?\\p{Lu}[\\p{L}'-]*){1,6}";
function personne(s){
  const m=new RegExp(`^\\s*(${CIV})?(.*)$`,'su').exec(s.replace(/\s+/g,' ')),civ=m[1]?(/^(mada|mme|made)/i.test(m[1])?'Madame':'Monsieur'):'';let r=m[2].trim(),nn='';
  const u=/^(.*?)[\s,(]+(?:épouse|veuve|ép\.|vve|ÉPOUSE|EPOUSE|VEUVE|divorcée|née|né|NÉE|NÉ|NEE)\s+(.+)$/su.exec(r);let mari='';
  if(u){r=u[1];const b=u[2].trim().replace(/\)$/,'');if(/n[ée]e?\s/i.test(s.slice(s.indexOf(u[1])+u[1].length,s.lastIndexOf(u[2].slice(0,3)))))nn=b;else mari=b}
  const mots=r.split(/\s+/).filter(Boolean),MAJ=w=>w.length>1&&w===w.toUpperCase()&&/\p{L}/u.test(w);let nom=mots.filter(MAJ),pre=mots.filter(w=>!MAJ(w));
  if(!nom.length||!pre.length){pre=mots.slice(0,1);nom=mots.slice(1)}
  nom=joli(nom.join(' ')).replace(/^\p{L}/u,x=>x.toUpperCase());if(mari){nn=nom;nom=mari}
  return{civ,prenom:joli(pre.join(' ')).split(' ').slice(0,1).join(' '),nom:joli(nom),nn:joli(nn)};
}
const NB={six:6,douze:12,dix:10,quinze:15,vingt:20,'dix-huit':18,'vingt-quatre':24,trente:30,'trente-six':36,'quarante-huit':48,soixante:60,'cent vingt':120,'deux cent quarante':240,un:1,deux:2,trois:3,quatre:4,cinq:5};
/* Qui est nommé tuteur (ou subrogé tuteur) ? Essaie les tournures de la plus précise à la plus vague */
const UNE=`${CIV}${NOMS}(?:,?\\s*\\(?(?:épouse|veuve|ép\\.|EPOUSE|ÉPOUSE|VEUVE|née?|NÉE?)${NOMS}\\)?)?`;
function nommer(t,subroge,saufQui){
  const ORG="(?:l['’]\\s?|la\\s+|le\\s+)?((?:UDAF|ATI|ATMP|APAJH|(?i:union d[ée]partementale|association|service|centre|fondation|organisme))\\b[^,;()]{0,90}?)(?=\\s*[,;(]|\\s+(?i:en\\s+(?:sa\\s+)?qualit|comme|pour|aux\\s+fonctions|dont|sis|située?)\\b)",VERBE='(?i:d[ée]sign|nomm|confi|maint|renouvel|instit)\\p{L}*\\s+';
  const role=subroge?"(?i:(?:co-?)?subrog[ée]{1,2}e?s?[\\s-]+tut(?:eur|rice)s?)":"(?i:(?:co-?)?tut(?:eur|rice)s?)\\b",EN="(?i:en\\s+(?:sa\\s+)?qualit[ée]\\s+de|comme|(?:aux|dans\\s+(?:ses|les)|les|des)\\s+fonctions\\s+de)\\s+(?i:son\\s+|sa\\s+)?";
  const vide=n=>`((?:(?!${VERBE}|(?i:${subroge?'(?<!subrog[ée]e?[\\s-])\\btut(?:eur|rice)':'subrog'})).){0,${n}}?)`,sansCiv=n=>`((?:(?!${VERBE}|${CIV}\\s|(?i:${subroge?'(?<!subrog[ée]e?[\\s-])\\btut(?:eur|rice)':'subrog'})).){0,${n}}?)`;
  const QUI=`(${UNE})`,LIBRE='(\\p{Lu}[\\p{Ll}-]+(?:\\s+\\p{Lu}[\\p{L}\'-]*){1,4})',deux=`(?:\\s*,?\\s+(?i:et|ainsi que)\\s+${QUI})?`;
  const L=[
    [`${VERBE}(?:à\\s+)?${QUI}${deux}${sansCiv(320)}${EN}${role}`,1,2,3],
    [`${QUI}${deux}${sansCiv(220)}${EN}${role}`,1,2,3],
    [`${VERBE}(?:à\\s+)?${QUI}()${sansCiv(200)},\\s*${role}`,1,2,3],
    [`${VERBE}(?:à\\s+)?${QUI}${deux}(),?\\s+${role}`,1,2,3],
    [`${QUI}()(),?\\s+${role}`,1,2,3],
    [`${VERBE}(?i:comme|en\\s+(?:sa\\s+)?qualit[ée]\\s+de|aux\\s+fonctions\\s+de)\\s+${role}(?:(?!${CIV}\\s|;|${VERBE}|(?i:subrog)).){0,140}?${QUI}${deux}([^;.]{0,200})`,1,2,3],
    [`${VERBE}(?i:${subroge?'un\\s+|une\\s+|le\\s+|la\\s+':'un\\s+|une\\s+'})?${role}\\s*:?\\s+${QUI}()([^;.]{0,200})`,1,2,3],
    [`${QUI}()((?:\\s+\\p{L}+){0,3}?\\s+)(?i:est|sera|soit)\\s+(?:(?i:d[ée]sign|nomm|maint|institu)\\p{L}*)\\s+(?i:comme\\s+|en\\s+qualit[ée]\\s+de\\s+)?${role}`,1,2,3],
    [`${VERBE}${LIBRE}()${sansCiv(200)}${EN}${role}`,1,2,3],
    [`${VERBE}${ORG}()((?:(?!${VERBE}|${CIV}\\s|(?i:${subroge?'zzz':'subrog'})).){0,220}?)${EN}${role}`,1,2,3],
    [`(?<!\\p{L})${subroge?'':'(?<!(?i:subrog[ée]e?)[\\s-])'}${role}(?:\\s+(?i:d[ée]sign[ée]e?|nomm[ée]e?))?\\s*:\\s*${QUI}()([^;.]{0,160})`,1,2,3],
    ...(subroge?[]:[
      [`${QUI}()${sansCiv(120)}(?i:(?:exerce|assure)(?:ra)?)\\s+(?i:la\\s+(?:mesure|tutelle))`,1,2,3],
      [`(?i:confi)\\p{L}*\\s+${vide(90)}(?:à|A|À)\\s+${QUI}([^;.]{0,200})`,2,0,3],
      [`(?i:exerc[ée]e|assur[ée]e|repr[ée]sent[ée]e?)\\s+(?i:par)\\s+${QUI}([^;.]{0,200})`,1,0,2],
      [`${VERBE}${QUI}${sansCiv(200)}(?i:mandataire\\s+judiciaire|(?:pour|afin\\s+d['e])\\s*(?i:exercer|assurer|repr[ée]senter))([^;.]{0,120})`,1,0,2],
      [`${VERBE}${ORG}()(.{0,160}?)(?i:pour\\s+(?:exercer|assurer|repr[ée]senter))`,1,2,3]])];
  for(const[r,a,b,c]of L)for(const m of t.matchAll(new RegExp(r,'gsu'))){
    const org=!new RegExp('^'+CIV,'u').test(m[a])&&/^(udaf|ati|atmp|apajh|union|association|service|centre|fondation|organisme)/i.test(m[a]);let nom,civ='';
    if(org)nom=m[a].replace(/\s+/g,' ').trim();
    else{const x=personne(m[a]);nom=`${x.prenom} ${x.nom}`.trim();civ=x.civ;if(b&&m[b]){const y=personne(m[b]);nom+=` et ${y.prenom} ${y.nom}`;civ=''}}
    if(nom.length<4||saufQui.trim()&&sansAcc(nom)===saufQui)continue;
    const reste=m[c]||'',ad=/(?:demeurant|domicili[ée]e?|r[ée]sidant|si[èe]ge(?: social)?(?: est)?(?: situ[ée])?)\s*:?\s+(?:à\s+|au\s+)?(.+)/isu.exec(reste),z=(ad?ad[1]:org?reste:'').replace(/[,;]\s*(?:sa|son|en|pour|mandataire)\s[\s\S]*$/i,'').replace(/^(.*?\b\d{5}\s+[^,;.(]+).*$/s,'$1').replace(/[\s,;]+$/,'');
    return{nom,civ,reste,adresse:/\d/.test(z)?joli(z).slice(0,160):''};
  }
}
function lireJugement(p){
  const t=p.t.replace(/\n/g,' ').replace(/\s+/g,' '),n=sansAcc(t),v={},G=(a,f='u')=>new RegExp(a,f);
  const PERS=`(${CIV}${NOMS}(?:,?\\s*\\(?(?:épouse|veuve|ép\\.|EPOUSE|ÉPOUSE|VEUVE)${NOMS}\\)?)?)`;
  const pr=G(`${PERS},?\\s*[nN][ée]e?(?:\\(e\\))?((?:\\s+\\p{Lu}[\\p{L}'-]*){1,3})?\\s*,?\\s*(?:le|LE)\\s+([^,;(]{6,22}?\\d{4})(?:\\s*(?:à|À|A)\\s+(\\p{Lu}[\\p{L}' -]*?))?(?=\\s*[,;(.]|\\s+(?:demeurant|domicili|de nationalit|résid|comparant|non|assist)|$)`).exec(t);
  if(pr){const x=personne(pr[1]);Object.assign(v,{civ:x.civ,prenom:x.prenom,nom:x.nom,nomNaissance:x.nn||(pr[2]?joli(pr[2]):''),naissance:uneDate(pr[3]),lieu:pr[4]?joli(pr[4]):''});
    const s=t.slice(pr.index+pr[0].length),a=/^.{0,120}?(?:[dD]emeurant|[dD]omiciliée?|[rR]ésidant)\s+(?:actuellement\s+)?(?:à\s+(?:la\s+|l')?|au\s+|chez\s+|:\s*)?(.+?)(?=,?\s+(?:non |ici |absente?|présente?\b|régulièrement|bénéfici|qui\b|actuellement|sous\b|Attendu|ATTENDU|Vu\b|D[ée]sign|Le juge|LE JUGE|comparant|non comparant|assist|représent|dont|ayant|vu\b|VU\b|est\b|et\s|PAR\b|EN\b)|;|\.\s|$)/s.exec(s);if(a){v.adresse=joli(a[1].replace(/\s+,/g,',')).slice(0,160);const cp=/\b\d{5}\b/.exec(v.adresse),ville=cp&&new RegExp(cp[0]+'[ ]+([^\\n,;.(]+)').exec(p.t);if(ville&&/^\p{Lu}/u.test(ville[1]))v.adresse=v.adresse.slice(0,cp.index+6)+ville[1].replace(/\s+(non |ici |présent|comparant|absent).*$/,'').trim();if(/ehpad|r[ée]sidence|maison de retraite/i.test(v.adresse))v.logement='EHPAD'}}
  v.m_type=/mineur/.test(n)&&!/majeur/.test(n)?'mineur':'majeur';
  v.m_jugement=dateApres(p.t,'(?:jugement|ordonnance|decision)\\s+(?:rendue?\\s+|prononcee?\\s+)?(?:du|le|en date du)|rendue? le|prononcee? le|en date du|fait et juge[^\\d]{0,60}le')||dates(p.t).filter(d=>d!==v.naissance&&d<=auj()).at(0)||'';
  const rg=/(?:\brg\b|r\.g\.)\s*(?:general\s*)?(?:n[°ºo]\.?\s*)?:?\s*(?:n[°ºo]\s*)?((?:\d{2}\s?\/\s?)[a-z]?\s?\/?\s?\d{2,6})/.exec(n)||/n[°ºo]\s*(\d{2}\/[a-z]?\/?\d{4,6})/.exec(n);if(rg)v.m_rg=rg[1].replace(/\s/g,'').toUpperCase();
  const tr=/tribunal\s+(judiciaire|de proximité|d'instance)\s+(?:de\s+|d')((?:\p{Lu}[\p{L}'-]*)(?:[ -](?:sur|en|le|la|les|SUR|EN|LE|LA|LES|\p{Lu}[\p{L}'-]*))*)/iu.exec(p.t.replace(/[ \t]+/g,' '));
  if(tr){const mots=tr[2].split(' '),gar=[];for(const w of mots){if(gar.length&&(/^(juge|service|p[oô]le|jugement|minute|cabinet|n|rg|r[ée]publique|ordonnance|section|place|rue|protection|tutelle|le|la)/i.test(w)))break;gar.push(w)}v.m_tribunal=`Tribunal ${tr[1].toLowerCase()} ${/^[aeiouhéè]/i.test(gar[0])?"d'":'de '}${joli(gar.join(' '))}`}
  const du=G(`dur[ée]e\\s+(?:de\\s+)?(?:la\\s+mesure\\s+(?:est\\s+)?(?:fix[ée]e\\s+)?[àa]\\s+)?([\\p{L}\\s-]{0,24}?)\\s*\\(?(\\d{1,3})?\\)?\\s*(mois|ans|années)`,'iu').exec(t);
  const du2=/(\d{1,3}|[\p{L}-]+(?:\s[\p{L}-]+)?)\s*(?:\(\d+\)\s*)?(mois|ans)\s[^.;]{0,50}(?:dur[ée]e|mesure|tutelle)/iu.exec(t)||/(?:sous tutelle|mesure)[^.;]{0,60}?\s(?:pour|à)\s+(\d{1,3}|[\p{L}-]+)\s*(mois|ans)\b/iu.exec(t);
  if(!du&&du2){const q=sansAcc(du2[1]).split(' '),k=+du2[1]||NB[q.join(' ')]||NB[q.at(-1)]||0,mo=/mois/i.test(du2[2])?k:k*12;if(mo&&mo%12===0)v.m_duree=mo/12}
  if(du){const k=+du[2]||NB[sansAcc(du[1]).trim().replace(/\s+/g,' ')]||0,mo=/mois/i.test(du[3])?k:k*12;if(mo&&mo%12===0)v.m_duree=mo/12}
  const lienDe=s=>{const l=/\b(?:sa|son)\s+(fille|fils|soeur|sœur|fr[èe]re|m[èe]re|p[èe]re|ni[èe]ce|neveu|[ée]pouse|[ée]poux|conjointe?|compagnon|compagne|petite?-fil(?:le|s)|cousine?|belle-fille|gendre)/iu.exec(s||'')||/\((fille|fils|s[oœ]e?ur|fr[èe]re|m[èe]re|p[èe]re|ni[èe]ce|neveu|[ée]pouse|[ée]poux|petite?-fil(?:le|s))\)/iu.exec(s||'');return l?l[1][0].toUpperCase()+l[1].slice(1).toLowerCase():''};
  const moi=sansAcc(`${v.prenom||''} ${v.nom||''}`),motifs=/par ces motifs/i.exec(t),fond=motifs?t.slice(motifs.index):t;
  const tu=nommer(fond,false,moi)||nommer(t,false,moi),su=nommer(fond,true,moi)||nommer(t,true,moi);
  if(tu)Object.assign(v,{t_nom:tu.nom,t_civ:tu.civ,t_lien:lienDe(tu.reste),t_adresse:tu.adresse});
  if(su)v.m_subroge=su.nom;
  const b=/(?:tutelle|mesure|represent[a-z]*)[^.;]{0,120}?((?:aux|ses|des|de ses|les) biens et (?:a|de|sur|la|sa)?\s*(?:la |sa )?personne|(?:a|de|sur)?\s*(?:la|sa) personne et (?:sur )?(?:aux|a|de|des|ses|les)?\s*(?:ses )?biens)/.test(n);
  v.m_etendue=b?'ses biens et sa personne':/tutelle (?:limitee )?(?:aux|a ses) (?:seuls )?biens/.test(n)?'ses biens seulement':'';
  if(/dispens[a-z]*[^.;]{0,90}(compte|gestion)/.test(n)&&!/(pas lieu|sans|non)[^.;]{0,20}dispens/.test(n))v.m_dispense=true;
  if(v.m_jugement)v.m_depuis=+v.m_jugement.slice(0,4);
  return{v,curatelle:/curatelle/.test(n)&&!/(ouvre|place|prononce|maintient|renouvelle|convertit|transforme)[^.;]{0,90}tutelle/.test(n)};
}
/* Nom de l'expéditeur : la ligne la plus grande en haut de page, hors mots généraux */
function emetteur(p){
  const bas=Math.max(...p.lignes.filter(l=>!l.p).map(l=>l.c)),haut=p.lignes.filter(l=>!l.p&&l.c<=Math.max(180,bas*.35)).slice(0,14).map(l=>({...l,t:l.m.filter((m,i)=>!i||m.x-(l.m[i-1].x+l.m[i-1].l)<l.h*4).map(m=>m.t).join(' ')}));
  const ok=haut.filter(l=>((l.t.match(/\p{L}/gu)||[]).length>=4||/^\p{Lu}{2,3}$/u.test(l.t.trim()))&&!/^(facture|ticket|date|page|n[°o]|duplicata|bienvenue|merci|t[ée]l|siret|siren|quittance|avis|relev[ée]|attestation|notification|re[çc]u|client|r[ée]f|objet|madame|monsieur|mme|m\.|\d)/i.test(l.t.trim())&&!/\b\d{5}\b|\b(rue|avenue|boulevard|place|chemin|cs|bp|cedex)\b|@|www\.|\d{2}[ .]\d{2}[ .]\d{2}/i.test(l.t));
  return ok.length?joli([...ok].map((l,i)=>[l,l.h-i*.8]).sort((a,b)=>b[1]-a[1])[0][0].t).replace(/[|_=~]/g,'').trim().slice(0,60):'';
}
function lireFacture(p){
  const L=p.lignes,n=L.map(l=>sansAcc(l.t)),RX=[/reste a (payer|regler|votre charge|charge)|net a (payer|regler)|a regler\b|montant (preleve|a payer|du|regle)|somme (due|a payer)|total a (payer|regler)/,/total\s*(general\s*)?(ttc|t\.t\.c)|montant (total )?ttc|total (de la )?facture|total (eur|euros)|montant (total|reel)/,/^total\b(?!.*\b(ht|h\.t|tva|remise)\b)/,/carte bancaire|\bcb\b|especes|cheque/];
  let m=0;for(const r of RX){for(let i=n.length-1;i>=0&&!m;i--)if(r.test(n[i])&&!/sous.?total|hors tax/.test(n[i])){const a=montants(L[i]).at(-1)||(L[i+1]&&!/[a-z]{4}/.test(n[i+1])&&montants(L[i+1]).at(-1));if(a?.m)m=Math.abs(a.m)}if(m)break}
  if(!m)m=Math.max(0,...L.flatMap(montants).map(a=>Math.abs(a.m)));
  const passe=dates(p.t).filter(d=>d<=auj()),d=[dateApres(p.t,'prelev[a-z]*\\s+(?:sera\\s+effectue\\s+)?le|preleve(?:e)? le|regle le|paye(?:e)? le'),dateApres(p.t,'facture\\s+du|date\\s+(?:de\\s+)?(?:la\\s+)?facture|date d[\' ]emission|emise? le|editee? le|\\ble|date')].find(x=>x&&x<=auj())||passe[0]||'';
  const e=emetteur(p),s=/votre remboursement|\bavoir n|facture d'avoir|nous vous remboursons|vous avez ete rembourse/.test(n.join('\n'))?'r':'d',c1=deviner(e,s),au=s==='r'?'Autre recette':'Autre dépense';
  return{m:m||null,d,l:e||'Facture',s,cat:c1!==au?c1:deviner(n.join(' ').replace(/assurance maladie/g,'').slice(0,1500),s)};
}
function lireDroit(p){
  const n=sansAcc(p.t),v={type:'Autre'};
  for(const[r,k]of[[/carte nationale d[' ]identite|carte d[' ]identite/,"Carte d'identité"],[/aide sociale a l[' ]hebergement/,"Aide sociale à l'hébergement"],[/allocation personnalisee d[' ]autonomie|\bapa\b/,'APA'],[/allocation aux adultes handicapes|\baah\b/,'AAH'],[/prestation de compensation|\bpch\b/,'PCH'],[/mobilite inclusion|\bcmi\b/,'Carte mobilité inclusion'],[/affection de longue duree|\bald\b/,'Prise en charge ALD'],[/aide (personnalisee )?au logement|allocation (de )?logement|\bapl\b/,'Aide au logement'],[/obseques/,'Contrat obsèques'],[/contrat de sejour/,'Contrat de séjour'],[/assurance[^.]{0,80}(automobile|vehicule)|immatriculation/,'Assurance automobile'],[/(assurance|garantie|multirisque)[^.]{0,120}habitation|multirisque/,'Assurance habitation'],[/complementaire sante|mutuelle|tiers payant/,'Complémentaire santé']])if(r.test(n)){v.type=k;break}
  const per=[...n.matchAll(new RegExp('\\bdu\\s+'+RD+'\\s+(?:au|jusqu[\' ]au)\\s+('+RD+')','g'))].map(m=>uneDate(m[1])).filter(Boolean);
  v.fin=dateApres(p.t,"jusqu[' ]?au|expire(?:ra)? le|date d[' ]expir[a-z]*|fin de (?:validite|droits?)|date de fin|valable au|echeance(?: du contrat| le| au)?|prend fin le")||per.sort().at(-1)||'';
  const o=/(conseil d[ée]partemental (?:de la |de l'|des |du |de |d')?\p{Lu}[\p{L}'-]*(?:[ -]de[ -]\p{Lu}[\p{L}'-]*)?|d[ée]partement (?:de la |de l'|des |du |de |d')\p{Lu}[\p{L}'-]*(?:[ -]de[ -]\p{Lu}[\p{L}'-]*)?|caisse d'allocations familiales(?: (?:de la |de l'|des |du |de )\p{Lu}[\p{L}'-]*)?|\bCAF\b(?: (?:de la |de l'|des |du |de )\p{Lu}[\p{L}'-]*)?|\bMDPH\b(?: (?:de la |de l'|des |du |de )\p{Lu}[\p{L}'-]*)?|\bCPAM\b(?: (?:de la |de l'|des |du |de )\p{Lu}[\p{L}'-]*)?)/iu.exec(p.t);
  v.organisme=o?joli(o[1]).replace(/^(caf|mdph|cpam)\b/i,x=>x.toUpperCase()):v.type==="Carte d'identité"?'':emetteur(p);
  const nu=/(?:n[°ºo]\.?|numero|matricule)\s*(?:d[e' ]+)?(?:l[' ])?\s*(?:allocataire|dossier|contrat|adherent|police|beneficiaire|carte|assure|societaire|client)?\s*:?\s*((?:[a-z]{1,5}[-\/ ]?)?\d[\da-z\/.-]{3,18}(?: \d{2,6}){0,3})/.exec(n);if(nu&&!uneDate(nu[1]))v.numero=p.t.slice(n.indexOf(nu[1],nu.index),n.indexOf(nu[1],nu.index)+nu[1].length).trim();
  if(v.type==='Autre'&&v.organisme)v.notes='';return v;
}
function lireCourrier(p){const o=trouver(p.t,/(?:^|\n)\s*objet\s*:?\s*([^\n]{4,140})/),d=dates(p.t).filter(x=>x<=auj());return{type:'Courrier',d:dateApres(p.t,'\\ble')||d[0]||'',qui:emetteur(p),texte:o?p.t.slice(o.i,o.i+o.t.length).replace(/^\s*objet\s*:?\s*/i,'').trim():''}}
/* Relevé : une opération par ligne datée, colonne débit ou crédit selon la position, contrôle avec les soldes imprimés */
function lireReleve(p){
  const n=l=>sansAcc(l.t),jours=dates(p.t).filter(d=>d<=plusMois(auj(),2)).sort(),rows=[];let cd=null,cc=null,cs=null,deb=null,fin=null,dates0=[],trous=[],dateFin='',der=null;
  const S=p.lignes.map(l=>({l,s:n(l),a:montants(l)}));
  for(const{l,s}of S)if(cd==null&&/debit/.test(s)&&/credit/.test(s)&&!/crediteur|debiteur/.test(s)){const w=r=>{const m=l.m.find(m=>r.test(sansAcc(m.t)));return m&&m.x+m.l};cd=w(/debit/);cc=w(/credit/);cs=w(/^solde/)??null}
  const col=a=>cd==null?null:[['d',cd],['r',cc],...(cs?[['s',cs]]:[])].sort((x,y)=>Math.abs(x[1]-a.d)-Math.abs(y[1]-a.d))[0][0];
  const RDL=/^(\d{1,2})[\/. ](\d{1,2})(?:[\/. ](\d{4}|\d{2}))?(?=\s|$)/;
  const an=(j,m,a)=>{if(a)return lireDate(`${j}/${m}/${a}`);const ref=dateFin||jours.at(-1)||auj();let r=lireDate(`${j}/${m}/${ref.slice(0,4)}`);if(r>plusMois(ref,1))r=lireDate(`${j}/${m}/${+ref.slice(0,4)-1}`);return r};
  for(const{s,a}of S){if(!a.length||!/solde/.test(s))continue;const f=/ancien|precedent|initial|anterieur|debut|report/.test(s),d=dates(s).at(-1)||'';if(!f&&d&&d>=dateFin)dateFin=d}
  for(const{l,s,a}of S){
    if(/\bsolde\b/.test(s)&&!RDL.test(s.replace(/^\s+/,''))||/^(ancien|nouveau) solde/.test(s)){if(a.length){const x=a.at(-1),neg=x.sg==='-'||/debiteur/.test(s)||cd!=null&&cs==null&&col(x)==='d',v=Math.abs(x.m)*(neg?-1:1),d=dates(s).at(-1)||'';if(deb==null&&!/nouveau|final/.test(s)){deb=v;dates0=[d]}else if(!/intermediaire/.test(s)){fin=v;if(d)dateFin=d}}der=null;continue}
    if(/^(total|totaux|sous.total|page|date)\b/.test(s)){der=null;continue}
    const m=RDL.exec(l.t.trim());
    if(m&&a.length){const j=an(m[1],m[2],m[3]);if(!j)continue;const x=cs!=null&&a.length>1&&col(a.at(-1))==='s'?a.at(-2):cs==null&&cd!=null?a.at(-1):a.length>1&&cd==null?a[0]:a.at(-1);
      const lib=l.m.slice(0,Math.min(...a.filter(y=>y===x||y.x>x.x).map(y=>y.i),x.i)).map(m=>m.t).join(' ').replace(RDL,'').trim().replace(/\s+\d{2}[\/.]\d{2}([\/.]\d{2,4})?$/,'').replace(/^\d{2}[\/.]\d{2}(?:[\/.]\d{2,4})?\s+/,'').replace(/^[|:\s-]+|[|:\s-]+$/g,'');
      const k=col(x);rows.push(der={d:j,l:lib.replace(/^Pr[il1]v\b/i,x=>x===x.toUpperCase()?'PRLV':'Prlv')||'Opération',m:Math.abs(x.m),s:k==='r'?1:k==='d'?-1:x.sg==='-'?-1:x.sg==='+'?1:0,x:x.d,c:l.c,p:l.p,h:l.h})}
    else if(m&&(deb!=null||rows.length)&&/\p{L}{3}/u.test(l.t)&&an(m[1],m[2],m[3])){rows.push(der={d:an(m[1],m[2],m[3]),l:l.t.trim().replace(RDL,'').trim().replace(/^\d{2}[\/.]\d{2}(?:[\/.]\d{2,4})?\s+/,''),m:0,s:-1,x:0,c:l.c,p:l.p,h:l.h});trous.push(der)} // montant illisible
    else if(der&&!a.length&&der.p===l.p&&l.c-der.c<der.h*2.6&&/\p{L}{3}/u.test(l.t)&&der.l.length<90&&!/page|iban|www|siege|capital/i.test(s)){der.l=(der.l+' '+l.t.trim()).slice(0,140);der.c=l.c}
    else der=null}
  // Sens inconnu : une seule colonne signée (- pour les dépenses), ou 2 colonnes sans titre
  let deduit=null;if(trous.length===1&&deb!=null&&fin!=null&&rows.every(r=>r.s)){const x=fin-deb-somme(rows,r=>r.s*r.m);if(x){deduit=trous[0];deduit.m=Math.abs(x);deduit.s=x<0?-1:1}}
  if(rows.some(r=>!r.s)){const xs=rows.map(r=>r.x),mi=(Math.min(...xs)+Math.max(...xs))/2,deux=Math.max(...xs)-Math.min(...xs)>60;const signe=rows.some(r=>r.s);for(const r of rows)if(!r.s)r.s=signe?(rows.some(q=>q.s<0)?1:-1):deux?(r.x<mi?-1:1):(/remb|\brecu|virement de|vir (sepa )?(recu|de)|carsat|agirc|caf\b|cpam|pension|retraite/i.test(r.l)?1:-1)}
  const tot=somme(rows,r=>r.s*r.m),brut=f=>{const x=S.find(x=>/solde/.test(x.s)&&!x.a.length&&f.test(x.s)),w=x?.l.m.filter(m=>/^\d{3,9}$/.test(m.t)).at(-1);return w?+w.t:null};
  if(deb==null&&fin!=null&&brut(/ancien|initial|precedent/)===fin-tot)deb=fin-tot;if(fin==null&&deb!=null&&brut(/nouveau|final/)===deb+tot)fin=deb+tot;
  const juste=deb!=null&&fin!=null?deb+tot===fin:null;
  return{rows:rows.filter(r=>r.m),deduit,trous:trous.filter(r=>!r.m),deb,fin,dateDeb:dates0[0]||'',dateFin:dateFin||rows.map(r=>r.d).sort().at(-1)||'',juste,ecart:juste===false?fin-deb-tot:0,chiffres:p.t.replace(/[^\d\n]/g,'')};
}
/* Apprend des classements déjà faits dans le dossier : un libellé qui ressemble reprend la même catégorie */
const BANALS=new Set('vir virement virt prlv prelevement sepa carte paiement achat facture ref reference mandat cheque recu inst europeen permanent mois votre pour sur chez les des'.split(' ').concat(MOISN));
const motsDe=l=>[...new Set(sansAcc(l).split(/[^a-z]+/).filter(m=>m.length>2&&!BANALS.has(m)))];
let savoir={n:-1};
function appris(l,s){
  const L=ops().filter(o=>o.s===s&&!/^Autre (recette|dépense)$/.test(o.cat)),cle=cour+s+L.length+(L[0]?.id||'')+somme(L,o=>o.cat.length);
  if(savoir.cle!==cle){savoir={cle,df:{},l:L.slice(0,3000).map(o=>[motsDe(o.l),o.cat])};for(const[m]of savoir.l)for(const x of m)savoir.df[x]=(savoir.df[x]||0)+1}
  const q=motsDe(l).filter(m=>savoir.df[m]);if(!q.length||q.length<motsDe(l).length/2)return;const pts={};
  for(const[m,c]of savoir.l){const k=q.filter(x=>m.includes(x));if(k.length>=Math.max(1,m.length/2))pts[c]=(pts[c]||0)+somme(k,x=>1/savoir.df[x])}
  const b=Object.entries(pts).sort((a,b)=>b[1]-a[1]);if(b[0]&&b[0][1]>=.5&&(!b[1]||b[0][1]>1.5*b[1][1]))return b[0][0];
}

/* --- Écrans --- */
const PAPIERS='application/pdf,image/png,image/jpeg,image/webp,.pdf,.png,.jpg,.jpeg,.webp',estPapier=f=>/\.(pdf|png|jpe?g|webp)$/i.test(f.name)||/^image\/|pdf$/.test(f.type);
let papierEnCours=null;
/* Choisir un papier, le lire, puis ouvrir le bon formulaire déjà rempli */
A.papier=fic=>{
  if(!peutLire()){const g=dialogue(h`<div class="in"><h2>Il manque le lecteur de papiers</h2><p>Il est fourni avec le nouvel installateur, à lancer une seule fois. Vos dossiers restent en place.</p><p>Tapez cette adresse dans votre navigateur, puis téléchargez « Ma-tutelle-installation.exe » :<br><b>github.com/dimdimnight/Tutelle/releases</b></p><div class="pied"><button class="b p" data-x>Compris</button></div></div>`);$('[data-x]',g).onclick=()=>g.close();return}
  const g=dialogue(h`<div class="in"><h2>Remplir avec un papier</h2><p>Jugement, relevé de banque, facture, ticket, notification d'aide, contrat... Le logiciel lit le papier et prépare la fiche. Rien n'est enregistré avant votre validation, et le papier ne quitte pas cet ordinateur.</p><label class="depot" for="pa-f"><b>Choisir un PDF ou une photo</b><small>ou glissez le fichier ici</small><input type="file" id="pa-f" accept="${PAPIERS}"></label><p id="pa-e" role="status"></p><p class="err" role="alert" hidden></p><div class="pied"><button class="b" data-x>Annuler</button></div></div>`);
  let stop=false,occ=false;const err=t=>{const z=$('.err',g);z.textContent=t;z.hidden=!t};
  const lire=async f=>{if(occ||!f)return;if(!estPapier(f))return err('Choisissez un PDF ou une photo JPEG ou PNG. Pour un fichier CSV de la banque, passez par Comptes, « Importer un relevé ».');if(f.size>30*1048576)return err('Ce fichier dépasse 30 Mo.');
    occ=true;err('');$('.depot',g).hidden=true;$('#pa-e',g).textContent=`Lecture de « ${f.name} »...`;
    try{const p=await lirePapier(f,t=>{if(!stop)$('#pa-e',g).textContent=t});if(stop)return;if((p.t.match(/[\p{L}\d]/gu)||[]).length<15)throw Error("Je n'arrive pas à lire ce papier. Reprenez la photo bien à plat, de près et avec de la lumière.");g.close();remplir({p,fic:f,...quelPapier(p)})}
    catch(e){if(!stop){err(e.message||'La lecture a échoué.');$('#pa-e',g).textContent='';$('.depot',g).hidden=false;$('#pa-f',g).value='';occ=false}}};
  g.addEventListener('close',()=>stop=true);$('[data-x]',g).onclick=()=>g.close();
  $('#pa-f',g).addEventListener('change',e=>lire(e.target.files[0]));
  g.addEventListener('drop',e=>{e.preventDefault();e.stopPropagation();lire(e.dataTransfer.files[0])});
  if(fic instanceof File)lire(fic);
};
/* Le papier s'affiche à côté du formulaire ; les champs remplis sont marqués, les manquants annoncés */
function poserPapier(x,k,v,noms,mot){
  const{g,f}=x,rempli=Object.fromEntries(Object.entries(v).filter(([n,y])=>y!=null&&y!==''&&f.elements[n]));x.poser(rempli);
  for(const n in rempli){const e=f.elements[n];(e.closest?.('label'))?.classList.add('lu')}
  const manque=Object.entries(noms).filter(([n])=>!(n in rempli)).map(x=>x[1]);
  const b=document.createElement('div');b.className='avis';b.innerHTML=rendu(h`<label for="pa-t">Papier reconnu<select id="pa-t">${Object.entries(TYPES).filter(([t])=>D()||t==='jugement').map(([t,n])=>opt(t,n,k.type))}</select></label><p>${k.sur?'':"Je ne suis pas sûr du type de papier : changez-le ci-dessus si besoin. "}Les champs surlignés viennent du papier : <b>vérifiez-les avant d'enregistrer</b>.${k.p.conf<80?' La photo est peu lisible, redoublez d\'attention.':''}${manque.length?` Pas trouvé : ${manque.join(', ')}.`:''}</p>${mot||''}`);
  $('h2',f).after(b);$('#pa-t',b).addEventListener('change',e=>{e.stopPropagation();const t=e.target.value;g.close();remplir({...k,type:t,sur:true})});
  cote(g,k);f.addEventListener('input',e=>e.target.closest('.lu')?.classList.remove('lu'));return b;
}
function cote(g,k){const urls=k.p.vues.map(b=>URL.createObjectURL(b)),z=document.createElement('div');z.className='vu';z.tabIndex=0;z.setAttribute('aria-label','Le papier');z.innerHTML=rendu(urls.map((u,i)=>h`<img src="${u}" alt="Page ${i+1} du papier">`));z.onclick=()=>z.classList.toggle('gros');g.classList.add('avecvu');g.append(z);g.addEventListener('close',()=>urls.forEach(u=>URL.revokeObjectURL(u)))}
const attacher=(x,n,fic)=>{const e=x.f.elements['f-'+n];if(!e||!S.fput)return;const t=new DataTransfer();t.items.add(fic);e.files=t.files};
const memeNom=(a,b)=>sansAcc(a||'').replace(/[^a-z]/g,'')===sansAcc(b||'').replace(/[^a-z]/g,'');
function autreDossier(t){const n=' '+sansAcc(t).replace(/[^a-z]+/g,' ')+' ',cite=d=>[d.nom,d.nomNaissance].some(x=>x&&n.includes(' '+sansAcc(x).replace(/[^a-z]+/g,' ')+' '))&&(!d.prenom||n.includes(' '+sansAcc(d.prenom).replace(/[^a-z]+/g,' ')+' '));if(!D()||cite(D()))return;return dossiers().find(d=>d.id!==cour&&cite(d))}
function remplir(k){
  const{p,fic}=k;if(!D())k.type='jugement';const aut=k.type!=='jugement'&&autreDossier(p.t),mot=aut?h`<p class="err">Ce papier semble concerner ${nomP(aut)}, mais vous êtes dans le dossier de ${nomP(D())}.</p>`:'';
  if(k.type==='jugement'){
    const{v,curatelle}=lireJugement(p),ici=D()&&!D().exemple&&(memeNom(D().nom,v.nom)||memeNom(D().nom,v.nomNaissance)&&v.nom)&&memeNom(D().prenom,v.prenom);
    if(ici){ // même personne : on complète sans écraser ; un jugement plus récent est un renouvellement
      const d=D(),m=d.mesure;delete v.m_depuis;delete v.m_type;if(m.jugement&&v.m_jugement>m.jugement){v.m_renouv=v.m_jugement;delete v.m_jugement}else{const w={...d,...Object.fromEntries(Object.entries(m).map(([a,b])=>['m_'+a,b])),...Object.fromEntries(Object.entries(d.tuteur).map(([a,b])=>['t_'+a,b]))};for(const n in v)if(w[n])delete v[n]}
      if(!v.m_renouv&&!Object.keys(v).some(n=>v[n]))toast('La fiche contenait déjà ces informations.')}
    const x=fiche(ici?D():null),NJ=ici?(D().tuteur.nom?{}:{t_nom:'nom du tuteur'}):{t_nom:'nom du tuteur',prenom:'prénom',nom:'nom',naissance:'date de naissance',m_jugement:'date du jugement',m_duree:'durée',m_tribunal:'tribunal',m_rg:'numéro RG',m_etendue:'ce que couvre la mesure'};
    if(!ici)for(const n of['t_nom','t_civ','t_lien','t_adresse'])if(!v[n]&&v.t_nom)x.f.elements[n].value='';
    return poserPapier(x,k,v,NJ,curatelle?h`<p class="err">Ce jugement parle d'une curatelle. Les règles du logiciel sont celles de la tutelle : elles ne conviennent pas toutes.</p>`:'');
  }
  if(k.type==='releve'){
    k.lu=lireReleve(p);if(!k.lu.rows.length)return confirmer("Relevé illisible","Je reconnais un relevé, mais je n'arrive pas à lire ses opérations. Essayez le PDF téléchargé sur le site de la banque, ou l'export CSV.",'Choisir un autre papier',()=>A.papier());
    if(!D().comptes.some(c=>!c.clos)){const n=sansAcc(p.t),num=/(?:compte|livret)[^\n]{0,40}?n[°ºo]\.?\s*([\d ]{5,})/.exec(n)?.[1].replace(/\s/g,'')||'',l1=k.lu.rows.map(r=>r.d).sort()[0],d1=k.lu.dateDeb?plusJours(k.lu.dateDeb,1):l1;
      const x=A.compte();poserPapier(x,k,{nom:/livret a\b/.test(n.slice(0,600))?'Livret A':'Compte courant',banque:emetteur(p),fin4:num.slice(-4),dateInit:d1<l1?d1:l1,soldeInit:k.lu.deb==null?null:enTexte(k.lu.deb)},{soldeInit:'solde de départ'},h`<p>Commencez par créer le compte. Les opérations du relevé viendront juste après.</p>`);
      x.g.addEventListener('close',()=>{if(D()?.comptes.length&&papierEnCours===k)importer(k)});papierEnCours=k;return}
    return importer(k);
  }
  if(k.type==='facture'){
    const v=lireFacture(p);if(!D().comptes.length)toast("Ajoutez d'abord un compte bancaire, puis redonnez-moi ce papier.");
    // Déjà dans les comptes (relevé importé) : la facture se joint à l'opération, sans doublon
    const pres=v.m&&!k.neuf?ops().filter(o=>o.s===v.s&&o.m===v.m&&(!v.d||Math.abs(dt(o.d)-dt(v.d))<46*864e5)&&!(o.pj||[]).some(q=>q.nom===fic.name)).sort((a,b)=>Math.abs(dt(a.d)-dt(v.d||a.d))-Math.abs(dt(b.d)-dt(v.d||b.d))):[],o=pres.find(o=>motsDe(v.l).some(m=>motsDe(o.l).includes(m)))||pres.find(o=>!o.pj?.length);
    const x=A.op(o?.id);if(!x?.f?.elements.s)return;
    const b=poserPapier(x,k,o?{}:{s:v.s,m:v.m&&enTexte(v.m),d:v.d,l:v.l,cat:v.cat},o?{}:{m:'montant',d:'date'},mot);attacher(x,'pj',fic);
    if(o){$('p',b).innerHTML=rendu(h`Cette opération est déjà dans vos comptes : ${o.l}, ${eur(o.m)}, le ${fcourt(o.d)}. Enregistrez pour lui joindre ce papier. <button type="button" class="lien" data-neuf>Non, c'est une autre opération</button>`);$('[data-neuf]',b).onclick=()=>{x.g.close();remplir({...k,neuf:true})}}
    return}
  if(k.type==='droit'){const v=lireDroit(p);return poserPapier(A.droit(),k,v,{organisme:'organisme',fin:'date de fin'},mot)}
  const v=lireCourrier(p),x=A.jour();poserPapier(x,k,{...v,type:'Courrier'},{d:'date',texte:'objet'},mot);attacher(x,'pj',fic);
}
const enTexte=c=>(c<0?'-':'')+(Math.abs(c)/100).toFixed(2).replace('.',','),plusJours=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault()});
addEventListener('drop',e=>{if(!e.dataTransfer?.files.length||e.target.type==='file')return;e.preventDefault();if(peutLire()&&S&&!$('dialog[open]'))A.papier(e.dataTransfer.files[0])});
