'use strict';
/* Gestion au plus simple : choisir, modifier, publier.
   Cette page n'a aucun accès au site. Elle ouvre GitHub avec la modification déjà écrite ; seul un compte autorisé peut l'enregistrer.
   Seules les cases changées sont envoyées. GitHub les applique ensuite à chapitres.json (appliquer-modifs.cjs). */
const $=id=>document.getElementById(id);
const LIENS={site:'Site web',facebook:'Facebook',instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube',boutique:'Boutique',linktree:'Linktree',email:'E-mail',telephone:'Téléphone'};
const TEXTES=['nom','ville','region','slogan','description','latitude','longitude'];
const compte=location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i)?.[1]||'BrorLSMC',depot='https://github.com/'+compte+'/'+(location.pathname.split('/')[1]||'Lag-Spirit-Contacts');
let config=null,chapitre=null,nouveau=false,depart={},place=null;
for(const [k,nom] of Object.entries(LIENS)){const l=document.createElement('label'),i=document.createElement('input');l.htmlFor=i.id='lien-'+k;l.textContent=nom;i.type=k==='email'?'email':k==='telephone'?'tel':'url';i.placeholder=k==='email'||k==='telephone'?'':'https://…';$('liens').append(l,i);}
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o').replace(/æ/g,'ae').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const etape=n=>{for(const i of [1,2,3])$('etape-'+i).hidden=i!==n;scrollTo(0,0);};
const image=(el,src)=>{el.onerror=()=>{el.onerror=null;el.src=config.logoFrance;};el.src=src||config.logoFrance;};
const erreur=t=>{$('erreur').textContent=t||'';$('erreur').hidden=!t;};
function valeurs(){const v={};for(const k of TEXTES)v[k]=$(k).value.trim();for(const k of Object.keys(LIENS))v['liens.'+k]=$('lien-'+k).value.trim();return v;}
function changements(){const v=valeurs(),c={};for(const k in v)if(v[k]!==depart[k])c[k]=v[k];return c;}
const modifie=()=>chapitre!==null&&!$('etape-2').hidden&&Object.keys(changements()).length>0;
function lister(){$('liste').replaceChildren(...config.chapitres.map(c=>{const b=document.createElement('button'),i=document.createElement('img'),t=document.createElement('span'),s=document.createElement('small');b.type='button';i.alt='';image(i,c.logo);t.textContent=c.nom;s.textContent=c.ville||c.region;t.append(s);b.append(i,t);b.onclick=()=>ouvrir(c);return b;}));
const n=document.createElement('button');n.type='button';n.className='nouveau';n.textContent='+ Nouveau chapitre';n.onclick=()=>ouvrir(null);$('liste').append(n);$('message').textContent='Touchez celui à modifier.';}
function ouvrir(c){nouveau=!c;chapitre=c||{id:'',nom:'',liens:{}};place=null;for(const k of TEXTES)$(k).value=chapitre[k]??'';for(const k of Object.keys(LIENS))$('lien-'+k).value=chapitre.liens[k]||'';depart=valeurs();
$('tete-nom').textContent=nouveau?'Nouveau chapitre':c.nom;image($('tete-logo'),chapitre.logo);$('logo-ouvrir').hidden=$('supprimer').hidden=nouveau;$('avance').open=false;(nouveau?$('fiche'):$('place-nom')).prepend($('bloc-nom'));$('ville-aide').textContent='Écrivez la ville : la position sur la carte se place toute seule.';erreur();$('publier').disabled=true;etape(2);}
/* La ville donne le département, la région et la position (service public geo.api.gouv.fr). */
async function chercherVille(){const v=$('ville').value.trim(),nom=v.replace(/\s*\(.*$/,''),dep=v.match(/\((\w{2,3})\)/)?.[1];if(!nom||v===depart.ville)return;
try{const r=await fetch('https://geo.api.gouv.fr/communes?nom='+encodeURIComponent(nom)+(dep?'&codeDepartement='+dep:'')+'&fields=nom,centre,departement&boost=population&limit=1',{signal:AbortSignal.timeout(6000)}),[c]=r.ok?await r.json():[];if(!c||slug(c.nom)!==slug(nom))throw 0;if($('ville').value.trim()!==v)return;
$('ville').value=c.nom+' ('+c.departement.code+')';$('region').value=c.departement.nom;$('longitude').value=c.centre.coordinates[0].toFixed(3);$('latitude').value=c.centre.coordinates[1].toFixed(3);$('ville-aide').textContent='✓ '+c.nom+', '+c.departement.nom+' : placée sur la carte.';}
catch{$('ville-aide').textContent='Ville non trouvée. Vérifiez l’orthographe, ou placez-la dans « Plus d’options ».';$('avance').open=nouveau||$('avance').open;}
$('publier').disabled=!modifie();}
$('ville').addEventListener('change',()=>{place=chercherVille();});
for(const k of Object.keys(LIENS))if(k!=='email'&&k!=='telephone')$('lien-'+k).addEventListener('change',e=>{const v=e.target.value.trim();if(/^@[\w.-]+$/.test(v)&&['instagram','tiktok','youtube'].includes(k))e.target.value='https://www.'+k+'.com/'+(k==='instagram'?v.slice(1)+'/':v);else if(v&&!/^[a-z][a-z0-9+.-]*:/i.test(v))e.target.value='https://'+v;});
$('fiche').addEventListener('input',()=>{erreur();$('publier').disabled=!modifie();});$('fiche').onsubmit=e=>{e.preventDefault();$('publier').click();};
function fin(titre,texte,lignes,url,bouton){$('fin-titre').textContent=titre;$('fin-texte').textContent=texte;$('fin-liste').innerHTML=lignes.map(l=>'<li>'+l+'</li>').join('');$('fin-ouvrir').href=url;$('fin-ouvrir').textContent=bouton;$('fin-puce').hidden=true;etape(3);}
const VERT='<span class="vert">Commit changes</span>';
function envoyer(contenu,titre){const t=new Date().toISOString().replace(/\D/g,'').slice(0,14),url=depot+'/new/main?filename='+encodeURIComponent('modifications/'+t+'-'+contenu.id+'.json')+'&message='+encodeURIComponent(titre)+'&value='+encodeURIComponent(JSON.stringify(contenu,null,1)+'\n');
if(url.length>7500){erreur('Texte trop long. Raccourcissez la présentation.');return false;}
fin('Dernière étape','Tout est déjà écrit. Il reste à valider sur GitHub.',['Touchez « Ouvrir GitHub ».','Touchez le bouton vert '+VERT+', puis encore '+VERT+' dans la petite fenêtre.','Attendez 3 à 5 minutes : le site est à jour.'],url,'Ouvrir GitHub');return true;}
$('publier').onclick=async()=>{erreur();document.activeElement?.blur();if(place){$('publier').disabled=true;await place;}$('publier').disabled=!modifie();const c=changements();if(!Object.keys(c).length)return;
const id=nouveau?slug($('nom').value):chapitre.id,suite=structuredClone(config),cible=nouveau?{id,accent:'#d5b87d',logo:'',liens:{}}:suite.chapitres.find(x=>x.id===id);if(nouveau)suite.chapitres.push(cible);
if(nouveau&&!id)return erreur('Écrivez le nom du chapitre.');if(nouveau&&config.chapitres.some(x=>x.id===id))return erreur('Ce chapitre existe déjà.');
if((c.latitude!==undefined||nouveau)&&!($('latitude').value&&$('longitude').value))return erreur('Écrivez la ville du chapitre.');
for(const k of ['latitude','longitude'])if(c[k]!==undefined)c[k]=Number(c[k].replace(',','.'));
for(const [k,v] of Object.entries(c))if(k.startsWith('liens.'))cible.liens[k.slice(6)]=v;else cible[k]=v;
const e=validateConfig(suite);if(e.length)return erreur(e.map(x=>x.replace(/^Chapitre \d+ (\([^)]*\) )?: /,'')).join('\n'));
if(envoyer({id,...(nouveau&&{nouveau:true}),champs:c},(nouveau?'Nouveau chapitre : ':'Mise à jour : ')+cible.nom)&&nouveau){$('fin-puce').textContent='Adresse pour la puce NFC : '+new URL('./#'+id,location.href).href;$('fin-puce').hidden=false;}};
$('supprimer').onclick=()=>{if(config.chapitres.length>1&&confirm('Supprimer '+chapitre.nom+' ? Ses puces et ses QR codes ne trouveront plus sa fiche.'))envoyer({id:chapitre.id,supprimer:true},'Suppression : '+chapitre.nom);};
/* Logo : l'image est recadrée au carré sur fond noir et enregistrée avec le bon nom. */
$('logo-ouvrir').onclick=()=>{if(!modifie()||confirm('Vos changements de texte ne sont pas publiés. Continuer avec le logo ?'))$('logo-fichier').click();};
$('logo-fichier').onchange=async()=>{const f=$('logo-fichier').files[0];$('logo-fichier').value='';if(!f)return;try{const u=URL.createObjectURL(f),i=new Image();i.src=u;await i.decode();const t=Math.min(800,Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas'),x=c.getContext('2d'),e=t/Math.max(i.naturalWidth,i.naturalHeight);c.width=c.height=t;x.fillStyle='#000';x.fillRect(0,0,t,t);x.imageSmoothingQuality='high';x.drawImage(i,(t-i.naturalWidth*e)/2,(t-i.naturalHeight*e)/2,i.naturalWidth*e,i.naturalHeight*e);URL.revokeObjectURL(u);
const b=await new Promise(r=>c.toBlob(r,'image/png')),nom='embleme-'+chapitre.id+'.png',a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
fin('Logo préparé','Il est enregistré dans vos téléchargements : '+nom,['Touchez « Ouvrir GitHub ».','Touchez « choose your files » et prenez <strong>'+nom+'</strong>.','Touchez le bouton vert '+VERT+'.','Attendez 3 à 5 minutes. Votre téléphone peut garder l’ancien logo une dizaine de minutes.'],depot+'/upload/main/assets','Ouvrir GitHub');}catch{erreur('Image illisible. Essayez avec une photo PNG ou JPG.');}};
$('retour').onclick=()=>{if(!modifie()||confirm('Abandonner vos changements ?')){chapitre=null;etape(1);}};
$('fin-autre').onclick=()=>{chapitre=null;etape(1);};
addEventListener('beforeunload',e=>{if(modifie()){e.preventDefault();e.returnValue='';}});
fetch('./chapitres.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(d=>{const e=validateConfig(d);if(e.length)throw new Error(e[0]);config=d;lister();}).catch(e=>{$('message').textContent='Chargement impossible. Rechargez la page. ('+e.message+')';});
