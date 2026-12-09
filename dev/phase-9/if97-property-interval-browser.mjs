// Development-only IF97 proof in an isolated offline Chromium page.
// No Toolbox runtime, production data, service worker or physical-device claim.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {propertyReview} from './if97-property-interval-review.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);
const source=readFileSync(new URL('./if97-gibbs-reference.py',import.meta.url),'utf8');
const fixtures=JSON.parse(readFileSync(new URL('./fixtures/if97-fixtures.json',import.meta.url),'utf8'));
const expected=propertyReview({source,fixtures});
const browser=await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{channel:'chrome'});
try{
  const context=await browser.newContext({offline:true});
  await context.route('**/*',route=>route.abort());
  const page=await context.newPage();
  const external=[],errors=[];
  page.on('request',req=>external.push(req.url()));
  page.on('pageerror',err=>errors.push(err.message));
  const result=await page.evaluate(propertyReview,{source,fixtures});
  assert.equal(result.roundedCount,174);
  assert.equal(result.negativeCount,18);
  assert.equal(result.uniqueCancellation,40);
  assert.equal(result.densityCount,6);
  assert.equal(result.boundaryCount,102);
  assert.equal(result.inverseCount,256);
  assert.equal(result.qualityCount,12);
  assert.equal(result.qualityInputStatuses.length,36);
  assert.equal(result.qualityRejectedBeforeArithmetic,24);
  assert.equal(result.resourceNegativeCount,4);
  assert.deepEqual(result,expected);
  assert.deepEqual(external,[]);
  assert.deepEqual(errors,[]);
  console.log('Offline Chromium IF97 development probe matches Node:',browser.version(),JSON.stringify({rounded:result.roundedCount,negative:result.negativeCount,unique:result.uniqueCancellation,roundingCells:result.roundingCellTests,logBoundaries:result.logBoundaryTests,density:result.densityCount,boundaries:result.boundaryCount,inverse:result.inverseCount,quality:result.qualityCount,qualityInputStatuses:result.qualityInputStatuses.length,qualityRejectedBeforeArithmetic:result.qualityRejectedBeforeArithmetic,resourceNegative:result.resourceNegativeCount,maxDivisions:result.maxDivisions,largestOperandBits:result.largestOperandBits}));
  await context.close();
}finally{await browser.close();}
