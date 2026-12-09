// T08 saturation monotonicity proof, development only. Attribution: International Association for the Properties of Water and Steam, IAPWS R7-97(2012).
import {readFileSync} from 'node:fs';
function saturationMonotonic(source){
 const S=10n**60n,need=(x,m)=>{if(!x)throw Error(m)},min=a=>a.reduce((x,y)=>x<y?x:y),max=a=>a.reduce((x,y)=>x>y?x:y);
 function floor(a,b){need(b>0n,'denominator');return a/b-(a<0n&&a%b!==0n?1n:0n)}
 const ceil=(a,b)=>-floor(-a,b),rat=(a,b)=>[floor(a*S,b),ceil(a*S,b)];
 function dec(s){const m=/^(-?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(s);need(m,'decimal');const k=60+Number(m[4]||0)-(m[3]||'').length;need(k>=0,'grid');const a=BigInt(m[1]+(m[2]||'0')+(m[3]||''))*10n**BigInt(k);return[a,a]}
 const zero=[0n,0n],one=[S,S],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],neg=a=>[-a[1],-a[0]],sub=(a,b)=>add(a,neg(b));
 function mul(a,b){const p=a.flatMap(x=>b.map(y=>x*y));return[floor(min(p),S),ceil(max(p),S)]}
 function div(a,b){if(b[1]<0n)return div(neg(a),neg(b));need(b[0]>0n,'positive divisor');const p=a.flatMap(x=>b.map(y=>floor(x*S,y))),q=a.flatMap(x=>b.map(y=>ceil(x*S,y)));return[min(p),max(q)]}
 function isqrt(x){need(x>=0n,'sqrt');if(x===0n)return 0n;let a=1n<<BigInt(Math.ceil(x.toString(2).length/2));for(let i=0;i<32;i++){const b=(a+x/a)>>1n;if(b>=a){need(a*a<=x&&(a+1n)*(a+1n)>x,'sqrt invariant');return a}a=b}throw Error('sqrt budget')}
 function sqrt(a){const l=isqrt(a[0]*S),u=isqrt(a[1]*S);return[l,u*u===a[1]*S?u:u+1n]}
 const k=v=>[dec(v),zero],plus=(a,b)=>[add(a[0],b[0]),add(a[1],b[1])],minus=a=>[neg(a[0]),neg(a[1])],diff=(a,b)=>plus(a,minus(b));
 const times=(a,b)=>[mul(a[0],b[0]),add(mul(a[1],b[0]),mul(a[0],b[1]))];
 const divide=(a,b)=>[div(a[0],b[0]),div(sub(mul(a[1],b[0]),mul(a[0],b[1])),mul(b[0],b[0]))];
 const root=a=>{const r=sqrt(a[0]);return[r,div(a[1],mul(dec('2'),r))]};
 const square=a=>times(a,a);
 const [n1,n2,n3,n4,n5,n6,n7,n8,n9,n10]=source.match(/^SAT='([^']+)'/m)[1].split(' ').map(k);
 function ps(t){const th=plus(t,divide(n9,diff(t,n10))),th2=square(th),A=plus(plus(th2,times(n1,th)),n2),B=plus(plus(times(n3,th2),times(n4,th)),n5),C=plus(plus(times(n6,th2),times(n7,th)),n8);return square(square(divide(times(k('2'),C),plus(minus(B),root(diff(square(B),times(k('4'),times(A,C))))))))}
 let cells=0,splits=0,maxDepth=0,lo=null,hi=null;
 function cell(a,b,d=0){
  let out;try{out=ps([[rat(a,10000n)[0],rat(b,10000n)[1]],one])}catch(e){if(d>=8)throw e}
  if(!out||out[0][0]<=0n||out[1][0]<=0n){
   need(d<8&&b-a>1n,'monotonic unresolved');splits++;let m=(a+b)/2n;cell(a,m,d+1);cell(m,b,d+1);return
  }
  cells++;maxDepth=Math.max(maxDepth,d);lo=lo===null?out[1][0]:min([lo,out[1][0]]);hi=hi===null?out[1][1]:max([hi,out[1][1]]);
 }
 for(let a=2731600n;a<6231500n;){const b=min([a+2500n,6231500n]);cell(a,b);a=b}
 const b23=add(dec('-1.1671859879975'),mul(dec('.0020385940078652'),[dec('623.15')[0],dec('863.15')[1]]));need(b23[0]>0n,'B23 monotonic');
 return {cells,splits,maxDepth,minDerivativeMPaPerK:Number(lo)/Number(S),maxDerivativeMPaPerK:Number(hi)/Number(S),minB23DerivativeMPaPerK:Number(b23[0])/Number(S)};
}
console.log(JSON.stringify(saturationMonotonic(readFileSync(new URL('./if97-gibbs-reference.py',import.meta.url),'utf8')),null,2));
