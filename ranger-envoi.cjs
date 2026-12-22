/* Les téléphones nomment souvent un deuxième téléchargement « chapitres (1).json ».
   S'il est envoyé tel quel et qu'il est valide, il devient chapitres.json. Lancé par GitHub après chaque envoi. */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),{validateConfig}=require('./validation.js');
const date=f=>Number(execFileSync('git',['log','-1','--format=%ct','--',f],{cwd:__dirname}).toString())||0;
const copies=fs.readdirSync(__dirname).filter(f=>/^chapitres[ _-]?\(?\d+\)?\.json$/i.test(f)).sort((a,b)=>date(b)-date(a));
if(copies.length){
  const f=path.join(__dirname,copies[0]);let erreurs;try{erreurs=validateConfig(JSON.parse(fs.readFileSync(f,'utf8')));}catch(e){erreurs=['Fichier illisible : '+e.message];}
  if(erreurs.length){console.error(copies[0]+' refusé :\n'+erreurs.join('\n'));process.exit(1);}
  if(date(copies[0])>=date('chapitres.json')){fs.copyFileSync(f,path.join(__dirname,'chapitres.json'));console.log(copies[0]+' est devenu chapitres.json');}
  for(const c of copies)fs.rmSync(path.join(__dirname,c));
}
