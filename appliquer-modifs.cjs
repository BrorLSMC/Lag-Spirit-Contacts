/* Applique à chapitres.json les changements envoyés par gestion.html (modifications/*.json), puis les range. Lancé par GitHub. */
const fs=require('fs'),path=require('path'),{validateConfig}=require('./validation.js');
const TEXTES=['nom','ville','region','slogan','description'],LIENS=['site','boutique','facebook','instagram','tiktok','youtube','linktree','email','telephone'];
const cible=path.join(__dirname,'chapitres.json'),dossier=path.join(__dirname,'modifications'),assets=path.join(__dirname,'assets'),refus=[];
let config=JSON.parse(fs.readFileSync(cible,'utf8')),avant=JSON.stringify(config);
function appliquer(m){
  if(!m||typeof m.id!=='string'||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(m.id))throw new Error('identifiant invalide');
  const suite=structuredClone(config),i=suite.chapitres.findIndex(c=>c.id===m.id);
  if(m.supprimer===true){if(i<0)return;suite.chapitres.splice(i,1);}
  else{
    let c=suite.chapitres[i];
    if(!c){if(m.nouveau!==true)throw new Error('chapitre inconnu');c={id:m.id,nom:'',ville:'',region:'',logo:'',longitude:null,latitude:null,liens:Object.fromEntries(LIENS.map(k=>[k,''])),accent:'#d5b87d',slogan:'',description:''};suite.chapitres.push(c);}
    for(const [k,v] of Object.entries(m.champs||{})){
      if(TEXTES.includes(k)&&typeof v==='string')c[k]=v;
      else if((k==='latitude'||k==='longitude')&&typeof v==='number')c[k]=v;
      else if(k.startsWith('liens.')&&LIENS.includes(k.slice(6))&&typeof v==='string')c.liens[k.slice(6)]=v;
      else throw new Error('case inconnue : '+k);
    }
  }
  const e=validateConfig(suite);if(e.length)throw new Error(e.join(' '));config=suite;
}
if(fs.existsSync(dossier))for(const f of fs.readdirSync(dossier).filter(f=>f.endsWith('.json')).sort()){
  const p=path.join(dossier,f);try{appliquer(JSON.parse(fs.readFileSync(p,'utf8')));console.log(f+' appliqué');}catch(e){refus.push(f+' : '+e.message);}
  fs.rmSync(p);
}
/* Logos : « embleme-x (1).png » remplace « embleme-x.png » ; un chapitre sans logo prend le sien s'il existe. */
for(const f of fs.readdirSync(assets)){const m=f.match(/^(embleme-[a-z0-9-]+?)[ _.-]?\(?(\d+)\)?\.png$/i);if(m&&config.chapitres.some(c=>'embleme-'+c.id===m[1])){fs.renameSync(path.join(assets,f),path.join(assets,m[1]+'.png'));console.log(f+' rangé');}}
for(const c of config.chapitres)if(!c.logo&&fs.existsSync(path.join(assets,'embleme-'+c.id+'.png')))c.logo='assets/embleme-'+c.id+'.png';
if(JSON.stringify(config)!==avant)fs.writeFileSync(cible,JSON.stringify(config,null,2)+'\n');
if(refus.length){for(const r of refus)console.log('::error::Modification refusée : '+r.replace(/\s+/g,' ').slice(0,300));if(process.env.RUNNER_TEMP)fs.writeFileSync(path.join(process.env.RUNNER_TEMP,'refus'),'1');else process.exitCode=1;}
