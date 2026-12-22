'use strict';
const el=id=>document.getElementById(id);
const linkNames={site:'Site web',boutique:'Boutique',facebook:'Facebook',instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube',linktree:'Linktree',email:'E-mail',telephone:'Téléphone (facultatif)'};
const fields=['id','nom','region','logo','latitude','longitude','accent','slogan','description'];
let config=null, current=-1, dirty=false, formDirty=false, settingsDirty=false, idTouched=false;
const status=text=>el('status').textContent=text;
for(const [key,label] of Object.entries(linkNames)){
 const div=document.createElement('div'),lab=document.createElement('label'),input=document.createElement('input');
 lab.htmlFor='link-'+key;lab.textContent=label;input.id=lab.htmlFor;input.type=key==='email'?'email':key==='telephone'?'tel':'url';input.placeholder=['email','telephone'].includes(key)?'':'https://…';div.append(lab,input);el('links').append(div);
}
function accept(data){const errors=validateConfig(data);if(errors.length)throw new Error(errors.join('\n'));config=data;dirty=false;formDirty=false;settingsDirty=false;render();show(0);status('Données chargées. Appliquez vos modifications, puis téléchargez le fichier.');}
function render(){for(const id of ['choose','default']){el(id).replaceChildren();for(const [i,c] of config.chapitres.entries()){const o=document.createElement('option');o.value=id==='choose'?i:c.id;o.textContent=c.nom;el(id).append(o);}}el('club').value=config.club;el('logoFrance').value=config.logoFrance;el('demo').checked=config.demonstration;el('default').value=config.chapitreParDefaut;}
/* Redessine les listes sans perdre des réglages saisis mais pas encore appliqués. */
function renderKeep(){const values=[el('club').value,el('logoFrance').value,el('default').value,el('demo').checked];render();if(settingsDirty)[el('club').value,el('logoFrance').value,el('default').value,el('demo').checked]=values;}
function show(index){current=index;const c=index<0?{id:'',nom:'',region:'',logo:'',latitude:'',longitude:'',accent:'#d5b87d',slogan:'',description:'',liens:{}}:config.chapitres[index];for(const k of fields)el(k).value=c[k]??'';for(const k of Object.keys(linkNames))el('link-'+k).value=c.liens[k]||'';el('id').disabled=index>=0;el('delete').disabled=index<0;el('choose').value=String(index);formDirty=false;idTouched=false;}
function mayLeave(){return !formDirty||confirm('La fiche contient des modifications non appliquées. Les abandonner ?');}
el('chapter').oninput=()=>{formDirty=true;};el('settings').oninput=()=>{settingsDirty=true;};
el('choose').onchange=()=>{const index=Number(el('choose').value);if(mayLeave())show(index);else el('choose').value=String(current);};
/* Aides à la saisie sur téléphone. */
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o').replace(/æ/g,'ae').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
el('id').addEventListener('input',()=>{idTouched=el('id').value!=='';});
el('nom').addEventListener('input',()=>{if(current<0&&!idTouched)el('id').value=slug(el('nom').value);});
for(const k of ['latitude','longitude'])el(k).addEventListener('paste',e=>{const m=(e.clipboardData?.getData('text')||'').match(/^\s*\(?(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\)?\s*$/);if(!m)return;e.preventDefault();el('latitude').value=Number(m[1]).toFixed(2);el('longitude').value=Number(m[2]).toFixed(2);formDirty=true;});
for(const k of Object.keys(linkNames))if(!['email','telephone'].includes(k))el('link-'+k).addEventListener('change',e=>{const v=e.target.value.trim();if(v&&!/^[a-z][a-z0-9+.-]*:/i.test(v))e.target.value='https://'+v;});
el('add').onclick=()=>{if(config&&mayLeave())show(-1);};
el('chapter').onsubmit=e=>{e.preventDefault();if(!config)return;const chapter=current<0?{liens:{}}:structuredClone(config.chapitres[current]);for(const k of fields)chapter[k]=['latitude','longitude'].includes(k)?Number(el(k).value):el(k).value.trim();for(const k of Object.keys(linkNames))chapter.liens[k]=el('link-'+k).value.trim();const next=structuredClone(config);if(current<0)next.chapitres.push(chapter);else next.chapitres[current]=chapter;const errors=validateConfig(next);if(errors.length){status(errors.join('\n'));return;}config=next;dirty=true;const index=current<0?config.chapitres.length-1:current;renderKeep();show(index);status('Fiche appliquée au fichier de travail. Téléchargez puis envoyez le fichier sur GitHub pour publier.');};
el('settings').onsubmit=e=>{e.preventDefault();if(!config)return;const next={...config,club:el('club').value.trim(),logoFrance:el('logoFrance').value.trim(),chapitreParDefaut:el('default').value,demonstration:el('demo').checked};const errors=validateConfig(next);if(errors.length){status(errors.join('\n'));return;}config=next;settingsDirty=false;dirty=true;status('Réglages appliqués. Téléchargez puis envoyez le fichier sur GitHub pour publier.');};
el('delete').onclick=()=>{if(!config||current<0)return;const c=config.chapitres[current];if(config.chapitres.length===1){status('Conservez au moins un chapitre.');return;}if(config.chapitreParDefaut===c.id){status('Choisissez et appliquez un autre chapitre par défaut avant cette suppression.');return;}if(!confirm('Supprimer '+c.nom+' ? Les anciennes puces NFC vers ce chapitre ne retrouveront plus sa fiche.'))return;config.chapitres.splice(current,1);dirty=true;renderKeep();show(0);status('Chapitre supprimé du fichier de travail. Téléchargez puis publiez le fichier sur GitHub.');};
el('download').onclick=()=>{if(!config)return;if(formDirty||settingsDirty){status('Appliquez les modifications de la fiche et des réglages avant de télécharger.');return;}const errors=validateConfig(config);if(errors.length){status(errors.join('\n'));return;}const url=URL.createObjectURL(new Blob([JSON.stringify(config,null,2)+'\n'],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='chapitres.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);dirty=false;status('Fichier téléchargé, mais le site n’est pas encore modifié. Envoyez maintenant chapitres.json sur GitHub (étapes ci-dessous), puis « Commit changes ».');};
el('import').onchange=async()=>{const file=el('import').files[0];el('import').value='';if(!file)return;if((dirty||formDirty||settingsDirty)&&!confirm('Remplacer les modifications en cours par ce fichier ?'))return;try{accept(JSON.parse(await file.text()));}catch(e){status('Import impossible : '+e.message);}};
el('go-live').onclick=async()=>{
 if(!config)return;if(formDirty||settingsDirty){status('Appliquez d’abord les modifications de la fiche et des réglages.');return;}
 if(!confirm('Vider les liens fictifs restants, retirer les emblèmes de démonstration et désactiver le mode démonstration ?'))return;
 const next=structuredClone(config);let links=0,logos=0;
 for(const c of next.chapitres){
  for(const [k,v] of Object.entries(c.liens))if(/(^|[/.@])example\.(com|org|net)([/:]|$)/i.test(v)){c.liens[k]='';links++;}
  if(/^(\.\/)?assets\/.+\.svg$/i.test(c.logo||'')){try{const r=await fetch(c.logo,{cache:'no-store'});if(r.ok&&(await r.text()).includes('DÉMONSTRATION')){c.logo='';logos++;}}catch{}}
 }
 next.demonstration=false;const errors=validateConfig(next);if(errors.length){status(errors.join('\n'));return;}
 config=next;dirty=true;const index=Math.max(current,0);render();show(index);
 status('Version réelle prête : '+links+' liens fictifs vidés, '+logos+' emblèmes de démonstration remplacés par le logo du club. Téléchargez puis envoyez le fichier sur GitHub.');
};
/* Sur GitHub Pages, les boutons ouvrent directement le bon dossier du dépôt (branche main). Aucun accès au compte. */
{const user=location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i)?.[1],parts=location.pathname.split('/').slice(1,-1);
 if(user){const repo='https://github.com/'+user+'/'+(parts.shift()||location.hostname),dir=parts.map(p=>'/'+p).join('');
  el('gh-json').href=repo+'/upload/main'+dir;el('gh-logo').href=repo+'/upload/main'+dir+'/assets';el('gh-json').hidden=el('gh-logo').hidden=false;el('guide').href=repo+'/blob/main'+dir+'/README.md';}}
window.addEventListener('beforeunload',e=>{if(dirty||formDirty||settingsDirty){e.preventDefault();e.returnValue='';}});
fetch('./chapitres.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(accept).catch(e=>status('Chargement impossible. Ouvrez cette page sur GitHub Pages ou importez votre fichier chapitres.json. '+e.message));
