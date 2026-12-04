import {toSI,fromSI,getUnit} from './units/registry.js';
import {fail,UnitError,finite,VERSION} from './units/quantities.js';
function normalize(fields,raw,root=raw){
 if(!raw||typeof raw!=='object')fail('input','Invoer ontbreekt.');
 const result={};
 for(const f of fields){
  if(f.when&&root[f.when[0]]!==f.when[1]||f.unless&&root[f.unless[0]]===f.unless[1])continue;
  const v=raw[f.id];
  if(f.type==='rows'){
   if(!Array.isArray(v)||v.length<f.min||v.length>f.max)fail('rows','Ongeldig aantal rijen.');
   result[f.id]=Array.from(v,r=>normalize(f.fields,r,root));
  }else if(f.type==='number'){
   if(f.units){
    if(!v||!f.units.includes(v.unit)||getUnit(v.unit).kind!==f.kind)fail('unit','Ongeldige eenheid: '+f.label);
    result[f.id]=toSI(v.value,v.unit);
   }else{finite(v);result[f.id]=finite(v*(f.factor??1));if(v!==0&&result[f.id]===0)fail('underflow','Getal buiten numeriek bereik.');}
  }else if(f.type==='choice'){
   if(!f.options.some(([key])=>key===v))fail('input','Kies '+f.label);
   result[f.id]=v;
  }else if(f.type==='text'){
   if(typeof v!=='string'||!v.trim())fail('input','Vul '+f.label+' in.');
   result[f.id]=v.trim();
  }else if(f.type==='check'){if(typeof v!=='boolean')fail('input','Bevestiging ontbreekt.');result[f.id]=v;}
 }
 return result;
}
function verify(v){if(typeof v==='number')finite(v);else if(Array.isArray(v))v.forEach(verify);else if(v&&typeof v==='object')Object.values(v).forEach(verify);}
export function executeMethod(methods,id,raw,warningCode='balance-warning'){
 const method=methods.find(m=>m.id===id);
 if(!method)return {status:'unavailable',diagnostics:[{code:'method',message:'Onbekende methode.'}]};
 try{const inputsSI=normalize(method.fields,raw);const r=method.calculate(inputsSI);verify(r.values);
 return {status:r.status,methodId:id,methodVersion:method.version,unitRegistryVersion:VERSION,inputsSI,valuesSI:r.values,diagnostics:r.warnings.map(message=>({code:warningCode,message})),references:method.sourceRefs};
 }catch(e){if(!(e instanceof UnitError))throw e;return {status:e.code==='nonconverged'?'nonconverged':'invalid',methodId:id,methodVersion:method.version,diagnostics:[{code:e.code,message:e.message}]};}
}
export function displayValue(value,output){
 if(value===null)return {value:'Niet gedefinieerd',symbol:''};
 if(typeof value==='boolean')return {value:value?'Ja':'Nee',symbol:''};
 if(Array.isArray(value))return {value:value.join(', '),symbol:''};
 if(typeof value!=='number')return {value:String(value),symbol:''};
 // Signed component changes/accumulation and residuals have physical signed semantics.
 const u=output.unit?getUnit(output.unit):null;
 if(u&&['mass','amount'].includes(u.kind)&&value<0)return {value:value/u.scaleToSI,symbol:u.symbol};
 return {value:u?fromSI(value,u.id):value*(output.factor??1),symbol:u?.symbol??output.suffix??''};
}
