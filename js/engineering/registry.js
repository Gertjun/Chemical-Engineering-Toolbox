import {UNIT_METHODS} from './units/methods.js';
import {BALANCE_METHODS} from './modules/balances/methods.js';
import {F08_METHOD} from './modules/flow/f08-method.js';
import {FLOW_METHODS} from './modules/flow/methods.js';
import {HEAT_METHODS} from './modules/heat/methods.js';
import {THERMO_METHODS} from './modules/thermo/methods.js';
import {EQUIPMENT_METHODS} from './modules/equipment/methods.js';
import {STATISTICS_METHODS} from './modules/statistics/methods.js';
export const CATEGORIES = Object.freeze([
  ['units','Eenheden en conversies','Massa, druk, temperatuur en contextuele conversies'],
  ['balances','Massa- en energiebalansen','Componenten, mengen, reacties en warmte'],
  ['flow','Stromingsleer en leidingwerk','Stroming, drukverlies en pompen'],
  ['heat','Warmteoverdracht','Warmtewisselaars, isolatie en opwarmtijd'],
  ['thermo','Thermodynamica en stofeigenschappen','Gassen, fasegedrag en eigenschappen'],
  ['equipment','Procesapparatuur','Tanks, capaciteit, mengen en scheiden'],
  ['statistics','Procesdata en statistiek','Regressie, meetonzekerheid en SPC'],
].map(([id,title,description]) => Object.freeze({id,title,description,status:'accepted'})));
export const METHODS = Object.freeze([...UNIT_METHODS,...BALANCE_METHODS,...FLOW_METHODS,...HEAT_METHODS,...THERMO_METHODS,...EQUIPMENT_METHODS,...STATISTICS_METHODS]);
export const CANDIDATE_STATUS_LABEL = 'Ontwikkelkandidaat · onafhankelijke wetenschappelijke beoordeling open';
export function listAvailableMethods() {
  return METHODS.filter(method => method.status === 'accepted' || method === F08_METHOD);
}
export function findAvailableMethod(id) {
  return listAvailableMethods().find(method => method.id === id) ?? null;
}
export function searchCategories(query = '') {
  const tokens = String(query).normalize('NFC').toLocaleLowerCase('nl-NL').trim().split(/\s+/).filter(Boolean);
  return CATEGORIES.filter(category => {
    const haystack = (category.id+' '+category.title+' '+category.description).toLocaleLowerCase('nl-NL');
    return tokens.every(token => haystack.includes(token));
  });
}
