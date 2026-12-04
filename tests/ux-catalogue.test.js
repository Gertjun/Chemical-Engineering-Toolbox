import test from 'node:test';
import assert from 'node:assert/strict';
import {searchMethods,categories,recentCalculations,favoriteMethods} from '../js/ui/catalogue.js';
import {listAvailableMethods} from '../js/engineering/registry.js';
test('all accepted methods reachable via exact id and category; no duplicates',()=>{
 assert.equal(categories().length,7);assert.equal(searchMethods().length,69);
 for(const m of listAvailableMethods()){assert.ok(searchMethods(m.id).some(r=>r.id===m.id));assert.ok(searchMethods('',m.category).some(r=>r.id===m.id));}
 assert.equal(new Set(categories().flatMap(c=>searchMethods('',c.id).map(m=>m.id))).size,69);
});
test('task, alias, symbol, whitespace and diacritics search; no unknown results',()=>{
 for(const [q,id] of [['drukval','F03'],['pressure drop','F03'],['npsh','F06-tank'],['LMTD','H02-duty'],['tankniveau','E01-horizontal'],['warmte','H01-flat'],['regressie','S02-linear'],['Cp/Cpk','S05'],['B07','B07'],['Antoine','T03'],['gasvolume','gas-volume-conversion'],['  DIÉP  ','']]){
  const rows=searchMethods(q);if(id)assert.ok(rows.some(r=>r.id===id),q);else assert.equal(rows.length,0);
 }
 assert.equal(searchMethods('NPSH','heat').length,0);
});
test('recent entries limit and stable tie, deleted and unknown favorites excluded',()=>{
 const d={calculations:[{id:'b',createdAt:9},{id:'a',createdAt:9},{id:'c',createdAt:8},{id:'d',createdAt:7},{id:'e',createdAt:6},{id:'f',createdAt:5},{id:'gone',createdAt:10,deleted:true}],favorites:[{methodId:'F03'},{methodId:'F03'},{methodId:'unknown'},{methodId:'F01',deleted:true}]};
 assert.deepEqual(recentCalculations(d).map(r=>r.id),['a','b','c','d','e']);assert.deepEqual(favoriteMethods(d).map(m=>m.id),['F03']);
 assert.equal(d.calculations[0].id,'b');
});
