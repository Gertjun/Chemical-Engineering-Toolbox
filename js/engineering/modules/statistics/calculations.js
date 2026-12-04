import {finite,checked,fail} from '../../units/quantities.js';
export const VERSION='1.0.0';
const mul=(a,b)=>checked(a*b,a!==0&&b!==0);
const div=(a,b)=>{if(b===0)fail('singular','Nulnoemer.');return checked(a/b,a!==0);};
const add=(a,b)=>checked(a+b);
const sub=(a,b)=>checked(a-b);
const sq=x=>mul(x,x);
const ok=(values,warnings=[])=>({status:warnings.length?'warning':'valid',values,warnings});
function data(a,min=1,max=10000){if(!Array.isArray(a)||a.length<min||a.length>max)fail('rows','Ongeldig aantal waarnemingen (min '+min+', max '+max+').');return Array.from(a,finite);}
function sum(a){let s=0,c=0;for(const x of a){finite(x);const t=add(s,x);c=add(c,Math.abs(s)>=Math.abs(x)?add(sub(s,t),x):add(sub(x,t),s));s=t;}return add(s,c);}
function bounds(a){let min=a[0],max=a[0];for(const v of a){min=Math.min(min,v);max=Math.max(max,v);}return {min,max};}
function centered(a){
 const origin=a[0],offsets=a.map(x=>sub(x,origin)),scale=Math.max(...offsets.map(Math.abs));
 if(scale===0)return {mean:origin,origin,scale:0,offset:0,normalized:a.map(()=>0)};
 const normalized=offsets.map(x=>div(x,scale)),offset=div(sum(normalized),a.length);
 const mean=add(origin,mul(scale,offset));
 return {origin,scale,offset,mean,normalized:normalized.map(x=>sub(x,offset))};
}
function average(a){return centered(a).mean;}
const quantile=(a,q)=>{const i=(a.length-1)*q,j=Math.floor(i),r=i-j;return j===a.length-1?a[j]:add(a[j],mul(r,sub(a[j+1],a[j])));};
export function describe({values,basis}){
 const a=data(values),n=a.length;
 if(!['sample','population'].includes(basis)||basis==='sample'&&n<2)fail('basis','Steekproefvariantie vereist minimaal twee waarden.');
 const c=centered(a),s=c.scale===0?0:mul(c.scale,Math.sqrt(div(sum(c.normalized.map(sq)),basis==='sample'?n-1:n)));
 const sorted=[...a].sort((a,b)=>a-b),{min,max}=bounds(a);
 return ok({n,mean:c.mean,min,max,range:sub(max,min),median:quantile(sorted,.5),q1:quantile(sorted,.25),q3:quantile(sorted,.75),variance:sq(s),sd:s,basis},s===0?['Alle waarden gelijk; spreiding nul, geen capability-afleiding.']:[]);
}
// Two-column QR after centering and scaling the predictor. The constant
// column and centered predictor are orthogonal; no normal-equation matrix.
export function regression({x,y,target}){
 x=data(x,3);y=data(y,3);if(x.length!==y.length)fail('rows','Aantal x- en y-waarden verschilt.');
 const cx=centered(x),cy=centered(y),{min,max}=bounds(x),n=x.length;
 if(cx.scale===0)fail('singular','Constante x: regressie niet identificeerbaar.');
 const offsetRatio=Math.max(Math.abs(min),Math.abs(max))/cx.scale;
 if(!Number.isFinite(offsetRatio)||offsetRatio>1e8)fail('conditioning','X-oorsprong te ver van spreiding; herdefinieer x met expliciete referentie.');
 finite(target);if(target<min||target>max)fail('range','Voorspelling buiten gemeten x-bereik.');
 const norm=Math.sqrt(sum(cx.normalized.map(sq)));
 if(norm===0)fail('singular','Geen identificeerbare x-spreiding.');
 const q=cx.normalized.map(v=>div(v,norm));
 const coeff=sum(q.map((v,i)=>mul(v,cy.normalized[i])));
 const scaledSlope=div(coeff,norm),slope=cy.scale===0?0:div(mul(cy.scale,scaledSlope),cx.scale);
 const intercept=sub(cy.mean,mul(slope,cx.mean));
 const residual=cy.normalized.map((v,i)=>sub(v,mul(scaledSlope,cx.normalized[i])));
 const rn=Math.sqrt(sum(residual.map(sq))),sse=cy.scale===0?0:sq(mul(cy.scale,rn));
 const sst=sum(cy.normalized.map(sq));
 const r2=sst===0?null:sub(1,div(sum(residual.map(sq)),sst));
 if(r2!==null&&(r2< -1e-12||r2>1))fail('residual','Regressieresidu buiten fysieke grenzen.');
 const residualSD=cy.scale===0?0:mul(cy.scale,div(rn,Math.sqrt(n-2)));
 const slopeSE=div(residualSD,mul(cx.scale,norm));
 const interceptSE=mul(residualSD,Math.hypot(1/Math.sqrt(n),div(div(cx.mean,cx.scale),norm)));
 const predict=v=>add(cy.mean,mul(slope,sub(sub(v,cx.origin),mul(cx.scale,cx.offset))));
 return ok({n,slope,intercept,r2:r2===null?null:Math.max(0,r2),residualSD,slopeSE,interceptSE,sse,prediction:predict(target),xMin:min,xMax:max,xReference:cx.mean,yReference:cy.mean,offsetRatio,points:x.map((v,i)=>({x:v,y:y[i],fitted:predict(v)}))},['Ongewogen rechte met intercept; geen bewijs van causaliteit, lineariteit, onafhankelijke/homoscedastische residuen of voorspellingsinterval.',...(r2===null?['Constante y: R² niet gedefinieerd.']:[]),...(offsetRatio>1e4?['Intercept bij x=0 gevoelig voor afstand tot meetbereik; gebruik gecentreerde voorspelling.']:[])]);
}
export function interpolate({x,y,target}){
 x=data(x,2);y=data(y,2);if(x.length!==y.length)fail('rows','Aantal x- en y-waarden verschilt.');
 for(let i=1;i<x.length;i++)if(x[i]<=x[i-1])fail('order','X moet strikt stijgend zijn; geen stilzwijgend sorteren of dubbelen.');
 finite(target);if(target<x[0]||target>x.at(-1))fail('range','Geen extrapolatie.');
 let j=1;while(j<x.length-1&&target>x[j])j++;
 const i=j-1,weight=div(sub(target,x[i]),sub(x[j],x[i]));
 return ok({prediction:weight===0?y[i]:weight===1?y[j]:add(y[i],mul(weight,sub(y[j],y[i]))),xLow:x[i],xHigh:x[j],weight},['Stuksgewijs lineair; geen model- of interpolatieonzekerheid geschat.']);
}
// Strict symmetric correlation matrix, positive semidefinite via Cholesky.
// Tiny negative pivots are not silently clipped: reject ill-conditioned input,
// except exact zero pivots with exact compatible residuals (perfect correlation).
export function uncertainty({u,sensitivity,correlation,mode,coverage,confirmed,source}){
 if(confirmed!==true||typeof source!=='string'||!source.trim())fail('context','Bevestig model, eenheden en herkomst van onzekerheden.');
 u=data(u,1,10);sensitivity=data(sensitivity,1,10);
 const n=u.length;if(sensitivity.length!==n||u.some(v=>v<0))fail('domain','Standaardonzekerheden niet-negatief; overeenkomstige gevoeligheden vereist.');
 finite(coverage);if(coverage<=0)fail('domain','Dekkingsfactor positief.');
 if(mode==='independent'){if(correlation!==undefined)fail('basis','Onafhankelijke modus accepteert geen correlatiematrix.');correlation=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?1:0));}
 else if(mode!=='correlated')fail('basis','Kies onafhankelijk of gecorreleerd.');
 if(!Array.isArray(correlation)||correlation.length!==n)fail('matrix','Volledige correlatiematrix vereist.');
 const R=Array.from(correlation,row=>data(row,n,n));
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(Math.abs(R[i][j])>1||R[i][j]!==R[j][i]||i===j&&R[i][j]!==1)fail('matrix','Correlaties symmetrisch, diagonaal 1, interval [-1,1].');
 const L=Array.from({length:n},()=>Array(n).fill(0));
 for(let i=0;i<n;i++)for(let j=0;j<=i;j++){
  const s=sub(R[i][j],sum(Array.from({length:j},(_,k)=>mul(L[i][k],L[j][k]))));
  if(i===j){if(s<0)fail('matrix','Correlatiematrix niet positief semidefiniet of numeriek onbeslist.');L[i][j]=Math.sqrt(s);}
  else if(L[j][j]===0){if(s!==0)fail('matrix','Singuliere correlatiematrix inconsistent.');}
  else L[i][j]=div(s,L[j][j]);
 }
 const weighted=u.map((v,i)=>mul(v,sensitivity[i]));
 const covariance=R.map((row,i)=>row.map((r,j)=>r===0?0:mul(mul(u[i],u[j]),r)));
 const terms=Array.from({length:n},(_,j)=>sum(weighted.map((v,i)=>mul(v,L[i][j]))));
 const uc=finite(Math.hypot(...terms)),variance=sq(uc);
 return ok({uc,variance,expanded:mul(coverage,uc),coverage,weighted,covariance},['Eerste-orde GUM-propagatie, gevoeligheden in gemeenschappelijke coherente SI-basis; dekkingsfactor is geen automatisch betrouwbaarheidsniveau.',...(uc===0?['Nul gecombineerde onzekerheid volgens opgegeven model; geen bewijs van afwezigheid van overige onzekerheidsbronnen.']:[])]);
}
const FACTORS=Object.freeze({2:[1.128,1.880,0,3.267],3:[1.693,1.023,0,2.575],4:[2.059,.729,0,2.282],5:[2.326,.577,0,2.115],6:[2.534,.483,0,2.004],7:[2.704,.419,.076,1.924],8:[2.847,.373,.136,1.864],9:[2.970,.337,.184,1.816],10:[3.078,.308,.223,1.777]});
function chartSeries(values,indices,center,lower,upper,baseline){
 return {center,lower,upper,points:values.map((value,i)=>({index:indices[i],value,baseline:indices[i]<=baseline,signal:value<lower||value>upper}))};
}
export function controlChart({values,mode,subgroupSize,baseline,confirmed}){
 if(confirmed!==true)fail('context','Bevestig chronologische volgorde, rationele subgroepen en modelaannames.');
 const a=data(values,2);
 if(!['imr','xbar'].includes(mode))fail('basis','Kies I-MR of Xbar-R.');
 const size=mode==='imr'?1:subgroupSize;
 if(!Number.isInteger(size)||size<1||size>10||mode==='xbar'&&size<2||a.length%size!==0)fail('rows','Volledige even grote subgroepen (2–10) vereist.');
 const groups=a.length/size;
 if(!Number.isInteger(baseline)||baseline<2||baseline>groups)fail('baseline','Baseline moet 2–'+groups+' opeenvolgende eerste punten/subgroepen omvatten.');
 const means=[],ranges=[],rangeIndices=[];
 if(mode==='imr'){means.push(...a);for(let i=1;i<a.length;i++){ranges.push(Math.abs(sub(a[i],a[i-1])));rangeIndices.push(i+1);}}
 else for(let i=0;i<a.length;i+=size){const group=a.slice(i,i+size),b=bounds(group);means.push(average(group));ranges.push(sub(b.max,b.min));rangeIndices.push(i/size+1);}
 const center=average(means.slice(0,baseline)),rbar=average(ranges.slice(0,mode==='imr'?baseline-1:baseline));
 if(rbar===0)fail('singular','Gemiddelde (moving) range nul; procesvariatie en regelgrenzen niet schatbaar.');
 const [d2,A2,D3,D4]=FACTORS[mode==='imr'?2:size],sigma=div(rbar,d2);
 const half=mode==='imr'?mul(3,sigma):mul(A2,rbar),lower=sub(center,half),upper=add(center,half);
 if(lower===center||upper===center)fail('conditioning','Regelgrenzen niet numeriek onderscheidbaar.');
 const main=chartSeries(means,means.map((_,i)=>i+1),center,lower,upper,baseline),range=chartSeries(ranges,rangeIndices,rbar,mul(D3,rbar),mul(D4,rbar),baseline);
 const signals=[...main.points,...range.points].filter(p=>p.signal).length;
 return ok({mode,size,baseline,observations:baseline*size,center,rbar,sigma,main,range,signals},['Vaste grenzen uitsluitend uit de eerste baseline; signaalregel: strikt buiten 3σ-grenzen (range-factoren tabel afgerond). Geen trends/runs getest; geen signaal bewijst geen stabiliteit.',...(baseline<25?['Kleine voorlopige baseline; niet voor definitieve procesbeoordeling.']:[])]);
}
export function capability(x){
 const r=controlChart(x).values;
 if(r.observations<=100||r.baseline<25)fail('stability','Minimaal 101 baseline-waarnemingen en 25 baseline-punten/subgroepen vereist.');
 if(r.signals!==0)fail('stability','Regelkaartsignalen aanwezig: geen Cp/Cpk.');
 if(x.stable!==true||typeof x.evidence!=='string'||!x.evidence.trim())fail('stability','Gedocumenteerde onafhankelijke stabiliteits-, normaliteits- en onafhankelijkheidsbeoordeling vereist.');
 finite(x.lsl);finite(x.usl);if(x.usl<=x.lsl)fail('domain','USL moet groter zijn dan LSL.');
 const cpu=div(sub(x.usl,r.center),mul(3,r.sigma)),cpl=div(sub(r.center,x.lsl),mul(3,r.sigma));
 return ok({...r,cp:div(sub(x.usl,x.lsl),mul(6,r.sigma)),cpk:Math.min(cpu,cpl),cpu,cpl,lsl:x.lsl,usl:x.usl},['Conditionele schatting met within-sigma uit baseline, niet Pp/Ppk. Opgegeven stabiliteitsbewijs niet onafhankelijk geauthenticeerd. Geen capability-vrijgave, defectkans of betrouwbaarheidsinterval.']);
}
