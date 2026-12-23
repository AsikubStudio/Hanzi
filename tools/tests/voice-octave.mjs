import { analyze } from '../../js/voice.js';
const sr=48000; let seed=1; const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647-0.5);
function run(a,b,h2,noise,jit){ const d=0.4,n=Math.round(d*sr), s=new Float32Array(n+sr*0.15); let ph=0;
 for(let k=0;k<n;k++){const t=k/n; const f=a*Math.pow(b/a,t)*(1+jit*Math.sin(k/700)); ph+=2*Math.PI*f/sr; const env=Math.min(1,k/(0.02*sr),(n-k)/(0.02*sr));
  s[k]=0.3*env*(F1*Math.sin(ph)+h2*Math.sin(2*ph)+0.5*Math.sin(3*ph)+0.3*Math.sin(4*ph+1))+noise*rnd();}
 const fr=analyze(s,sr); let tot=0,bad=0,gap=0; fr.forEach(f=>{const t=f.t/d; if(t<0.08||t>0.92)return; tot++; if(!f.f0){gap++;return;} const tr=a*Math.pow(b/a,t); if(Math.abs(Math.log2(f.f0/tr))>0.25) bad++;}); return [bad,gap,tot];}
let F1=0.4; let B=0,G=0,T=0; for(const [a,b] of [[230,120],[140,110],[160,220],[300,180],[110,90],[200,200],[95,75],[130,85],[350,250]]) for(const h2 of [0.8,1.6,2.5]) for(const nz of [0.01,0.05,0.12]) for (const f1 of [0.4,0.1,0.02]) if((F1=f1)||1) { const [x,y,z]=run(a,b,h2,nz,0.02); if(x) console.log(a,b,h2,nz,x,z); B+=x; G+=y; T+=z; }
console.log('octave-wrong',B,'gaps',G,'of',T);
