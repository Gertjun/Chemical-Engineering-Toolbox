// Development-only static count for IF97 guarded floor/ceil operations.
// Bound applies to the specific algorithm and source transcription reviewed.
// Not a wall-time, total-operation or native-memory proof.
import {readFileSync} from 'node:fs';
function divisionBudget(source){
  // Static conservative count for floor/ceil calls in the frozen IF97
  // development algorithm. Does not count BigInt division inside isqrt,
  // elapsed time, memory, or unguarded reference harness work.
  const raw=name=>source.match(new RegExp(name+" = '''([\\s\\S]*?)'''"))[1].trim().split("\n").map(row=>row.trim().split(/\s+/));
  const r1=raw("R1").map(([i,j])=>[+i,+j]),r2=raw("R2R").map(([i,j])=>[+i,+j]),r0=raw("R2O").map(([j])=>[0,+j]);
  if(r1.length!==34||r2.length!==43||r0.length!==9)throw Error("rows");
  function pow(n){if(!Number.isInteger(n)||Math.abs(n)>64)throw Error("power budget");const m=Math.abs(n);if(m===0)return 0;let k=m,ones=0;while(k){ones+=k%2;k=Math.floor(k/2)}return 8*(ones+Math.floor(Math.log2(m))+(n<0?1:0))}
  function terms(rows,cp){return rows.reduce((s,[i,j])=>s+16+pow(i)+pow(j)+(i?26+pow(i-1)+pow(j):0)+(j?26+pow(i)+pow(j-1):0)+(cp&&j!==0&&j!==1?26+pow(i)+pow(j-2):0),0)}
  // Each dec/binary conversion: 2 floor/ceil, each interval mul/div: 8.
  // log: two endpoints, each one exact rational conversion, 100 series
  // steps, final multiply and range reduction. sqrt is separate.
  const series=8+2+8+100*(10+8)+10,log=2*(2+series+10);
  const post=8+18+16+8+16+8,cpCost=16+pow(2);
  const state=(region,cp)=>20+(region===1?4:2)+post+(cp?cpCost:0)+(region===1?terms(r1,cp):log+8+terms(r0,cp)+terms(r2,cp));
  const ps=8+pow(2)+8+16+16+pow(2)+8+10+10+8+pow(4)+10;
  const direct=10+pow(2)+8+16+16+pow(2)+8+10+18+8+pow(2)+10+10;
  const verifiedInverse=direct+2+ps+10+ps+2;
  const quality=state(1,false)+state(2,false)+4*16+8;
  const budgets={pT_R1:state(1,true),pT_R2:state(2,true),classify:4+ps+24,ps,verifiedInverse,quality_T:2+ps+2+quality,quality_p:2+verifiedInverse+2+quality};
  // Every individual top-level bounded call is below the existing
  // 100000 floor/ceil guard. Account for classification separately.
  if(Object.values(budgets).some(n=>n>=100000))throw Error("static budget");
  return {budgets,logSeries:series,log,max:Math.max(...Object.values(budgets)),limit:100000};
}
console.log(JSON.stringify(divisionBudget(readFileSync(new URL('./if97-gibbs-reference.py',import.meta.url),'utf8')),null,2));

// Additional proof of region boundary monotonicity and bounded SI output envelopes.
// This is an offline development proof, not a production evaluator.
await import('./if97-saturation-monotonic-review.mjs');
await import('./if97-domain-envelope-review.mjs');
