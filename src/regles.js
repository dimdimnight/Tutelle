/* Règles de droit français. Repères : le jugement et les ordonnances du juge priment. */
const CATR=['Pension de retraite','Retraite complémentaire','Salaire','AAH, invalidité','APA, PCH, aide sociale','Aide au logement','Loyers perçus','Intérêts et placements','Remboursements de santé',"Vente d'un bien",'Autre recette'];
const CATD=['Hébergement, loyer','Charges du logement','Énergie et eau','Téléphone, internet','Alimentation','Aide à domicile','Santé','Mutuelle','Assurances','Impôts et taxes','Argent personnel','Vêtements, équipement','Loisirs, vacances','Transport','Crédits et dettes','Travaux','Frais de tutelle','Autre dépense'];
const BIENS={immo:'Immobilier',meuble:'Meubles et objets',vehicule:'Véhicules',placement:'Placements, assurance-vie',autre:'Autres biens'};
const DROITS=['APA','AAH','PCH','Aide sociale à l’hébergement','Aide au logement','Carte mobilité inclusion','Complémentaire santé','Assurance habitation','Assurance automobile','Prise en charge ALD',"Carte d'identité",'Contrat obsèques','Contrat de séjour','Autre'].map(x=>x.replace('’',"'"));
const GUESS=[[/h[oô]pital|hospitalier|consultation|ophtalmo|dentiste|dentaire|clinique|infirmi|laboratoire|kin[ée]si|podolog|opticien/i,'Santé','d'],[/taxes? (fonci|d.habitation)|dgfip|avis d.imp[oô]t/i,'Impôts et taxes','d'],[/plomb|chauffagiste|chauffe.eau|[ée]lectricien|ma[çc]onnerie|toiture|couvreur|menuis|serrur|artisan/i,'Travaux','d'],[/carsat|cnav|assurance retraite|retraite/i,'Pension de retraite','r'],[/agirc|arrco/i,'Retraite complémentaire','r'],[/\bapa\b|departement|département|pch/i,'APA, PCH, aide sociale','r'],[/\bapl\b|\bals\b|logement/i,'Aide au logement','r'],[/\baah\b|invalidit|adulte.? handicap/i,'AAH, invalidité','r'],[/cpam|secu|sécu/i,'Remboursements de santé','r'],[/interet|intérêt/i,'Intérêts et placements','r'],
[/ehpad|residence|résidence|loyer/i,'Hébergement, loyer','d'],[/edf|engie|totalenergies|veolia|\beau\b/i,'Énergie et eau','d'],[/orange|sfr|free|bouygues/i,'Téléphone, internet','d'],[/mutuelle|harmonie|mgen/i,'Mutuelle','d'],[/pharma|docteur|\bdr\b|laboratoire|hopital|hôpital|chu/i,'Santé','d'],[/maif|macif|maaf|axa|assurance/i,'Assurances','d'],[/dgfip|impot|impôt|tresor|trésor/i,'Impôts et taxes','d'],[/carrefour|leclerc|auchan|lidl|intermarch|super u/i,'Alimentation','d'],[/retrait\b|\bdab\b/i,'Argent personnel','d'],[/admr|aide a domicile|cesu|urssaf/i,'Aide à domicile','d'],[/sncf|taxi|essence/i,'Transport','d'],[/frais|cotisation carte/i,'Autre dépense','d']];
const deviner=(l,s)=>(D()&&appris(l,s))||GUESS.find(g=>g[2]===s&&g[0].test(l))?.[1]||(s==='r'?'Autre recette':'Autre dépense');

/* Actes : s = le tuteur seul, j = autorisation du juge, x = interdit, p = la personne décide */
const VERDICT={s:['Vous pouvez agir seul','o'],j:['Autorisation du juge','w'],x:['Interdit','r'],p:['Décision personnelle','']};
const ACTES=[
['s','Percevoir les revenus et payer les dépenses courantes','Pensions, factures, hébergement, santé, impôts. Gardez les justificatifs.','art. 504'],
['s','Demander une aide ou une prestation','APA, AAH, aide sociale, aide au logement, complémentaire santé.','art. 504'],
['s','Souscrire ou renouveler une assurance habitation, auto ou responsabilité civile',"C'est de la gestion courante.",'décret 2008-1484'],
['s','Ouvrir un compte ou un livret dans une banque où la personne est déjà cliente',"Depuis la loi du 23 mars 2019, l'autorisation n'est plus nécessaire dans ce cas.",'art. 427'],
['s',"Placer de l'argent sur un compte ou un livret existant","Le tuteur peut placer des fonds sur un compte sans autorisation. Pour des titres ou une assurance-vie, il faut l'autorisation.",'art. 501'],
['s',"Faire l'entretien et les réparations courantes d'un logement",'Les grosses réparations, elles, demandent une autorisation.','décret 2008-1484'],
['s','Louer un bien appartenant à la personne (bail de 9 ans maximum)',"Sauf s'il s'agit de son propre logement : dans ce cas l'article 426 impose l'autorisation du juge.",'art. 504, 426'],
['s',"Accepter une succession à concurrence de l'actif net","L'acceptation pure et simple suppose une autorisation, ou une attestation du notaire montrant que l'actif dépasse manifestement le passif.",'art. 507-1'],
['s','Agir en justice pour défendre ses intérêts financiers','Pour une action qui touche à sa personne (divorce, filiation...), il faut une autorisation.','art. 504, 475'],
['j','Vendre, louer ou résilier le bail de son logement',"Valable aussi pour la résidence secondaire. Si le but est une entrée en établissement, joignez l'avis d'un médecin extérieur à cet établissement. Ses souvenirs et objets personnels sont gardés à sa disposition.",'art. 426'],
['j','Vendre un bien immobilier',"Le juge fixe les conditions et le prix. Joignez l'avis de valeur d'au moins deux professionnels. Si c'est son logement, même quitté pour un établissement, parlez-en au juge : l'article 426 peut aussi s'appliquer.",'art. 505'],
['j','Ouvrir un compte dans une nouvelle banque, clôturer ou modifier un ancien compte','Il faut montrer que son intérêt le demande.','art. 427'],
['j','Souscrire une assurance-vie, faire un rachat, changer le bénéficiaire',"En cas d'opposition d'intérêts avec le bénéficiaire, un tuteur ad hoc intervient.",'C. assur. L132-4-1'],
['j',"Puiser dans l'épargne pour financer une dépense",'Prélever sur le capital est un acte de disposition.','décret 2008-1484'],
['j','Souscrire un crédit','','art. 505'],
['j','Faire de grosses réparations','Toiture, gros œuvre, mise aux normes importante. Joignez les devis.','décret 2008-1484'],
['j','Faire une donation',"La personne est représentée, ou assistée, par le tuteur. L'autorisation est toujours nécessaire. Pour un petit cadeau d'anniversaire ou de Noël, demandez au greffe ce qui est admis.",'art. 476'],
['j','Rédiger un testament',"La personne le fait elle-même, avec l'autorisation du juge. Le tuteur ne peut ni l'aider ni le faire à sa place.",'art. 476'],
['j','Accepter purement et simplement une succession, ou y renoncer','','art. 507-1'],
['j','Signer une transaction ou un compromis','','art. 506'],
['j','Être indemnisé comme tuteur familial',"L'exercice est gratuit par principe. Le juge peut autoriser une indemnité et en fixe le montant.",'art. 419'],
['j','Acheter ou louer un bien de la personne','Interdit par principe au tuteur. Le juge peut l’autoriser à titre exceptionnel, dans l’intérêt de la personne.'.replace(/’/g,"'"),'art. 508, 509'],
['x',"Renoncer gratuitement à un droit ou effacer une dette due à la personne","Aucune autorisation n'est possible : toute aliénation gratuite est exclue, hors donation autorisée.",'art. 509'],
['x',"Porter la personne garante de la dette d'un tiers",'','art. 509'],
['x','Racheter à un tiers une créance contre la personne','','art. 509'],
['x','Exercer le commerce ou une profession libérale en son nom','','art. 509'],
['x','Transférer ses biens dans un patrimoine fiduciaire','','art. 509'],
['p','Voter',"La personne sous tutelle garde son droit de vote et l'exerce elle-même.",'loi du 23 mars 2019'],
['p','Choisir où elle vit et qui elle voit','En cas de difficulté, le juge tranche.','art. 459-2'],
['p','Se marier',"La personne vous informe avant le mariage. Vous pouvez vous y opposer dans les conditions de la loi. Pour un PACS, vous l'assistez à la signature de la convention.",'art. 460, 462'],
['p','Reconnaître un enfant, exercer son autorité parentale',"Ces actes sont strictement personnels : ni assistance ni représentation.",'art. 458'],
['p','Décider de ses soins',"Son consentement est recherché dès qu'elle peut l'exprimer. Votre rôle dépend de ce que prévoit le jugement : regardez s'il parle de sa personne, ou seulement de ses biens. En cas de désaccord ou pour un acte grave, demandez au juge.",'art. 459'],
['x',"Utiliser une procuration donnée avant la tutelle","La tutelle met fin aux procurations que la personne avait données, à la banque ou ailleurs. Prévenez la banque et la personne qui l'avait. Seul le tuteur la représente désormais.",'art. 2003']];
/* Mots courants qui mènent à chaque acte, dans l'ordre de la liste */
const MOTS=['retraite loyer facture ehpad','apl caf dossier','voiture maison','livret banque epargne','livret epargne','maison plombier travaux','maison appartement locataire','heritage deces notaire','avocat tribunal plainte proces','maison appartement ehpad demenager bail preavis meubles rendre quitter','maison appartement terrain notaire','banque transferer','epargne placement','livret epargne argent retirer retrait','emprunt pret','maison toit travaux','cadeau don donner argent enfant petits-enfants','heritage notaire','heritage deces notaire','accord litige','salaire paye remuneration frais','maison appartement voiture','cadeau dette','caution','dette','entreprise societe','fiducie','vote election','visite famille domicile ehpad demenager','mariage pacs divorce','reconnaissance filiation','traitement medicament medecin operation chirurgie hopital hospitalisation vaccin sante dentiste','procuration mandat pouvoir banque signature'];
const VIDES=new Set('le la les l un une de du des d a au aux et ou en pour sur avec par je j puis peux peut on il elle faire fait changer utiliser son sa ses mon ma mes ce cette est ai droit mere pere maman papa'.split(' '));
/* Les actes qui demandent une autorisation passent devant : personne ne doit s'arrêter à un « seul » qui ne répond pas à sa question */
const RANG={j:0,x:1,p:2,s:3};
function chercherActes(q){const mots=sansAcc(q).replace(/maisons? de (retraite|repos)|foyer logement|residence (autonomie|senior)s?/g,'ehpad').split(/[^a-z0-9]+/).filter(m=>m&&!VIDES.has(m)).map(m=>m.length>4?m.replace(/s$|x$/,''):m);if(!mots.length)return ACTES.map((_,i)=>i);
  const n=ACTES.map((a,i)=>{const t=sansAcc(a[1]+' '+a[2]+' '+MOTS[i]);return mots.filter(m=>t.includes(m)).length}),max=Math.max(...n);return max?ACTES.map((_,i)=>i).filter(i=>n[i]===max).sort((a,b)=>RANG[ACTES[a][0]]-RANG[ACTES[b][0]]):[]}

const majeur=d=>d.mesure.type!=='mineur';
const finMesure=d=>majeur(d)?(d.mesure.jugement&&d.mesure.duree?plusMois(d.mesure.renouv||d.mesure.jugement,12*d.mesure.duree):''):(d.naissance?plusMois(d.naissance,216):'');
/* Échéances calculées depuis la fiche, plus celles saisies à la main */
function echeances(){
  const d=D(),m=d.mesure,r=[],a=+auj().slice(0,4),dep=m.depuis||a,fin=finMesure(d),lim=plusMois(auj(),18);
  const add=(k,date,titre,detail,ref,go)=>{if(date&&date<=lim)r.push({k,date,titre,detail,ref,go,fait:d.faits[k]})};
  if(m.jugement){
    if(m.jugement>=(dep-1)+'-06-01'){
      add('inv1',plusMois(m.jugement,3),'Inventaire des meubles','À transmettre au juge dans les 3 mois : meubles, bijoux, véhicules, objets de valeur.','art. 503','inventaire');
      add('inv2',plusMois(m.jugement,6),'Inventaire des autres biens et budget prévisionnel','À transmettre au juge dans les 6 mois : comptes, placements, immobilier, dettes.','art. 503','inventaire');}
    if(!m.dispense){const ym=d.finMission?+d.finMission.slice(0,4)-1:a;
      for(let y=Math.max(dep,+m.jugement.slice(0,4));y<=ym;y++)add('cg'+y,(y+1)+'-06-30',`Compte de gestion ${y}`,majeur(d)?`À remettre avec les justificatifs à la personne chargée de le vérifier (${m.subroge?m.subroge+', subrogé tuteur':'désignée par le juge'}).`:'À remettre pour vérification. Confirmez la date et le destinataire auprès du greffe.','art. 510, CPC 1254','compte:'+y);}
    if(!d.finMission&&fin&&majeur(d)){add('ren'+fin,plusMois(fin,-6),'Préparer la demande de renouvellement',`La tutelle s'arrête le ${fdate(fin)} si le juge ne la renouvelle pas. Comptez le délai du certificat médical.`,'art. 442','renouvellement');add('fin'+fin,fin,'Fin de la mesure','Sans nouvelle décision, la tutelle prend fin ce jour-là.','art. 443')}
    if(!majeur(d))add('fin',fin,'Majorité','La tutelle prend fin. Le compte définitif est à remettre dans les 3 mois.','art. 514');
  }
  if(d.finMission)add('def',plusMois(d.finMission,3),'Compte définitif',"À remettre avec une copie des 5 derniers comptes à la personne, au nouveau tuteur ou aux héritiers.",'art. 514','compte:'+d.finMission.slice(0,4));
  for(const x of d.droits)if(x.fin)add('dr'+x.id+x.fin,plusMois(x.fin,-(x.rappel??2)),`Renouveler : ${x.type}`,`${x.organisme?x.organisme+'. ':''}Se termine le ${fdate(x.fin)}.`);
  for(const q of d.requetes)if(q.statut==='deposee'&&q.depot)add('rq'+q.id,plusMois(q.depot,3),`Relancer le greffe : ${q.objet}`,`Requête déposée le ${fdate(q.depot)}, sans réponse notée.`);
  for(const e of d.echeances)r.push({k:'p'+e.id,id:e.id,date:e.date,titre:e.titre,detail:e.notes,fait:d.faits['p'+e.id]});
  return r.sort((x,y)=>x.date.localeCompare(y.date));
}
