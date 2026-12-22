const fs=require('node:fs'),path=require('node:path');
const {validateConfig}=require('./validation.js');
try {
 const config=JSON.parse(fs.readFileSync(path.join(__dirname,'chapitres.json'),'utf8'));
 const errors=validateConfig(config);
 for(const logo of [config.logoFrance,...(config.chapitres||[]).map(c=>c.logo)].filter(Boolean)) {
  if(logo.startsWith('assets/')&&!fs.existsSync(path.join(__dirname,logo)))errors.push('Image introuvable : '+logo);
 }
 if(errors.length)throw new Error(errors.join('\n'));
 console.log('Configuration valide : '+config.chapitres.length+' chapitres. Images présentes. Mode démonstration : '+config.demonstration+'.');
} catch(e) {console.error(e.message);process.exitCode=1;}
