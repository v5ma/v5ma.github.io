'use strict';
// Reconstruct frozen release bytes from exact, bounded, reviewed Git diffs.
// Prior receipt hashes remain independent. Any unrecorded edit fails closed.
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const records=require('./historical-release-chain-20261223.json').records;
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const lines=s=>s.match(/[^\n]*\n|[^\n]+$/g)||[];
function transform(record,step,bytes,reverse){
 assert.equal(sha(bytes),reverse?step.afterSha256:step.beforeSha256,record.path+' at '+step.revision);
 const out=lines(bytes);
 for(const edit of [...step.edits].reverse()){
  const index=reverse?edit.afterIndex:edit.beforeIndex;
  const before=lines(reverse?edit.added:edit.removed),after=lines(reverse?edit.removed:edit.added);
  assert.deepEqual(out.slice(index,index+before.length),before,record.path+' edit '+index);
  out.splice(index,before.length,...after);
 }
 const result=out.join('');
 assert.equal(sha(result),reverse?step.beforeSha256:step.afterSha256,record.path+' result '+step.revision);
 return result;
}
function historicalRelease(path,current){
 const matches=records.filter(r=>r.path===path);assert.equal(matches.length,1,'Unregistered release path '+path);
 const r=matches[0];assert.equal(sha(current),r.currentSha256,'Unrecorded release edit '+path);
 let historical=current;
 for(const step of [...r.steps].reverse())historical=transform(r,step,historical,true);
 assert.equal(sha(historical),r.baseSha256,'Historical release '+path);
 let replay=historical;
 for(const step of r.steps)replay=transform(r,step,replay,false);
 assert.equal(replay,current,'Release replay '+path);
 return historical;
}
module.exports={historicalRelease,records,transform};
