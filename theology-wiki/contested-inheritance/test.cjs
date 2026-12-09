'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const {integrate,stripIntegration}=require('./entrypoints.cjs');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
test('the reader link addition integrates once and preserves older features',()=>{
 for(const route of ['../index.html','../san-reader.html']){
  const original=read(route);
  assert.equal(integrate(original),original);
  assert.equal(integrate(stripIntegration(original)),original);
  assert.equal(original.split('theology-contested-inheritance-assets').length,2);
  assert.match(original,/theology-purpose-assets/);
 }
});
test('the timeline separates Egyptian circulation, continuity of ideas, and individual itineraries',()=>{
 const page=read('three-timelines.html');
 for(const id of ['exodus-and-canaan','james-and-egypt','qumran-and-nag-hammadi','eden-and-oral-memory']) assert.ok(page.includes('id="'+id+'"'),id);
 assert.match(page,/P\.Oxy\. LXXXVI 5533/);
 assert.match(page,/does not require naming the people/);
 assert.match(page,/1575 BCE/);
 assert.match(page,/Dickin chose about 1535/);
 for(const s of ['1QpHab','Community Rule','11QMelchizedek']) assert.ok(page.includes(s),s);
});
test('the visual and cross-cultural additions have public links, with no private records',()=>{
 assert.match(read('cross-cultural-references-and-polemics.html'),/4Q530/);
 assert.equal((read('sphere-of-core-alignment.html').match(/<img /g)||[]).length,4);
 for(const f of fs.readdirSync(__dirname).filter(f=>f.endsWith('.html'))) assert.doesNotMatch(read(f),/v5ma2026|personal-chat-wiki|Gmirkin|noindex/i,f);
});
