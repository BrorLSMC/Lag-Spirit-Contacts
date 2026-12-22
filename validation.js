/* Validation partagée par le site et le formulaire de gestion. */
function validateConfig(config) {
  const errors=[];
  if (!config || typeof config!=='object' || Array.isArray(config)) return ['La configuration doit être un objet JSON.'];
  if(typeof config.demonstration!=='boolean') errors.push('demonstration doit valoir true ou false.');
  for(const key of ['club','logoFrance','chapitreParDefaut']) if(typeof config[key]!=='string'||!config[key].trim()) errors.push(key+' est obligatoire.');
  const imageOK=value=>typeof value==='string' && (value==='' || /^https?:\/\//i.test(value) || /^(?:\.\/)?assets\/[a-zA-Z0-9_./-]+$/.test(value) && !value.includes('..'));
  if(!imageOK(config.logoFrance)) errors.push('Le logo France doit être un chemin assets/ ou une adresse HTTP(S).');
  if(!Array.isArray(config.chapitres)||!config.chapitres.length) return [...errors,'Ajoutez au moins un chapitre.'];
  const ids=new Set();
  for(const [index,c] of config.chapitres.entries()) {
    const label='Chapitre '+(index+1)+(c&&typeof c.nom==='string'&&c.nom?' ('+c.nom+')':'')+' : ';
    if(!c||typeof c!=='object'||Array.isArray(c)){errors.push(label+'objet attendu.');continue;}
    if(typeof c.id!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.id)) errors.push(label+'identifiant en minuscules sans accent ni espace.');
    if(ids.has(c.id)) errors.push(label+'identifiant en double.'); ids.add(c.id);
    for(const key of ['nom','region']) if(typeof c[key]!=='string'||!c[key].trim()) errors.push(label+key+' obligatoire.');
    for(const key of ['slogan','description','logo']) if(c[key]!==undefined&&typeof c[key]!=='string') errors.push(label+key+' doit être du texte.');
    if(!imageOK(c.logo||'')) errors.push(label+'logo : utilisez assets/ ou une adresse HTTP(S).');
    if(typeof c.latitude!=='number'||!Number.isFinite(c.latitude)||c.latitude<41||c.latitude>51.6 || typeof c.longitude!=='number'||!Number.isFinite(c.longitude)||c.longitude< -5.3||c.longitude>9.7) errors.push(label+'coordonnées attendues en France métropolitaine (latitude 41 à 51,6 ; longitude −5,3 à 9,7).');
    if(c.accent!==undefined && !/^#[0-9a-f]{6}$/i.test(c.accent)) errors.push(label+'couleur au format #d5b87d.');
    if(!c.liens||typeof c.liens!=='object'||Array.isArray(c.liens)) {errors.push(label+'liens doit être un objet.');continue;}
    for(const [key,value] of Object.entries(c.liens)) {
      if(typeof value!=='string') {errors.push(label+key+' doit être du texte.');continue;}
      if(!value)continue;
      if(key==='email') {if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errors.push(label+'adresse e-mail invalide.');}
      else if(key==='telephone') {if(!/^\+?[\d\s.()-]+$/.test(value)||value.replace(/\D/g,'').length<4||value.replace(/\D/g,'').length>15) errors.push(label+'numéro de téléphone invalide (exemple : 06 12 34 56 78).');}
      else {try {const u=new URL(value);if(!['http:','https:'].includes(u.protocol)) throw new Error();}catch {errors.push(label+key+' : adresse complète https:// attendue.');}}
      if(!config.demonstration && /(^|[/.@])example\.(com|org|net)([/:]|$)/i.test(value)) errors.push(label+'remplacez le lien fictif '+key+' ou laissez-le vide avant de désactiver la démonstration.');
    }
  }
  if(!ids.has(config.chapitreParDefaut)) errors.push('Le chapitre par défaut ne correspond à aucun identifiant.');
  return errors;
}
if(typeof module!=='undefined') module.exports={validateConfig};
