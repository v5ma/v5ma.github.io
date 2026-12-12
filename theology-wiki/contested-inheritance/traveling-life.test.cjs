'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const page=read('traveling-life.html');

test('Traveling Life is reachable from the front door and the Braided River',()=>{
  const home=read('../index.html');
  assert.ok(home.indexOf('id="traveling-life-entry-title"')>home.indexOf('<!-- theology-truth-statement:end -->'));
  for(const entry of ['index.html','three-timelines.html','../index.html'])
    assert.match(read(entry),/href="[^"]*traveling-life\.html"/);
  assert.match(page,/three-timelines\.html#braided-river/);
});

test('distinct sources and operations remain visible in the context check',()=>{
  for(const id of ['two-braids','the-basket-and-the-ark','contextual-variation','decompression-check','when-the-bearer-claims-the-whole','source-notes'])
    assert.match(page,new RegExp('id="'+id+'"'));
  for(const detail of ['Moses’s mother','your grave and your mother','19.2.16','1999.46','31.72.1','tēbāh','not the itinerary'])
    assert.ok(page.includes(detail),detail);
  assert.equal([...page.matchAll(/<h1[ >]/g)].length,1);
  assert.doesNotMatch(page,/v5ma2026|personal-chat-wiki|chatgpt\.com\/c\//i);
});

test('the Teacher sidebar and John–Jesus–James timeline link back to each other',()=>{
  const teacher='../big-religious-history-20261202/historical-jesus-criticism-and-teacher-hypothesis.html';
  const content=read(teacher);
  assert.ok(content.includes('id="the-teacher-and-the-stories-told-about-him"'));
  assert.ok(content.includes('john-jesus-james-and-the-two-deposits.html#john-jesus-james-start'));
  assert.ok(read('john-jesus-james-and-the-two-deposits.html').includes(teacher+'#the-teacher-and-the-stories-told-about-him'));
});

test('the Workbench and Atlas mount and clear their own source comparison',()=>{
  const mounted=new Map(),listeners=new Map(),scrolls=[];
  const element=tagName=>({tagName,children:[],append(...a){this.children.push(...a);},remove(){mounted.delete(this.id);},setAttribute(){},scrollIntoView(){scrolls.push(this.id);}});
  const place=node=>mounted.set(node.id,node);
  const article={before:place,after:place,querySelectorAll:()=>[]};
  const location=new URL('https://v5ma.github.io/theology-wiki/san-reader.html?page=evidence-workbench#traveling-life-workbench');
  const document={createElement:element,getElementById:()=>article,querySelector:q=>mounted.get(q.slice(1))};
  const window={addEventListener(k,fn){listeners.set(k,fn);}};
  vm.runInNewContext(read('reader-links.js'),{location,document,window,URL,requestAnimationFrame:fn=>fn()});
  const open=slug=>listeners.get('theology:page')({detail:{slug}});
  const flat=(root,tag)=>[...(root.tagName===tag?[root]:[]),...root.children.flatMap(c=>flat(c,tag))];
  open('evidence-workbench');
  const work=mounted.get('traveling-life-workbench');
  assert.equal(flat(work,'dt').length,5);
  assert.ok(flat(work,'a').some(a=>a.href.endsWith('traveling-life.html#decompression-check')));
  assert.deepEqual(scrolls,['traveling-life-workbench']);
  open('source-atlas');
  assert.ok(!mounted.has('traveling-life-workbench'));
  assert.equal(flat(mounted.get('traveling-life-atlas'),'li').length,7);
  listeners.get('theology:loading')();
  assert.equal(mounted.size,0);
});
