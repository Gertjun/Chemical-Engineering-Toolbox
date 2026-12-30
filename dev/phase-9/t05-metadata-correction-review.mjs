// T05-R03: development-only metadata and explicit-edit contract experiment.
function review(){
  // Development-only contract experiment; not an accepted T05 input policy.
  const need=(c,m)=>{if(!c)throw Error(m)};
  const Q=10n**18n;
  // Exact decimal fraction parser for deliberately bounded synthetic fixtures.
  function frac(t){
    if(!t||typeof t.raw!=='string'||!['.',','].includes(t.locale)||!['w','pctw','x','pctx','ppmw','ppmx'].includes(t.unit))throw Error('fraction');
    const s=t.raw.trim().replace(t.locale===','?',':'\u0000','.');
    if(t.locale===','&&t.raw.includes('.'))throw Error('fraction');
    const m=/^([0-9]+)(?:\.([0-9]+))?$/.exec(s);
    if(!m)throw Error('fraction');
    const f=m[2]||'',k=f.length+(t.unit.startsWith('pct')?2:t.unit.startsWith('ppm')?6:0);
    if(k>18||m[1].length>8)throw Error('fraction-budget');
    const n=BigInt(m[1]+f)*10n**BigInt(18-k);
    if(n>Q)throw Error('fraction-range');return n;
  }
  const clone=o=>JSON.parse(JSON.stringify(o));
  const canonical=s=>typeof s==='string'&&s.length>0&&s.length<=100&&/^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/.test(s);
  function source(s){
    // Structural completeness, not authenticity, source rights or scientific validity.
    return s&&canonical(s.id)&&canonical(s.revision)&&typeof s.citation==='string'&&s.citation.trim().length>0&&s.citation.length<=500;
  }
  const basis=t=>['w','pctw','ppmw'].includes(t.unit)?'mass':'mole';
  function classify(d){
    if(!d||!['ideal-gas','additive-liquid-volume'].includes(d.variant)||!['mass','mole'].includes(d.basis)||!Array.isArray(d.components)||d.components.length<2||d.components.length>10)return 'scope';
    if(d.assumptions?.noReaction!==true||d.assumptions?.singlePhase!==true||d.assumptions?.idealMixing!==true)return 'assumptions';
    if(d.variant==='ideal-gas'&&d.assumptions?.compatibleEnthalpyReference!==true)return 'assumptions';
    if(d.variant==='additive-liquid-volume'&&d.assumptions?.zeroExcessVolume!==true)return 'assumptions';
    if(!canonical(d.stateId)||!canonical(d.enthalpyReferenceId)&&d.variant==='ideal-gas')return 'state-reference';
    const ids=new Set(),values=[];
    for(const c of d.components){
      if(!canonical(c?.id)||ids.has(c.id))return 'component-identity';ids.add(c.id);
      if(!c.fraction||basis(c.fraction)!==d.basis)return 'fraction-basis';
      try{values.push(frac(c.fraction))}catch(e){return e.message}
      if(c.stateId!==d.stateId||c.phase!==(d.variant==='ideal-gas'?'gas':'liquid'))return 'state-phase';
      const properties=d.variant==='ideal-gas'?['molarMass','cp','h']:['molarMass','density'];
      for(const k of properties){
        const p=c.properties?.[k];
        if(!p||!source(p.source)||p.stateId!==d.stateId)return 'property-source-state';
        if(typeof p.si!=='number'||!Number.isFinite(p.si)||p.si!==0&&Math.abs(p.si)<2.2250738585072014e-308||k!=='h'&&p.si<=0)return 'property-value';
        if(k==='h'&&p.referenceId!==d.enthalpyReferenceId)return 'enthalpy-reference';
      }
      if(d.variant==='additive-liquid-volume'&&('h' in c.properties||'cp' in c.properties))return 'variant-property';
    }
    const total=values.reduce((s,n)=>s+n,0n),delta=total-Q;
    if(delta>1000000n||delta< -1000000n)return 'outside-tolerance';
    if(delta!==0n)return 'explicit-correction';
    return 'structural-preflight-only';
  }
  const f=(raw,unit='w',locale='.')=>({raw,unit,locale});
  const src={id:'synthetic-fixture',revision:'r1',citation:'Synthetic metadata; no material claim'};
  const p=(si,ref)=>({si,stateId:'state-A',source:clone(src),...(ref?{referenceId:ref}:{})});
  const component=(id,fraction)=>({id,fraction,phase:'gas',stateId:'state-A',properties:{molarMass:p(0.02),cp:p(1000),h:p(-10000,'ref-A')}});
  const fixture={variant:'ideal-gas',basis:'mass',stateId:'state-A',enthalpyReferenceId:'ref-A',assumptions:{noReaction:true,singlePhase:true,idealMixing:true,compatibleEnthalpyReference:true},components:[component('A',f('0,25','w',',')),component('B',f('75','pctw'))]};
  const cases=[
    ['duplicate identity',x=>{x.components[1].id='A'},'component-identity'],
    ['missing id',x=>{x.components[1].id=''},'component-identity'],
    ['mixed mass/mole',x=>{x.components[1].fraction.unit='pctx'},'fraction-basis'],
    ['wrong phase',x=>{x.components[1].phase='liquid'},'state-phase'],
    ['unmatched state',x=>{x.components[1].stateId='state-B'},'state-phase'],
    ['property state mismatch',x=>{x.components[1].properties.cp.stateId='state-B'},'property-source-state'],
    ['missing property source',x=>{delete x.components[0].properties.h.source},'property-source-state'],
    ['missing source revision',x=>{delete x.components[0].properties.h.source.revision},'property-source-state'],
    ['incompatible enthalpy reference',x=>{x.components[1].properties.h.referenceId='ref-B'},'enthalpy-reference'],
    ['negative cp',x=>{x.components[0].properties.cp.si=-1},'property-value'],
    ['zero molar mass',x=>{x.components[0].properties.molarMass.si=0},'property-value'],
    ['nonfinite h',x=>{x.components[0].properties.h.si=Infinity},'property-value'],
    ['missing ideal assumption',x=>{x.assumptions.idealMixing=false},'assumptions'],
    ['missing reference confirmation',x=>{x.assumptions.compatibleEnthalpyReference=false},'assumptions'],
    ['within correction band',x=>{x.components[1].fraction=f('0.750000000001')},'explicit-correction'],
    ['outside correction band',x=>{x.components[1].fraction=f('0.750000000001000001')},'outside-tolerance'],
    ['lexical difference lost in binary64',x=>{x.components[1].fraction=f('0.750000000000000001')},'explicit-correction'],
    ['negative fraction',x=>{x.components[1].fraction=f('-0.75')},'fraction'],
    ['zero component with missing source',x=>{x.components[0].fraction=f('1');x.components[1].fraction=f('0');delete x.components[1].properties.h.source},'property-source-state'],
    ['invalid locale',x=>{x.components[1].fraction=f('0.75','w',',')},'fraction'],
    ['only one component',x=>{x.components.pop()},'scope']
  ];
  need(classify(fixture)==='structural-preflight-only','base fixture');
  for(const [name,mutate,want] of cases){const x=clone(fixture);mutate(x);need(classify(x)===want,name+' '+classify(x))}
  const liquid=clone(fixture);liquid.variant='additive-liquid-volume';liquid.assumptions.zeroExcessVolume=true;
  liquid.components.forEach(c=>{c.phase='liquid';c.properties={molarMass:c.properties.molarMass,density:p(800)}});
  need(classify(liquid)==='structural-preflight-only','liquid');
  const wrong=clone(liquid);wrong.components[0].properties.cp=p(1000);need(classify(wrong)==='variant-property','liquid cp scope');
  const missing=clone(liquid);missing.assumptions.zeroExcessVolume=false;need(classify(missing)==='assumptions','liquid volume assumption');
  // Explicit editing trial: never rescale, automatically balance, or discard the original.
  function correction(original,edited,userConfirmed){
    const status=classify(original);
    if(status!=='explicit-correction')return {status:'not-eligible'};
    if(userConfirmed!==true)return {status:'confirmation-required'};
    const a=clone(original),b=clone(edited);
    if(a.components.length!==b.components.length)return {status:'context-changed'};
    for(let i=0;i<a.components.length;i++){delete a.components[i].fraction;delete b.components[i].fraction}
    // Probe operates on identical fixture property order, not a general equality contract.
    if(JSON.stringify(a)!==JSON.stringify(b))return {status:'context-changed'};
    if(classify(edited)!=='structural-preflight-only')return {status:'not-closed'};
    return {status:'proposal-only',original:clone(original),edited:clone(edited),confirmation:true};
  }
  const old=clone(fixture);old.components[1].fraction=f('0.750000000001');
  const before=JSON.stringify(old),edited=clone(fixture);
  need(correction(old,edited,false).status==='confirmation-required','confirmation');
  need(correction(old,old,true).status==='not-closed','not closed');
  const change=clone(edited);change.components[0].properties.cp.si=1200;
  need(correction(old,change,true).status==='context-changed','context');
  const record=correction(old,edited,true);
  need(record.status==='proposal-only'&&JSON.stringify(record.original)===before&&JSON.stringify(old)===before,'original immutable');
  need(JSON.stringify(record.edited)===JSON.stringify(edited),'edited immutable copy');
  record.edited.components[0].fraction.raw='0.5';need(edited.components[0].fraction.raw==='0,25','copy isolation');
  // Inventory construction independent of the classifier: integers in millionths.
  let seed=20261209,inventoryChecks=0,permutations=0,correctionChecks=0;
  const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>8)%n};
  for(let j=0;j<500;j++){
    const n=2+rng(9),x=clone(fixture);x.components=[];
    let remaining=1000000;
    for(let i=0;i<n;i++){const v=i===n-1?remaining:rng(remaining+1);remaining-=v;x.components.push(component('C-'+i,f(String(v),'ppmw')))}
    need(classify(x)==='structural-preflight-only','integer inventory');inventoryChecks++;
    const reverse=clone(x);reverse.components.reverse();need(classify(reverse)==='structural-preflight-only','permutation');permutations++;
    // Test an explicit edit for a nonzero component with room for one trillionth.
    const idx=x.components.findIndex(c=>Number(c.fraction.raw)<1000000);
    need(idx>=0,'editable component');
    const original=clone(x),u=BigInt(x.components[idx].fraction.raw)*1000000n+1n;
    original.components[idx].fraction=f('0.'+String(u).padStart(12,'0'));
    need(classify(original)==='explicit-correction','correction boundary');
    need(correction(original,x,true).status==='proposal-only','corrected inventory');correctionChecks++;
  }
  return {metadataNegatives:cases.length+2,baseVariants:2,explicitCorrectionAssertions:6,generatedInventories:inventoryChecks,permutationChecks:permutations,generatedCorrectionChecks:correctionChecks};
}
console.log(JSON.stringify(review(),null,2));
