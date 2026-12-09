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
  function show(slug) {
    clear();
    const article=document.getElementById('article-body');
    if(!article) return;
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
