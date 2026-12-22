/* QR code sans dépendance : texte → grille de vrais/faux (octets, correction Q à 25 %, versions 1 à 10). */
function qrCode(texte){
  const T=[,[13,1,13],[22,1,22],[18,2,17],[26,2,24],[18,2,15,2],[24,4,19],[18,2,14,4],[22,4,18,2],[20,4,16,4],[24,6,19,2]];
  const A=[,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
  const data=[...new TextEncoder().encode(texte)],place=v=>T[v][1]*T[v][2]+(T[v][3]||0)*(T[v][2]+1);
  let v=1;while(v<=10&&data.length+(v>9?3:2)>place(v))v++;if(v>10)throw new Error('Adresse trop longue pour un QR code.');
  const bits=[],met=(n,l)=>{for(let i=l-1;i>=0;i--)bits.push(n>>i&1);};
  met(4,4);met(data.length,v>9?16:8);data.forEach(b=>met(b,8));const total=place(v)*8;met(0,Math.min(4,total-bits.length));while(bits.length%8)bits.push(0);
  const mots=[];for(let i=0;i<bits.length;i+=8)mots.push(parseInt(bits.slice(i,i+8).join(''),2));for(let i=0;mots.length<place(v);i++)mots.push(i%2?17:236);
  /* Correction d'erreurs de Reed-Solomon. */
  const E=[],L=[];for(let i=0,x=1;i<255;i++){E[i]=x;L[x]=i;x=x<<1^(x>127?285:0);}const mul=(a,b)=>a&&b?E[(L[a]+L[b])%255]:0;
  const [ec,n1,k1,n2=0]=T[v];let g=[1];for(let i=0;i<ec;i++){const h=[...g,0];g.forEach((c,j)=>h[j+1]^=mul(c,E[i]));g=h;}
  const blocs=[],corr=[];for(let b=0,p=0;b<n1+n2;b++){const k=k1+(b>=n1?1:0),d=mots.slice(p,p+=k),r=[...d,...Array(ec).fill(0)];for(let i=0;i<k;i++){const c=r[i];if(c)g.forEach((q,j)=>r[i+j]^=mul(q,c));}blocs.push(d);corr.push(r.slice(k));}
  const flux=[];for(let i=0;i<=k1;i++)blocs.forEach(b=>i<b.length&&flux.push(b[i]));for(let i=0;i<ec;i++)corr.forEach(b=>flux.push(b[i]));
  /* Motifs fixes. */
  const N=17+4*v,M=Array.from({length:N},()=>Array(N).fill(0)),F=Array.from({length:N},()=>Array(N).fill(false)),pose=(y,x,b)=>{if(y>=0&&x>=0&&y<N&&x<N){M[y][x]=b?1:0;F[y][x]=true;}};
  for(const [y,x] of [[0,0],[0,N-7],[N-7,0]])for(let i=-1;i<8;i++)for(let j=-1;j<8;j++){const d=Math.max(Math.abs(i-3),Math.abs(j-3));pose(y+i,x+j,d!==2&&d<4);}
  for(let i=8;i<N-8;i++){pose(6,i,i%2===0);pose(i,6,i%2===0);}
  const f=A[v],z=f.length-1;f.forEach((y,a)=>f.forEach((x,b)=>{if(a===0&&b===0||a===0&&b===z||a===z&&b===0)return;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)pose(y+i,x+j,Math.max(Math.abs(i),Math.abs(j))!==1);}));
  const bch=(n,p,l)=>{let r=n<<l;for(let i=31-Math.clz32(r);i>=l;i=31-Math.clz32(r))r^=p<<i-l;return n<<l|r;};
  const format=m=>{const q=bch(24|m,1335,10)^21522;for(let i=0;i<15;i++){const b=q>>i&1;pose(i<6?i:i<8?i+1:N-15+i,8,b);pose(8,i<8?N-1-i:i<9?7:14-i,b);}pose(N-8,8,1);};
  format(0);if(v>6){const q=bch(v,7973,12);for(let i=0;i<18;i++){const a=Math.floor(i/3),b=N-11+i%3;pose(a,b,q>>i&1);pose(b,a,q>>i&1);}}
  let n=0;for(let x=N-1,haut=true;x>0;x-=2,haut=!haut){if(x===6)x--;for(let i=0;i<N;i++){const y=haut?N-1-i:i;for(const c of [x,x-1])if(!F[y][c]){M[y][c]=(flux[n>>3]||0)>>7-n%8&1;n++;}}}
  /* Meilleur masque selon les pénalités de la norme. */
  const K=[(y,x)=>(y+x)%2,y=>y%2,(y,x)=>x%3,(y,x)=>(y+x)%3,(y,x)=>((y>>1)+Math.floor(x/3))%2,(y,x)=>y*x%2+y*x%3,(y,x)=>(y*x%2+y*x%3)%2,(y,x)=>((y+x)%2+y*x%3)%2];
  const masque=m=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!F[y][x]&&!K[m](y,x))M[y][x]^=1;};
  const note=()=>{let s=0,noir=0;for(const G of [M,M[0].map((_,x)=>M.map(l=>l[x]))])for(const l of G){const t=l.join('');for(const r of t.match(/0+|1+/g))if(r.length>4)s+=r.length-2;for(let i=0;i<N-10;i++){const q=t.slice(i,i+11);if(q==='10111010000'||q==='00001011101')s+=40;}}
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){noir+=M[y][x];if(y&&x&&M[y][x]===M[y-1][x]&&M[y][x]===M[y][x-1]&&M[y][x]===M[y-1][x-1])s+=3;}return s+10*Math.floor(Math.abs(noir/N/N*20-10));};
  let mieux=0,min=Infinity;for(let m=0;m<8;m++){masque(m);format(m);const s=note();if(s<min){min=s;mieux=m;}masque(m);}masque(mieux);format(mieux);
  return M;
}
if(typeof module!=='undefined')module.exports={qrCode};
