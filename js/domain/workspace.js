// Fase 1: unieke, expliciet lege domeinkluis. Geen migratie van de template-demo.
export const APP_ID = 'chemical-engineering-toolbox';
export const SCHEMA = 1;
const collections = Object.freeze(['projects', 'calculations', 'templates', 'favorites']);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const unsafeKey = key => ['__proto__', 'prototype', 'constructor'].includes(key);
function jsonSafe(value, seen = new Set()) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (!value || typeof value !== 'object' || seen.has(value)) return false;
  seen.add(value);
  let valid;
  if (Array.isArray(value)) {
    valid = Object.keys(value).length === value.length && Array.from(value.keys()).every(i => Object.hasOwn(value,i) && jsonSafe(value[i],seen));
  } else valid = object(value) && Object.keys(value).every(key => !unsafeKey(key) && jsonSafe(value[key],seen));
  seen.delete(value);
  return valid;
}
export function initialData() {
  return { appId: APP_ID, schema: SCHEMA, projects: [], calculations: [], templates: [], favorites: [] };
}
export function validatePayload(data) {
  return object(data) && data.appId === APP_ID && data.schema === SCHEMA &&
    collections.every(key => Object.hasOwn(data,key) && Array.isArray(data[key]) && data[key].length === 0)
    && (!Object.hasOwn(data,'__pwaSync') || object(data.__pwaSync))
    && jsonSafe(data);
}
function requireValid(data) {
  if (!validatePayload(data)) throw new Error('Ongeldige of niet-ondersteunde Toolbox-kluis.');
}
export function migrate(data) {
  requireValid(data);
  return structuredClone(data);
}
function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (object(value)) return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
  return JSON.stringify(value);
}
// Core beheert __pwaSync en de deletion ledger; geen betekenis toekennen aan onbekende velden.
// Ongelijke onbekende velden blokkeren in plaats van data te overschrijven.
export function merge(local, remote) {
  requireValid(local); requireValid(remote);
  const out = {};
  for (const key of [...new Set([...Object.keys(local), ...Object.keys(remote)])].sort()) {
    if (key === '__pwaSync') {
      if (Object.hasOwn(local,key)) out[key] = structuredClone(local[key]);
      else if (Object.hasOwn(remote,key)) out[key] = structuredClone(remote[key]);
      continue;
    }
    const a=Object.hasOwn(local,key), b=Object.hasOwn(remote,key);
    if (a && b && canonical(local[key]) !== canonical(remote[key])) throw new Error('Onopgelost Toolbox-gegevensconflict.');
    out[key] = structuredClone(a ? local[key] : remote[key]);
  }
  requireValid(out);
  return out;
}
export const reconcilePayload = (current,incoming) => merge(current,incoming);
export const getMutationTimestamp = () => null;
