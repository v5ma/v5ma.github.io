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
 for(const f of fs.readdirSync(__dirname).filter(f=>f.endsWith('.html'))) {
  const html=read(f);
  assert.doesNotMatch(html,/v5ma2026|personal-chat-wiki|Gmirkin/i,f);
  if(f==='christology-comparisons.html') {
   assert.match(html,/<meta name="robots" content="noindex,follow">/i);
   assert.match(html,/christology-plain-speak\.html/);
  } else assert.doesNotMatch(html,/noindex/i,f);
 }
});

test('related reader notes follow the intended passages and leave the previous article clean',()=>{
 const vm=require('node:vm');
 const mounted=new Map(), listeners=new Map(), placements=[];
 function place(box, target) {
  mounted.set(box.id,box); placements.push({box,target});
 }
 function elem(tagName) {
  return {tagName,children:[],append(...args){this.children.push(...args);},setAttribute(){},remove(){mounted.delete(this.id);}};
 }
 let headings=[];
 const article={querySelectorAll(){return headings;},after(b){place(b,'after article');},before(b){place(b,'before article');}};
 const ctx={
  document:{querySelector(s){return mounted.get(s.slice(1));},getElementById(id){return id==='article-body'?article:null;},createElement:elem},
  window:{addEventListener(name,fn){listeners.set(name,fn);}},
  location:{href:'https://v5ma.github.io/theology-wiki/san-reader.html?page=home'}, URL,
 };
 vm.runInNewContext(read('reader-links.js'),ctx);
 const cases=[
  ['living-jesus-thomas-john-and-synoptics','Three questions that should remain distinct','three-questions-that-should-remain-distinct','jesus-against-the-powers.html','what-this-adds-to-the-existing-wiki'],
  ['sacred-inheritance-and-rival-continuations','Historical continuity and moral faithfulness are different questions','historical-continuity-and-moral-faithfulness-are-different-questions','jesus-against-the-powers.html','conflict-without-two-ultimate-gods'],
  ['source-atlas','Greek First Apocalypse of James fragments: 2017 report','greek-first-apocalypse-of-james-fragments-2017-report','james-witnesses-and-carriers.html','a-closer-look-at-leaf-g'],
  ['evidence-workbench','A copied James revelation and proposed educational use','a-copied-james-revelation-and-proposed-educational-use','james-witnesses-and-carriers.html','a-closer-look-at-leaf-g'],
 ];
 for(const [slug, title, fragment, target, targetFragment] of cases) {
  assert.match(read('../public-corpus/pages/'+slug+'.md'),new RegExp('^## '+title+'$', 'm'));
  const page=read(target);
  assert.ok(page.includes('id="'+targetFragment+'"'));
  assert.ok(page.includes('san-reader.html?page='+slug+'#'+fragment));
  headings=[{textContent:'Unrelated section',after(){assert.fail('wrong heading');}},
    {textContent:title,nextElementSibling:{tagName:'P',after(b){place(b,'first paragraph');}}}];
  listeners.get('theology:loading')();
  assert.equal(mounted.size,0);
  listeners.get('theology:page')({detail:{slug}});
  const {box,target:placement}=placements.at(-1);
  assert.equal(placement,'first paragraph');
  assert.equal(box.id,'contested-inheritance-passage');
  assert.equal(new URL(box.children[0].children[0].href).pathname,'/theology-wiki/contested-inheritance/'+target);
  assert.equal(new URL(box.children[0].children[0].href).hash,'#'+targetFragment);
  assert.equal(mounted.has('contested-inheritance-related'),['source-atlas','evidence-workbench'].includes(slug));
 }
 const two=[
   ['Josephus preserves disagreements inside the evidence','josephus-preserves-disagreements-inside-the-evidence','which-onias-founded-the-temple'],
   ['After the sanctuary closes','after-the-sanctuary-closes','when-rome-closed-the-sanctuary'],
 ];
 const slug='onias-egypt-and-priestly-continuity', egypt=read('onias-to-hermetic-witnesses.html');
 headings=two.map(([title,back,to])=>{
   assert.ok(read('../public-corpus/pages/'+slug+'.md').includes('## '+title+'\n'));
   assert.ok(egypt.includes('id="'+to+'"'));
   assert.ok(egypt.includes('san-reader.html?page='+slug+'#'+back));
   return {textContent:title,nextElementSibling:{tagName:'P',after(b){place(b,title);}}};
 });
 listeners.get('theology:page')({detail:{slug}});
 for (const [i,[title,,to]] of two.entries()){
   const id='contested-inheritance-passage'+(i?'-'+i:'');
   const box=mounted.get(id);
   assert.ok(box);
   assert.equal(placements.findLast(p=>p.box===box).target,title);
   assert.equal(new URL(box.children[0].children[0].href).hash,'#'+to);
 }
 listeners.get('theology:loading')();
 assert.equal(mounted.size,0);
 headings=[];
 listeners.get('theology:page')({detail:{slug:'source-atlas'}});
 assert.equal(placements.at(-1).target,'after article');
 listeners.get('theology:page')({detail:{slug:'unrelated'}});
 assert.equal(mounted.size,0);
});


test('Onias history separates founder, closure, map and identity with exact return paths',()=>{
 const page=read('onias-to-hermetic-witnesses.html'), timelines=read('three-timelines.html'), james=read('james-witnesses-and-carriers.html');
 for(const id of ['which-onias-founded-the-temple','when-rome-closed-the-sanctuary','how-far-apart-are-the-egyptian-witnesses','a-predecessor-a-prototype-or-the-same-person']) assert.ok(page.includes('id="'+id+'"'),id);
 for(const detail of ['usual working identification is Onias IV','son of Simon','343 years','Trajanic diaspora revolt','474 km, or 295 miles','176 BCE, before a killing around 171 BCE']) assert.ok(page.includes(detail),detail);
 assert.ok(timelines.includes('onias-to-hermetic-witnesses.html#which-onias-founded-the-temple'));
 assert.ok(james.includes('onias-to-hermetic-witnesses.html#how-far-apart-are-the-egyptian-witnesses'));
 assert.ok(page.includes('three-timelines.html#james-and-egypt'));
 assert.ok(page.includes('james-witnesses-and-carriers.html#where-could-the-inheritance-have-traveled'));
 assert.ok(james.includes('id="who-had-proposed-a-similar-chronology"'));
});

test('the Pauline audit covers the seven letters and is linked from its parent studies',()=>{
 const page=read('paul-and-the-missing-emperor.html');
 for(const heading of ['audit-the-seven-letters','which-evidence-favors-which-date','authorship-is-not-the-same-question-as-the-date','what-would-move-the-timeline','galatia-and-the-jerusalem-collection','kittim-a-name-that-changes-referent','marcion-and-the-endings-of-romans','romans-1317-interpolation-or-a-deliberate-turn','thomas-as-a-control-no-pilate-scene-but-caesar-is-there']){
  assert.ok(page.includes('id="'+heading+'"'),heading);
 }
 assert.equal((page.match(/<tbody>[\s\S]*?<\/tbody>/)[0].match(/<tr[\s>]/g)||[]).length,7);
 for(const route of ['index.html','three-timelines.html','onias-to-hermetic-witnesses.html']) assert.match(read(route),/href="paul-and-the-missing-emperor\.html/);
 assert.match(page,/tree\/aaed91e57c8e4a8dc9a2383e129ca5e75fe6393d/);
 assert.match(read('../discover/data.js'),/contested-inheritance\/paul-and-the-missing-emperor\.html/);
});

test('the master Nag Hammadi chronology distinguishes sources and receiving forms',()=>{
 const master=read('nag-hammadi-80-bce-master-chronology.html');
 assert.equal((master.match(/<tbody>[\s\S]*?<\/tbody>/)[0].match(/<tr[\s>]/g)||[]).length,26);
 for(const term of ['id="unified-master-chart"','4Q202','4Q448','P.Oxy. 5533','counterfeit spirit','348 CE','id="the-three-most-informative-next-tests"']) assert.ok(master.includes(term),term);
 for(const route of ['index.html','three-timelines.html']) assert.match(read(route),/nag-hammadi-80-bce-master-chronology\.html#unified-master-chart/);
 assert.match(read('../discover/data.js'),/nag-hammadi-80-bce-master-chronology\.html/);
});

test('attribution and succession checks are individually addressable and connect to the Pauline audit',()=>{
 const james=read('james-witnesses-and-carriers.html'), paul=read('paul-and-the-missing-emperor.html');
 for(const id of ['who-asked-which-question','ibn-ezra-and-spinoza','reimarus-lessing-strauss','baur-and-the-historical-paul','ehrman-and-schweitzer','teicher-eisenman-and-ellegard','appointment-and-succession-source-checks','peter-in-rome-presence-and-office','who-chose-james-in-each-account','linus-anacletus-and-clement','rome-offices-and-local-presbyters']){
  assert.equal(james.split('id="'+id+'"').length,2,id);
 }
 assert.ok(james.includes('href="paul-and-the-missing-emperor.html#audit-the-seven-letters"'));
 assert.ok(paul.includes('href="james-witnesses-and-carriers.html#baur-and-the-historical-paul"'));
 for (const match of [james.match(/<!-- attribution-map-december-10 -->[\s\S]*?<!-- \/attribution-map-december-10 -->/),james.match(/<!-- early-succession-controls-december-10 -->[\s\S]*?<!-- \/early-succession-controls-december-10 -->/)]){
  assert.ok(match);
  assert.doesNotMatch(match[0],/Sentinel_|v5ma2026|chatgpt\.com/);
 }
});

test('the primary John–Jesus–James path leads to all three witnesses and returns',()=>{
 const root=read('index.html'), hub=read('john-jesus-james-and-the-two-deposits.html'), james=read('james-witnesses-and-carriers.html'), three=read('three-timelines.html'), chart=read('nag-hammadi-80-bce-master-chronology.html');
 const h='john-jesus-james-and-the-two-deposits.html#john-jesus-james-start';
 assert.ok(root.includes('href="'+h+'"'));
 for (const anchor of ['john-jesus-james-start','john-the-forerunner','sabbath-pit-rescue']) {
  assert.equal(hub.split('id="'+anchor+'"').length,2,anchor);
 }
 for (const link of ['#john-the-forerunner','#sabbath-pit-rescue','james-witnesses-and-carriers.html#what-james-inherits','../san-reader.html?page=source-atlas','../san-reader.html?page=evidence-workbench','three-timelines.html#braided-river']) {
  assert.ok(hub.includes('href="'+link+'"'),link);
 }
 assert.equal(james.split('id="what-james-inherits"').length,2);
 assert.ok(james.includes('href="'+h+'"'));
 assert.ok(three.includes('href="'+h+'"'));
 assert.ok(three.includes('id="braided-river"'));
 assert.ok(three.includes('href="nag-hammadi-80-bce-master-chronology.html#eugnostos-parrotts-strongest-clue-and-its-limit"'));
 assert.ok(chart.includes('href="'+h+'"'));
 for (const source of ['bible.usccb.org/bible/matthew/11','bible.usccb.org/bible/matthew/12','bible.usccb.org/bible/sirach/48','DamascusDocument.htm']) {
  assert.ok(hub.includes(source),source);
 }
 assert.match(chart,/Primary hypothesis:[\s\S]*?John the Baptist is the forerunner, Jesus is the Teacher of Righteousness/);
 assert.match(chart,/Alternate:[\s\S]*?John is the Teacher/);
 assert.doesNotMatch(chart,/Teacher of Righteousness, John the Baptist, or earlier prototype/);
 for (const [file,anchor] of [['john-jesus-james-and-the-two-deposits','sabbath-pit-rescue'],['james-witnesses-and-carriers','what-james-inherits'],['three-timelines','braided-river']]) {
  assert.ok(read('sources/'+file+'.md').includes('{#'+anchor+'}'),anchor);
 }
});
