import { analyze, score } from '../../js/voice.js';
const sr=48000;
function synth(segs){ // segs: [dur, f0start, f0end, amp]
  const tot=segs.reduce((s,x)=>s+x[0],0)+0.2; const s=new Float32Array(Math.round(tot*sr)); let ph=0,i=0;
  for(const [d,a,b,amp] of segs){ const n=Math.round(d*sr); for(let k=0;k<n;k++,i++){ const t=k/n; const f=a*Math.pow(b/a,t); ph+=2*Math.PI*f/sr; const env=amp*Math.min(1,k/(0.015*sr),(n-k)/(0.015*sr)+0.35); s[i]=env*(0.6*Math.sin(ph)+0.8*Math.sin(2*ph)+0.3*Math.sin(3*ph)); } }
  return s; }
const ref=150;
const cases={
 '我们 szybko (pół-3 + neutralny)': [[[0.13,140,118,0.3],[0.15,165,150,0.25]],[3,5]],
 '你好 szybko (2+3 po sandhi)': [[[0.14,140,175,0.3],[0.2,130,115,0.25]],[2,3]],
 '老师 szybko (pół-3 + 1)': [[[0.13,135,118,0.3],[0.18,190,190,0.28]],[3,1]],
 '谢谢 (4+neutral)': [[[0.14,210,140,0.3],[0.12,125,118,0.2]],[4,5]],
 '电脑 (4+3) szybko': [[[0.13,210,150,0.3],[0.2,128,112,0.25]],[4,3]],
 '我们 pół-3 płasko średnio': [[[0.1,142,138,0.3],[0.12,162,155,0.25]],[3,5]],
 '好吃 szybko 3+1': [[[0.1,130,124,0.3],[0.14,175,175,0.28]],[3,1]],
 'BŁĘDNY: 我们 wysoko i rośnie': [[[0.13,170,200,0.3],[0.15,165,150,0.25]],[3,5]],
};
for(const [k,[segs,want]] of Object.entries(cases)){ const r=score(analyze(synth(segs),sr),want,ref); console.log(k, r.syl.map(s=>`${s.want}->${s.got}${s.ok?'✓':'✗'}`).join(' ')); }
