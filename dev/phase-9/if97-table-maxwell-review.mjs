// Development-only source cross-check and Maxwell consistency probes.
// IAPWS R7-97(2012), printed pp. 6, 7, 13, 14, 34, 42–43.
// Attribution: International Association for the Properties of Water and Steam.
// No production runtime dependency. Reference formulas may be evaluated just
// beyond stable region boundaries ONLY for the published consistency comparison.
import { readFileSync } from 'node:fs';
const tables = {
  "r1": "0 -2 0.14632971213167\n0 -1 -0.84548187169114\n0 0 -0.37563603672040e1\n0 1 0.33855169168385e1\n0 2 -0.95791963387872\n0 3 0.15772038513228\n0 4 -0.16616417199501e-1\n0 5 0.81214629983568e-3\n1 -9 0.28319080123804e-3\n1 -7 -0.60706301565874e-3\n1 -1 -0.18990068218419e-1\n1 0 -0.32529748770505e-1\n1 1 -0.21841717175414e-1\n1 3 -0.52838357969930e-4\n2 -3 -0.47184321073267e-3\n2 0 -0.30001780793026e-3\n2 1 0.47661393906987e-4\n2 3 -0.44141845330846e-5\n2 17 -0.72694996297594e-15\n3 -4 -0.31679644845054e-4\n3 0 -0.28270797985312e-5\n3 6 -0.85205128120103e-9\n4 -5 -0.22425281908000e-5\n4 -2 -0.65171222895601e-6\n4 10 -0.14341729937924e-12\n5 -8 -0.40516996860117e-6\n8 -11 -0.12734301741641e-8\n8 -6 -0.17424871230634e-9\n21 -29 -0.68762131295531e-18\n23 -31 0.14478307828521e-19\n29 -38 0.26335781662795e-22\n30 -39 -0.11947622640071e-22\n31 -40 0.18228094581404e-23\n32 -41 -0.93537087292458e-25",
  "r2o": "0 -0.96927686500217e1\n1 0.10086655968018e2\n-5 -0.56087911283020e-2\n-4 0.71452738081455e-1\n-3 -0.40710498223928\n-2 0.14240819171444e1\n-1 -0.43839511319450e1\n2 -0.28408632460772\n3 0.21268463753307e-1",
  "r2r": "1 0 -0.17731742473213e-2\n1 1 -0.17834862292358e-1\n1 2 -0.45996013696365e-1\n1 3 -0.57581259083432e-1\n1 6 -0.50325278727930e-1\n2 1 -0.33032641670203e-4\n2 2 -0.18948987516315e-3\n2 4 -0.39392777243355e-2\n2 7 -0.43797295650573e-1\n2 36 -0.26674547914087e-4\n3 0 0.20481737692309e-7\n3 1 0.43870667284435e-6\n3 3 -0.32277677238570e-4\n3 6 -0.15033924542148e-2\n3 35 -0.40668253562649e-1\n4 1 -0.78847309559367e-9\n4 2 0.12790717852285e-7\n4 3 0.48225372718507e-6\n5 7 0.22922076337661e-5\n6 3 -0.16714766451061e-10\n6 16 -0.21171472321355e-2\n6 35 -0.23895741934104e2\n7 0 -0.59059564324270e-17\n7 11 -0.12621808899101e-5\n7 25 -0.38946842435739e-1\n8 8 0.11256211360459e-10\n8 36 -0.82311340897998e1\n9 13 0.19809712802088e-7\n10 4 0.10406965210174e-18\n10 10 -0.10234747095929e-12\n10 14 -0.10018179379511e-8\n16 29 -0.80882908646985e-10\n16 50 0.10693031879409\n18 57 -0.33662250574171\n20 20 0.89185845355421e-24\n20 35 0.30629316876232e-12\n20 48 -0.42002467698208e-5\n21 21 -0.59056029685639e-25\n22 53 0.37826947613457e-5\n23 39 -0.12768608934681e-14\n24 26 0.73087610595061e-28\n24 40 0.55414715350778e-16\n24 58 -0.94369707241210e-6",
  "sat": "0.11670521452767e4 -0.72421316703206e6 -0.17073846940092e2 0.12020824702470e5 -0.32325550322333e7 0.14915108613530e2 -0.48232657361591e4 0.40511340542057e6 -0.23855557567849 0.65017534844798e3",
  "b23": "0.34805185628969e3 -0.11671859879975e1 0.10192970039326e-2"
};
function runReview(source, tables) {
  function assert(ok,msg) { if(!ok) throw Error(msg); }
  // Exact decimal comparison, independent of binary floating-point rounding.
  function canonical(s) {
    const m=/^(-?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(s);
    assert(m&&m[2]+(m[3]||"")!=="","decimal "+s);
    let digits=(m[2]+(m[3]||"")).replace(/^0+/,"");
    let exponent=Number(m[4]||0)-(m[3]||"").length;
    if(!digits) return "0";
    while(digits.endsWith("0")){digits=digits.slice(0,-1);exponent++}
    return m[1]+digits+"e"+exponent;
  }
  let termCount=0, fieldCount=0;
  for (const [label, expected, actual] of [
    ["Table 2",tables.r1,source.match(/R1 = '''([\s\S]*?)'''/)[1]],
    ["Table 10",tables.r2o,source.match(/R2O = '''([\s\S]*?)'''/)[1]],
    ["Table 11",tables.r2r,source.match(/R2R = '''([\s\S]*?)'''/)[1]],
    ["Table 34",tables.sat.replace(/ /g,"\n"),source.match(/SAT='([^']+)'/)[1].replace(/ /g,"\n")],
    ["Table 1 forward",tables.b23.replace(/ /g,"\n"),source.match(/b1,b2,b3=map\(m.mpf,\[([^\]]+)\]\)/)[1].replace(/'/g,"").split(",").join("\n")]
  ]) {
    const exp=expected.trim().split("\n"), act=actual.trim().split("\n");
    assert(exp.length===act.length,label+" row count");
    for(let i=0;i<exp.length;i++){
      const e=exp[i].split(/\s+/), a=act[i].split(/\s+/);
      assert(e.length===a.length,label+" column count");
      for(let j=0;j<e.length;j++) {assert(canonical(e[j])===canonical(a[j]),`${label} row ${i+1}, field ${j+1}: ${e[j]} vs ${a[j]}`);fieldCount++}
      termCount++;
    }
  }
  const parse=s=>s.split("\n").map(x=>x.split(/\s+/).map(Number));
  const a=parse(tables.r1),o=parse(tables.r2o),b=parse(tables.r2r),ns=tables.sat.split(" ").map(Number);
  function ps(T){const [n1,n2,n3,n4,n5,n6,n7,n8,n9,n10]=ns, t=T+n9/(T-n10), A=t*t+n1*t+n2,B=n3*t*t+n4*t+n5,C=n6*t*t+n7*t+n8;return 1e6*(2*C/(-B+Math.sqrt(B*B-4*A*C)))**4}
  function gamma(p,T,reg){const t=(reg===1?1386:540)/T,pi=p/(reg===1?16.53e6:1e6);return reg===1?a.reduce((s,[i,j,n])=>s+n*(7.1-pi)**i*(t-1.222)**j,0):Math.log(pi)+o.reduce((s,[j,n])=>s+n*t**j,0)+b.reduce((s,[i,j,n])=>s+n*pi**i*(t-.5)**j,0)}
  function dg(p,T){return 461.526*T*(gamma(p,T,1)-gamma(p,T,2))}
  function bisect(f,l,u){let fl=f(l),fu=f(u);assert(Number.isFinite(fl)&&Number.isFinite(fu)&&fl*fu<0,"Maxwell bracket");for(let i=0;i<80;i++){const m=l+(u-l)/2;if(m===l||m===u)return m;const fm=f(m);assert(Number.isFinite(fm),"Maxwell residual");if(fm===0)return m;if(Math.sign(fm)===Math.sign(fl)){l=m;fl=fm}else u=m}return l+(u-l)/2}
  const probes=[];
  for(const T of [273.16,300,350,400,450,500,550,600,623.15]){
    const p=ps(T),pm=bisect(q=>dg(q,T),p*.999,p*1.001),tm=bisect(t=>dg(p,t),T-.3,T+.3);
    const dpPct=100*(pm-p)/p,dTPct=100*(tm-T)/T,deltaG=dg(p,T);
    assert(Math.abs(dpPct)<=.05&&Math.abs(dTPct)<=.02&&Math.abs(deltaG)<=200,"Prague limits");
    assert(Math.abs(dg(pm,T))<1e-6&&Math.abs(dg(p,tm))<1e-6,"Maxwell root residual");
    probes.push({T,p,dpPct,dTPct,deltaG});
  }
  return {termCount,fieldCount,probes};
}
console.log(JSON.stringify(runReview(readFileSync(new URL('./if97-gibbs-reference.py',import.meta.url),'utf8'),tables),null,2));
