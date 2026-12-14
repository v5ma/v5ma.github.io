
(()=>{"use strict";
const root=document.getElementById("christology-deck");if(!root)return;
const q=root.querySelector("#verse-query"),group=root.querySelector("#verse-group"),notes=root.querySelector("#verse-notes"),count=root.querySelector("#verse-count"),empty=root.querySelector("#verse-empty"),sections=[...root.querySelectorAll("[data-deck-group]")];
const norm=s=>s.normalize("NFKD").toLowerCase().replace(/\p{M}/gu,"").replace(/[^\p{L}0-9]+/gu," ").trim();
const rows=[...root.querySelectorAll(".verse-card")].map(node=>({node,ref:norm(node.dataset.reference),search:norm(node.textContent),group:node.dataset.group,note:node.querySelector("details")}));
function filters(){
 const phrase=norm(q.value), terms=phrase?phrase.split(" "):[], isRef=phrase!==""&&rows.some(x=>x.ref===phrase);
 let shown=0;const groups=new Set();
 rows.forEach(r=>{const match=(group.value===""||r.group===group.value)&&(isRef?r.ref===phrase:terms.every(w=>r.search.includes(w)));r.node.hidden=!match;if(match){shown++;groups.add(r.group)}});
 sections.forEach(s=>s.hidden=!groups.has(s.dataset.deckGroup));
 count.textContent=shown+" of "+rows.length+" comparisons";empty.hidden=shown!==0;
}
notes.addEventListener("change",()=>rows.forEach(r=>r.note.open=notes.checked));
q.addEventListener("input",filters);group.addEventListener("change",filters);
root.querySelector("#verse-reset").addEventListener("click",()=>{q.value="";group.value="";filters();q.focus()});
root.querySelector("#deck-controls").hidden=false;filters();
})();
