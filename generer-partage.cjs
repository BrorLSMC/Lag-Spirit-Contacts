/* Crée partage/<identifiant>/ (page + vignette 1200 × 630) pour chaque chapitre, à partir de chapitres.json.
   GitHub le lance tout seul après chaque envoi (.github/workflows/vignettes.yml). À la main : node generer-partage.cjs (Google Chrome nécessaire). */
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const VERSION=1,racine=__dirname,lire=f=>fs.readFileSync(path.join(racine,f)),config=JSON.parse(lire('chapitres.json'));
const {validateConfig}=require('./validation.js'),erreurs=validateConfig(config);if(erreurs.length){console.error(erreurs.join('\n'));process.exit(1);}
const site=lire('index.html').toString().match(/property="og:url" content="([^"]+)"/)[1];
const h=s=>String(s||'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const image=f=>{const local=f&&!/^https?:/.test(f)&&fs.existsSync(path.join(racine,f))?f:config.logoFrance;return 'data:image/'+(/\.svg$/i.test(local)?'svg+xml':/\.jpe?g$/i.test(local)?'jpeg':'png')+';base64,'+lire(local).toString('base64');};
const police='data:font/woff;base64,'+lire('assets/anton.woff').toString('base64'),police2='data:font/woff;base64,'+lire('assets/inter.woff').toString('base64');
const empreinte=t=>require('crypto').createHash('sha256').update(t).digest('hex').slice(0,16);
const dessin=async d=>{
  for(const [n,u,o] of [['Anton',d.police,{}],['InterVignette',d.police2,{weight:'500 700'}]])document.fonts.add(await new FontFace(n,'url('+u+')',o).load());
  const img=new Image();img.src=d.logo;await img.decode();
  const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d');x.imageSmoothingQuality='high';
  const g=x.createRadialGradient(280,315,60,280,315,700);g.addColorStop(0,'#33281a');g.addColorStop(1,'#101010');x.fillStyle=g;x.fillRect(0,0,1200,630);
  const rond=(r,s,w)=>{x.beginPath();x.arc(280,315,r,0,7);if(w){x.strokeStyle=s;x.lineWidth=w;x.stroke();}else{x.fillStyle=s;x.fill();}};
  x.shadowColor=d.teinte+'66';x.shadowBlur=80;rond(232,'#0f0e0d');x.shadowBlur=0;rond(233,d.teinte+'66',2);rond(215,'#000');
  x.save();x.beginPath();x.arc(280,315,215,0,7);x.clip();const e=Math.max(430/img.width,430/img.height);x.drawImage(img,280-img.width*e/2,315-img.height*e/2,img.width*e,img.height*e);x.restore();rond(217,d.teinte,5);
  x.strokeStyle=d.teinte;x.lineWidth=4;x.strokeRect(0,0,1200,630);
  const X=560,L=590,corps='InterVignette,sans-serif';x.textBaseline='alphabetic';
  let t=132;do{x.font=t+'px Anton';t-=2;}while(x.measureText(d.nom).width>L&&t>40);const taille=t+2;
  x.font='600 38px '+corps;const lignes=[];let l='';for(const m of d.slogan.split(' ')){if(l&&x.measureText(l+' '+m).width>L){lignes.push(l);l=m;}else l=l?l+' '+m:m;}if(l)lignes.push(l);lignes.splice(2);
  let y=315-(34+taille*1.12+52+44+lignes.length*50)/2+24;
  x.fillStyle=d.teinte;x.font='700 24px '+corps;x.letterSpacing='6px';x.fillText(d.club,X,y);x.letterSpacing='0px';
  y+=taille*1.12+8;x.fillStyle='#f4efe5';x.font=taille+'px Anton';x.fillText(d.nom,X,y);
  y+=54;x.fillStyle='#b9b3a6';let v=30;do{x.font='500 '+v+'px '+corps;v--;}while(x.measureText(d.lieu).width>L);x.fillText(d.lieu,X,y);
  y+=28;x.fillStyle=d.teinte;x.fillRect(X,y,90,5);y+=56;x.fillStyle='#f4efe5';x.font='600 38px '+corps;for(const q of lignes){x.fillText(q,X,y);y+=50;}
  document.body.textContent='JPEG:'+c.toDataURL('image/jpeg',.86)+':FIN';
};
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true;}catch{return false;}});if(!chrome){console.error('Google Chrome introuvable.');process.exit(1);}
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'partage-'));const partage=path.join(racine,'partage');fs.mkdirSync(partage,{recursive:true});
for(const nom of fs.readdirSync(partage))if(!config.chapitres.some(c=>c.id===nom))fs.rmSync(path.join(partage,nom),{recursive:true,force:true});
for(const c of config.chapitres){
  const lieu=(c.ville?c.ville+' · ':'')+c.region,dossier=path.join(racine,'partage',c.id),page=path.join(temp,'p.html');fs.mkdirSync(dossier,{recursive:true});
  const d={police,police2,logo:image(c.logo),teinte:c.accent||'#d5b87d',club:config.club.toLocaleUpperCase('fr'),nom:c.nom.toLocaleUpperCase('fr'),lieu,slogan:c.slogan||''};
  const marque=empreinte(dessin+JSON.stringify([d,c.description,site,VERSION])),index=path.join(dossier,'index.html');
  if(fs.existsSync(index)&&fs.existsSync(path.join(dossier,'vignette.jpg'))&&fs.readFileSync(index,'utf8').includes('empreinte '+marque)){console.log(c.id,'inchangé');continue;}
  fs.writeFileSync(page,'<!doctype html><meta charset="utf-8"><body><script>('+dessin+')('+JSON.stringify(d).replace(/</g,'\\u003c')+')</script>');
  const dom=execFileSync(chrome,['--headless','--no-sandbox','--disable-gpu','--virtual-time-budget=8000','--dump-dom','file://'+page],{maxBuffer:3e7,stdio:['ignore','pipe','ignore']}).toString(),m=dom.match(/JPEG:data:image\/jpeg;base64,([^:]+):FIN/);
  if(!m)throw new Error('Vignette impossible : '+c.nom);fs.writeFileSync(path.join(dossier,'vignette.jpg'),Buffer.from(m[1],'base64'));
  const u=site+'partage/'+c.id+'/',titre=h(c.nom+' · '+config.club),texte=h(c.description||c.slogan||lieu);
  fs.writeFileSync(index,`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#101010">
<!-- Page créée par generer-partage.cjs : ne pas modifier à la main. empreinte ${marque} -->
<title>${titre}</title><meta name="description" content="${texte}">
<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="${h(config.club)}"><meta property="og:title" content="${titre}"><meta property="og:description" content="${texte}"><meta property="og:url" content="${u}"><meta property="og:image" content="${u}vignette.jpg?v=${marque.slice(0,8)}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${h('Emblème — '+c.nom)}"><meta name="twitter:card" content="summary_large_image">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0b;font:18px system-ui,sans-serif}a{color:#d5b87d}</style>
<script>location.replace('../../#${c.id}')</script></head><body><noscript><a href="../../#${c.id}">Ouvrir la fiche ${h(c.nom)}</a></noscript></body></html>
`);
  console.log(c.id,Math.round(fs.statSync(path.join(dossier,'vignette.jpg')).size/1024)+' Ko');
}
fs.rmSync(temp,{recursive:true,force:true});
