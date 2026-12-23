'use strict';
// Original edition receipts remain immutable. The bounded, already-published
// additional paragraphs are a separate reading layer, not a changed origin.
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const records=require('./reading-additions-20261223.json').records;
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function uniqueReplace(s,from,to,rel){assert.equal(s.split(from).length,2,'Non-unique edition marker: '+rel);return s.replace(from,to);}
function apply(record,base){
 assert.equal(sha(base),record.beforeSha256,'Historical edition changed: '+record.path);
 let s=base;
 for(const x of record.insertions)s=uniqueReplace(s,x.anchor,x.anchor+x.addition,record.path);
 assert.equal(sha(s),record.afterSha256,'Reading edition changed: '+record.path);
 return s;
}
function strip(record,reading){
 assert.equal(sha(reading),record.afterSha256,'Reading edition changed: '+record.path);
 let s=reading;
 for(const x of [...record.insertions].reverse())s=uniqueReplace(s,x.anchor+x.addition,x.anchor,record.path);
 assert.equal(sha(s),record.beforeSha256,'Historical edition changed: '+record.path);
 assert.equal(apply(record,s),reading);
 return s;
}
function approvedPage(rel,base){
 const record=records.find(r=>r.path===rel&&r.kind==='page');
 return record?apply(record,base):base;
}
function verifySource(rel,bytes){
 const record=records.find(r=>r.path===rel&&r.kind==='source');
 if(record)apply(record,bytes.toString('utf8'));
}
function historicalBytes(rel,s){
 const record=records.find(r=>r.path===rel&&r.kind==='page');
 if(record)return strip(record,s);
 if(rel==='build.cjs'){
  s=uniqueReplace(s,"for(const [p,s]of Object.entries(out)){const f=path.join(root,p),reading=require('./reading-additions.cjs').approvedPage(p,s);if(check){if(fs.readFileSync(f,'utf8')!==reading)throw Error('Stale '+p);}else fs.writeFileSync(f,reading);}","for(const [p,s]of Object.entries(out)){const f=path.join(root,p);if(check){if(fs.readFileSync(f,'utf8')!==s)throw Error('Stale '+p);}else fs.writeFileSync(f,s);}",rel);
  return uniqueReplace(s,"require('./reading-additions.cjs').verifySource(cfg.source,Buffer.from(source));",'',rel);
 }
 return s;
}
module.exports={approvedPage,verifySource,historicalBytes,apply,strip,records};
