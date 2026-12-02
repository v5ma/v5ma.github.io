'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');const {normalize,prepare,search}=require('./search.js');const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'data.js'),'utf8'),ctx);const data=JSON.parse(JSON.stringify(ctx.window.THEOLOGY_DISCOVERY)),pages=prepare(data.pages),html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const root=process.env.WIKI_ROOT||path.dirname(__dirname);
test('all registered canonical pages; no self indexing or duplicate aliases',()=>{const load=p=>JSON.parse(fs.readFileSync(path.join(root,p)));const aliases=load('connections/canonical-aliases.json');assert.equal(pages.length,load('data/page-index.json').length+load('connections/static-paths.json').filter(p=>!aliases['static:'+p]&&p!=='discover/index.html').length);assert.equal(new Set(pages.map(x=>x.page.url)).size,pages.length);assert(!pages.some(x=>x.page.url==='discover/index.html'));});
test('new Pilate and DSS studies indexed',()=>{for(const slug of ['pilate-from-roman-prefect-to-christian-memory','dead-sea-scrolls-and-eusebian-canon'])assert(data.pages.some(p=>p.url.endsWith(slug+'.html')));});
test('discussion metadata contains no excerpts and preserves every archived conversation',()=>{
  for(const p of data.pages){
    assert.deepEqual(Object.keys(p).sort(),['headings','id','terms','title','topic','type','url']);
    if(p.type==='discussion'){
      assert.deepEqual(p.headings,[]);
      if(p.id.startsWith('static:'))assert.match(fs.readFileSync(path.join(root,p.url),'utf8'),/<meta name="theology-page-kind" content="source">/);
    }
  }
  const archives=JSON.parse(fs.readFileSync(path.join(root,'data/page-index.json'))).filter(p=>p.sourceFile);
  assert.deepEqual(data.pages.filter(p=>p.type==='discussion'&&!p.id.startsWith('static:')).map(p=>p.id).sort(),archives.map(p=>p.slug).sort());
});
test('accent insensitive AND queries',()=>{assert.equal(normalize('Énoch Héresy'),'enoch heresy');assert(search(pages,'Dead Sea Scrolls').some(p=>p.page.url.includes('eusebian-canon')));});
test('zero results supported',()=>{assert.equal(search(pages,'Pilate zzqqqqqq').length,0);});
test('kind filters work',()=>{assert(search(pages,'','discussion').every(x=>x.page.type==='discussion'));});
test('title relevance wins',()=>{const p=prepare([{title:'Pilate',url:'a',terms:[],headings:[]},{title:'Other',url:'b',terms:[],headings:['Pilate']}]);assert.equal(search(p,'Pilate')[0].page.url,'a');});
test('static catalogue includes every page',()=>{for(const p of data.pages)assert(html.includes('href="../'+p.url.replaceAll('&','&amp;')+'"'));assert(html.includes('<details id="catalog" open>'));});
test('search and review scope stated',()=>{assert(html.includes('not by their full text'));assert(html.includes('have not all received the same editorial review'));});
test('form accessible and no-JS fallback present',()=>{for(const s of ['for="query"','for="type"','aria-live="polite"','href="#main"','<noscript>'])assert(html.includes(s));});
test('destinations local',()=>{for(const p of data.pages){assert(!p.url.startsWith('/'));assert(!p.url.split('/').includes('..'));assert(!/^[a-z]+:/i.test(p.url));}});
test('safe rendering and browser state handler',()=>{const js=fs.readFileSync(path.join(__dirname,'search.js'),'utf8');assert(!js.includes('innerHTML'));assert(js.includes('textContent=page.title'));assert(js.includes("addEventListener('popstate'"));});
