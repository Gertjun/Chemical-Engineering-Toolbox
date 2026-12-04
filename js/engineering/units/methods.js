import {VERSION} from './quantities.js';
const entry=(id,title,sourceRefs,formula,assumptions)=>Object.freeze({id,version:VERSION,category:'units',title,status:'accepted',acceptedCommit:'4521f55eabe023c8c089599e9e0bd6c7557cac96',sourceRefs:Object.freeze(sourceRefs),formula,assumptions,validationReportId:'phase-2-units'});
export const UNIT_METHODS=Object.freeze([
 entry('unit-conversion','Eenheden omrekenen',['SI','NIST'],'y = (s₁x + b₁ − b₂)/s₂','Zelfde grootheidstype; absolute en relatieve druk alleen met expliciete referentie.'),
 entry('context-conversion','Omrekenen met stofgegevens',['SI','NIST','IUPAC'],'Definitieverhoudingen met ρ, M of molmassaverhouding','Zelfde toestand en samenstelling; invoer van stofgegevens door gebruiker.'),
 entry('gas-volume-conversion','Gasvolumes en gasstromen',['GAS','Z'],'V₂ = V₁ · p₁/p₂ · T₂/T₁ · Z₂/Z₁','Zelfde hoeveelheid of molstroom, samenstelling en vochtbasis; geen faseverandering.')
]);
