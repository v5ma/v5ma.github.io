/* Related studies for the existing Theology reader. No source records are modified. */
(() => {
  'use strict';
  const rows = {
    home: ['index.html','Contested Inheritance','Three historical timelines, the James evidence reader, ancient textual polemics, and Pattern Theology.'],
    'topic-origins': ['cross-cultural-references-and-polemics.html','Cross-cultural references and polemics','Distinguish a traveling name from a borrowed story or a named rebuttal.'],
    'exodus-to-temple-competing-chronologies': ['three-timelines.html#exodus-and-canaan','Three historical timelines: the Exodus comparison','Test the post-Moses entry, Jericho’s different strata, Avaris, and the Judges interval.'],
    'moses-volcano-and-exodus-chronology': ['three-timelines.html#the-comparison-that-could-favor-the-earlier-moses-timeline','Earlier Moses chronologies side by side','An early fit at Jericho cannot date a departure unless Egypt supplies independent evidence.'],
    'flood-inheritance-and-deep-time': ['cross-cultural-references-and-polemics.html#a-plot-that-keeps-its-shape-the-flood-birds','The flood birds across traditions','Compare the sequence in Genesis with the Babylonian tablet.'],
    'earlier-teacher-displaced-biography': ['james-reader.html#timelines','James: two different clocks','Compare the proposed chronology with dates of surviving witnesses.'],
    'jesus-teacher-of-righteousness-hypothesis': ['james-reader.html#teacher','The Teacher before the later biography','Check the claim of identity separately from the circulation of a text.'],
    'james-and-contested-succession': ['james-reader.html#leaf-g-evidence','The James teaching in Egypt','The Oxyrhynchus papyrus gives direct evidence of circulation. Identifying an individual carrier is a different question.'],
    'onias-egypt-and-priestly-continuity': ['onias-to-hermetic-witnesses.html','From Onias to the Hermetic witnesses','Put a documented priestly network beside the further questions about transmission and reuse.'],
    'evidence-workbench': ['james-reader.html#leaf-g-evidence','What the Egyptian Greek leaf actually preserves','Inspect the passage represented by the surviving fragment.'],
    'thomas-sayings-and-transmission': ['james-witnesses-and-carriers.html#a-closer-look-at-leaf-g','Greek and Coptic witnesses to a James teaching','Read the catalog date and what survives in the Greek fragment beside the other witnesses.'],
    'tor-thomas-and-gnostic-transmission': ['three-timelines.html#qumran-and-nag-hammadi','Qumran and Nag Hammadi: the continuity to test','Compare revealed interpretation, competing spiritual powers and the priestly authority to grant release.'],
    'gnosticism-and-temple-trauma': ['james-reader.html#routes-compare','After the Temple: what continued?','Compare preexisting ideas, post-destruction reshaping and cases where similar concerns could arise independently.'],
    'gnostic-canonical-gospels-telling-the-truth': ['jesus-against-the-powers.html','Jesus against the powers','Compare what ancient texts ask their followers to do, and what they say a rite or a death accomplishes.'],
    'christ-as-an-inner-model': ['courtroom-of-the-mind.html','The courtroom of the mind','Compare the accuser, the advocate and the possibility of correcting a verdict.'],
    'cognitive-gnosticism': ['deep-pattern-thinkers.html','Deep-pattern thinkers','Compare shadow, narrative, Voice Dialogue and the holon without treating them as the same explanation.'],
    'antichrist-as-a-pattern-of-conduct': ['archons-and-correctable-authority.html','Archons and correctable authority','A pattern of conduct is not a diagnosis. Ask who can introduce evidence and who can change the outcome.'],
    'ukraine-russia-forecast-record': ['sphere-of-core-alignment.html','The sphere of core alignment','Distinguish evidence of conduct from a metaphor about what coercion leaves outside its map.'],
    'inner-formation-texts-and-material-witnesses': ['from-roles-to-commitments.html','From rehearsed roles to lived commitments','Which practices help a commitment travel to situations where it is costly?'],
    'source-atlas': ['index.html','Contested Inheritance: new routes through the evidence','Follow dated objects, competing readings and separate historical hypotheses.'],
    'book-contents': ['index.html','New reading route: Contested Inheritance','Begin with parallel accounts of Eden or James before following their source trails.'],
    'gmirkin-hellenistic-bible-theory': ['cross-cultural-references-and-polemics.html','Current editorial direction','This older item is retained as an archived discussion. Its dating theory is not used in the current studies.'],
  };
  const passageRows = {
    'james-and-contested-succession': ['Leadership and revelation need not have one holder','james-witnesses-and-carriers.html#who-chose-james-in-each-account','Compare who chose James in each account','Being chosen to lead and receiving a private teaching are separate claims. The sources do not all name the same chooser.'],
    'onias-egypt-and-priestly-continuity': [
      ['Josephus preserves disagreements inside the evidence','onias-to-hermetic-witnesses.html#which-onias-founded-the-temple','Compare the two Onias founder accounts','Read the son of Simon in War beside the younger Onias in Antiquities.'],
      ['After the sanctuary closes','onias-to-hermetic-witnesses.html#when-rome-closed-the-sanctuary','Check when the sanctuary closed','Separate Vespasian’s order and the successive closures from the Trajanic revolt decades later.'],
    ],
    'earlier-teacher-displaced-biography': ['Five dates that must remain distinguishable','onias-to-hermetic-witnesses.html#a-predecessor-a-prototype-or-the-same-person','Compare Onias as predecessor, prototype, or proposed identity','A literary parallel, a conditional chronological calculation and a shared identity require different tests.'],
    'living-jesus-thomas-john-and-synoptics': ['Three questions that should remain distinct','jesus-against-the-powers.html#what-this-adds-to-the-existing-wiki','Apply these distinctions in Jesus Against the Powers','See where readings are compatible, what can be attributed, and what still requires evidence of transmission.'],
    'sacred-inheritance-and-rival-continuations': ['Historical continuity and moral faithfulness are different questions','jesus-against-the-powers.html#conflict-without-two-ultimate-gods','Compare claims about hostile power','A shared account of truth and error can frame a moral comparison without proving the groups shared an institution.'],
    'source-atlas': ['Greek First Apocalypse of James fragments: 2017 report','james-witnesses-and-carriers.html#a-closer-look-at-leaf-g','Compare the Greek leaf with the Coptic witnesses','The 2017 announcement and later Oxford catalogue describe the same object. The leaf comparison marks which details are preserved or restored.'],
    'evidence-workbench': ['A copied James revelation and proposed educational use','james-witnesses-and-carriers.html#a-closer-look-at-leaf-g','Check the specific passage preserved in leaf G','The Greek copy supports Egyptian circulation and preserves only part of the teaching sequence. Syllable divisions do not identify a particular classroom.'],
  };
  function clear() {
    document.querySelector('#contested-inheritance-related')?.remove();
    document.querySelector('#contested-inheritance-passage')?.remove();
    document.querySelector('#contested-inheritance-passage-1')?.remove();
    document.querySelector('#traveling-life-workbench')?.remove();
    document.querySelector('#traveling-life-atlas')?.remove();
  }
  function relatedBox(id, route, label, note) {
    const box=document.createElement('aside');
    box.id=id;
    box.className='research-section';
    box.setAttribute('aria-label','Related Theology Wiki study');
    const title=document.createElement('p'), a=document.createElement('a'), p=document.createElement('p');
    a.href=new URL('./contested-inheritance/'+route,location.href).href;
    a.textContent=label; title.append(a); p.textContent=note; box.append(title,p);
    return box;
  }
  function showTravelingLife(slug, article) {
    const workbench=slug==='evidence-workbench';
    if(!workbench && slug!=='source-atlas') return;
    const section=document.createElement('section');
    section.id=workbench ? 'traveling-life-workbench' : 'traveling-life-atlas';
    section.className='research-section';
    section.setAttribute('aria-label',workbench ? 'Traveling Life worked comparison' : 'Traveling Life source set');
    const add=(tag,value,container=section)=>{
      const node=document.createElement(tag);
      node.textContent=value;
      container.append(node);
      return node;
    };
    const link=(label,href,container=section)=>{
      const a=add('a',label,container);
      a.href=new URL(href,location.href).href;
    };
    add('h2',workbench ? 'Worked comparison: Traveling Life' : 'Traveling Life: objects and passages');
    if(workbench) {
      add('p','First name what is shared. Then put back the place, the person receiving it, and what the practice actually did.');
      const steps=document.createElement('dl');
      const row=(label,value)=>{add('dt',label,steps);add('dd',value,steps);};
      row('Shared relation','A finite vessel or sign mediates life, protection or blessing. Follow the substance, the action, and the relation to its recipient.');
      row('Assyrian bucket and cone','A winged figure performs a gesture toward a stylized tree or king in other reliefs. The gesture is visible; the fluid and its precise use are inferred.');
      row('Egyptian libation dish','An officiant pours through the ankh-spout; the museum reads the liquid as purifying. This is movement during a rite, not evidence of transport after it.');
      row('Palestinian pilgrim flask','A pilgrim receives oil understood as blessing through contact with a relic and can carry it away. This is portable shrine contact, not how the ankh dish worked.');
      row('Check the strength of the link','These three objects offer a functional comparison. Moses’s basket and Noah’s ark share a specific Hebrew word. First Peter explicitly interprets Noah through baptism. These are three different kinds of evidence.');
      section.append(steps);
      link('Read the full comparison and restore the local contexts','./contested-inheritance/traveling-life.html#decompression-check',add('p',''));
      link('Open the source set','./san-reader.html?page=source-atlas#traveling-life-atlas',add('p',''));
    } else {
      const sources=[
        ['Met 31.72.1: bucket and cone on a Nimrud relief','https://www.metmuseum.org/art/collection/search/322593','The object fixes the depicted gesture; the exact liquid remains uncertain.'],
        ['Met 19.2.16: the ankh-spouted libation dish','https://www.metmuseum.org/art/collection/search/543866','A life-sign is part of the physical route for a purifying liquid.'],
        ['Cleveland 1999.46: inscribed pilgrim flask','https://www.clevelandart.org/art/1999.46','A dated object and image of the vessel type, not a documented individual pilgrimage.'],
        ['Piacenza Pilgrim §20: oil and relic contact','https://andrewjacobs.org/translations/piacenzapilgrim.html','An ancient traveler reports the contact practice.'],
        ['Exodus 2:3: Moses in the basket','https://bible.usccb.org/bible/exodus/2','The verse and note align the Hebrew vessel word with Noah’s ark.'],
        ['1 Peter 3:20–21: Noah and baptism','https://bible.usccb.org/bible/1peter/3','Explicit reuse of Noah’s deliverance; no reference to Moses’s basket.'],
        ['Mystagogical Catechesis II.4: grave and mother','https://www.newadvent.org/fathers/310120.htm','The same baptism is read as burial and new birth.'],
      ];
      let list=document.createElement('ul');
      for(const [label,href,note] of sources) {
        const li=add('li','',list);
        link(label,href,li);
        add('span',' — '+note,li);
      }
      section.append(list);
      link('Return to Traveling Life','./contested-inheritance/traveling-life.html#source-notes',add('p',''));
    }
    article.before(section);
    if(location.hash==='#'+section.id) requestAnimationFrame(()=>section.scrollIntoView());
  }
  function show(slug) {
    clear();
    const article=document.getElementById('article-body');
    if(!article) return;
    showTravelingLife(slug,article);
    const row=rows[slug];
    if(row) {
      const box=relatedBox('contested-inheritance-related',...row);
      if(slug==='home' || slug==='gmirkin-hellenistic-bible-theory') article.before(box); else article.after(box);
    }
    const passage=passageRows[slug];
    if(!passage) return;
    const notes=Array.isArray(passage[0]) ? passage : [passage];
    notes.forEach(([headingText,...route],i)=>{
      const heading=Array.from(article.querySelectorAll('h2,h3')).find(h=>h.textContent.trim()===headingText);
      const box=relatedBox('contested-inheritance-passage'+(i ? '-'+i : ''),...route);
      if(heading) {
        const first=heading.nextElementSibling;
        (first?.tagName==='P' ? first : heading).after(box);
      } else {
        article.after(box);
      }
    });
  }
  window.addEventListener('theology:loading',clear);
  window.addEventListener('theology:page',e=>show(e.detail?.slug));
})();
