import test from 'node:test';
import assert from 'node:assert/strict';
import {CATEGORIES,METHODS,listAvailableMethods,findAvailableMethod,searchCategories} from '../js/engineering/registry.js';
test('registry has unique categories and only accepted phase-2 and phase-3 methods available',()=>{
  assert.equal(CATEGORIES.length,7);assert.equal(new Set(CATEGORIES.map(c=>c.id)).size,7);
  assert.ok(CATEGORIES.every(Object.isFrozen));assert.equal(CATEGORIES.find(c=>c.id==='units').status,'accepted');assert.equal(CATEGORIES.find(c=>c.id==='balances').status,'accepted');
  assert.equal(METHODS.length,28);assert.equal(new Set(METHODS.map(m=>m.id)).size,28);assert.equal(listAvailableMethods().length,18);assert.equal(findAvailableMethod('unit-conversion').acceptedCommit,'4521f55eabe023c8c089599e9e0bd6c7557cac96');assert.equal(findAvailableMethod('B01').acceptedCommit,'c62049b4fb1bbe2a9c71ab1a8c509b6829b5f3fb');assert.equal(findAvailableMethod('F01'),null);
  assert.equal(findAvailableMethod('units'),null);
});
test('category search handles case, spaces and unknown queries',()=>{
  assert.equal(searchCategories('  DRUK  ').length,2);
  assert.deepEqual(searchCategories('druk temperatuur').map(c=>c.id),['units']);
  assert.equal(searchCategories('not-a-module').length,0);
  assert.equal(searchCategories('').length,7);
});
