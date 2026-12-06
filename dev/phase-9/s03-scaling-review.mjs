// Development-only S03 scaling arithmetic probes, not a regression solver.
function scalingReview(){
 const must=(v,m)=>{if(!v)throw Error(m)};
 // These are arithmetic probes, not a fit, input acceptance policy or production routine.
 function scaleProbe(x,y,start,lower,upper){
  if(x.length!==y.length||x.length<3||![...x,...y,...start,...lower,...upper].every(Number.isFinite))return "invalid-input";
  const sx=Math.max(...x.map(Math.abs)),sy=Math.max(...y.map(Math.abs));
  if(!(sx>0&&sy>0))return "scale";
  if(lower.some((v,i)=>!(v<upper[i])||start[i]<v||start[i]>upper[i]))return "bounds";
  const X=x.map(v=>v/sx),Y=y.map(v=>v/sy);
  const transform=v=>[v[0]/sy,v[1]*sx],q=transform(start),l=transform(lower),u=transform(upper);
  const pairs=[...x.map((v,i)=>[v,X[i]]),...y.map((v,i)=>[v,Y[i]]),...start.map((v,i)=>[v,q[i]]),...lower.map((v,i)=>[v,l[i]]),...upper.map((v,i)=>[v,u[i]])];
  if(pairs.some(([a,b])=>!Number.isFinite(b)||(a!==0&&b===0)))return "representation";
  if(l.some((v,i)=>!(v<u[i])||q[i]<v||q[i]>u[i]))return "scaled-bounds";
  // Compare distinct coordinates (not just adjacent input order).
  // Collision is conservatively flagged; future policy may use certified higher precision.
  const collision=(a,b)=>{const seen=new Map();for(let i=0;i<a.length;i++){if(seen.has(b[i])&&seen.get(b[i])!==a[i])return true;seen.set(b[i],a[i])}return false};
  if(collision(x,X)||collision(y,Y))return "scaled-collision";
  return "structural-pass"; // Not a numerical error-budget or solver PASS.
 }
 const pos=scaleProbe([0,1,2],[6,9,6],[7,0],[1,-1],[10,1]);must(pos==="structural-pass","regular");
 const loseX=scaleProbe([1e-200,1,1e200],[1,2,3],[2,0],[1,-1],[3,1]);must(loseX==="representation","x lost");
 const loseY=scaleProbe([0,1,2],[1e-200,1,1e200],[2,0],[1,-1],[3,1]);must(loseY==="representation","y lost");
 const loseBounds=scaleProbe([0,1,2],[1e308,1e308,1e308],[1e-100,0],[1e-100,-1],[2e-100,1]);must(loseBounds==="representation","bound lost");
 const overflowB=scaleProbe([0,1,1e200],[1,2,3],[2,0],[1,-1e200],[3,1e200]);must(overflowB==="representation","parameter overflow");
 const zeroX=scaleProbe([0,0,0],[1,2,3],[2,0],[1,-1],[3,1]);must(zeroX==="scale","zero x");
 const zeroY=scaleProbe([0,1,2],[0,0,0],[2,0],[1,-1],[3,1]);must(zeroY==="scale","zero y");
 const outStart=scaleProbe([0,1,2],[6,9,6],[12,0],[1,-1],[10,1]);must(outStart==="bounds","start");
 const inputCollapse=scaleProbe([0,1,2],[6,9,6],[1,0],[1,-1],[1,1]);must(inputCollapse==="bounds","bounds equal");
 // Reciprocals can overflow even when a direct quotient is representable.
 const sy=1e-310,a=1e-310;must(!Number.isFinite(a*(1/sy))&&a/sy===1,"reciprocal overflow");
 // At least one scaled residual square can underflow before restoration to SI.
 // This case starts with synthetic scaled residuals, not an actual fit.
 const residuals=[1e-200,-2e-200,3e-200],Sy=1e200;
 const naive=residuals.reduce((s,v)=>s+v*v,0)*Sy*Sy;
 const maxR=Math.max(...residuals.map(Math.abs)),base=maxR*Sy;
 const stable=base*base*residuals.reduce((s,v)=>s+(v/maxR)**2,0);
 must(naive===0&&Math.abs(stable-14)<=1e-12*14,"SSE loss");
 // Discover an actual collision between distinct normal binary64 data values.
 const next=x=>{const b=new DataView(new ArrayBuffer(8));b.setFloat64(0,x);b.setBigUint64(0,b.getBigUint64(0)+1n);return b.getFloat64(0)};
 let collision=null;
 for(const scale of [3,7,10,11,100,1e100]){let x=0.1;for(let i=0;i<10000;i++){const y=next(x);if(x/scale===y/scale){collision={x,y,scale,scaled:x/scale};break}x=y}if(collision)break}
 must(collision!==null,"expected collision");
 const status=scaleProbe([collision.x,collision.y,collision.scale],[1,2,3],[2,0],[1,-1],[3,1]);
 must(status==="scaled-collision","nonzero collision");
 return{regular:pos,loseX,loseY,loseBounds,overflowB,zeroX,zeroY,outStart,inputCollapse,reciprocalProduct:String(a*(1/sy)),directQuotient:a/sy,naiveSSE:naive,scaledNormSSE:stable,referenceSSE:14,collision,status};
}
console.log(JSON.stringify(scalingReview(),null,2));
