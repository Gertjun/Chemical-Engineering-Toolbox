import test from 'node:test';
import assert from 'node:assert/strict';
import {CATEGORIES,METHODS,listAvailableMethods,findAvailableMethod,searchCategories} from '../js/engineering/registry.js';
test('registry has unique planned categories and no released methods',()=>{
  assert.equal(CATEGORIES.length,7);assert.equal(new Set(CATEGORIES.map(c=>c.id)).size,7);
  assert.ok(CATEGORIES.every(c=>c.status==='planned'&&Object.isFrozen(c)));
  assert.equal(METHODS.length,3);assert.ok(METHODS.every(m=>m.status==='implemented'));assert.deepEqual(listAvailableMethods(),[]);
  assert.equal(findAvailableMethod('units'),null);
});
test('category search handles case, spaces and unknown queries',()=>{
  assert.equal(searchCategories('  DRUK  ').length,2);
  assert.deepEqual(searchCategories('druk temperatuur').map(c=>c.id),['units']);
  assert.equal(searchCategories('not-a-module').length,0);
  assert.equal(searchCategories('').length,7);
});
