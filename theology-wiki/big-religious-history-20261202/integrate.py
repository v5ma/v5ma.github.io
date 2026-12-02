#!/usr/bin/env python3
"""Add this edition to the existing static registry, reading graph and entry points."""
from pathlib import Path
import json
import re
import subprocess

HERE = Path(__file__).resolve().parent
WIKI = HERE.parent
EDITION = HERE.name
DATE = "2026-12-02"

def read_json(path):
    return json.loads(path.read_text())

def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")

cfg = read_json(HERE / "manifest.json")
new_pages = {p["slug"]: p for p in cfg["pages"]}
reader_pages = {p["slug"]: p for p in read_json(WIKI / "data/page-index.json")}
old_static = read_json(WIKI / "connections/static-paths.json")
static_paths = sorted(set(old_static) | {EDITION + "/" + p["output"] for p in cfg["pages"]})

def new(slug):
    return "static:" + EDITION + "/" + new_pages[slug]["output"]

def old(value):
    return "static:" + value if "/" in value else "reader:" + value

relationships = {}

def connect(a, b, why):
    assert a != b
    key = tuple(sorted((a, b)))
    assert key not in relationships, "Duplicate relationship: " + str(key)
    assert 20 < len(why) < 360
    relationships[key] = {"from": a, "to": b, "why": why}

E = new("eden-childhood-and-responsibility")
A = new("gobekli-tepe-and-edens-neolithic-world")
F = new("from-garden-to-field")
I = new("animals-images-and-sacred-education")
M = new("adam-eve-and-mesopotamian-traditions")
O = new("eden-childhood-knowledge-and-original-sin")
B = new("big-religious-history")
P = new("personal-apocalypse-and-spiritual-transformation")
R = new("mesopotamian-religion-and-human-responsibility")
D = new("indus-world-and-its-neighbors")
C = new("collective-moral-compass")
G = new("greater-works-and-moral-fruit")
N = new("canon-conscience-and-revising-christianity")
K = new("kingdom-practice-and-resurrection-belief")
S = new("jesus-scripture-and-coming-son-of-man")
H = new("historical-memory-without-central-archive")
T = new("historical-jesus-criticism-and-teacher-hypothesis")
Q = new("eden-childhood-and-greater-works-source-discussion")

# The original six-page Eden proposal: ten internal and fourteen existing-page pairs.
for target, why in [
    (A, "The childhood interpretation gives the archaeological inquiry its question about provision, learning, and the beginning of responsibility."),
    (F, "The garden-to-field study develops the childhood proposal through the difference between protected participation and full subsistence responsibility."),
    (I, "The proposed use of animal images in teaching explains how an Eden-like story could acquire different meanings across a person's life."),
    (M, "Specific Mesopotamian comparisons place the Eden interpretation beside earlier questions about creation, labor, plants, knowledge, and life."),
    (O, "The childhood reading is developed alongside interpretations of knowledge, moral agency, disobedience, and inherited sin.")
]: connect(E, target, why)
connect(A, F, "Cereal processing and communal activity provide an archaeological setting for investigating provision, labor, and the agricultural transition.")
connect(A, I, "Gobekli Tepe's animal imagery supplies the material case for the proposed investigation of learning through familiar sacred images.")
connect(F, M, "Mesopotamian creation stories explicitly connect human origins to work, giving the garden-to-field comparison a concrete literary counterpart.")
connect(I, O, "Teaching through images and the development of moral discernment are complementary parts of the childhood interpretation.")
connect(M, O, "Comparing earlier origin stories with later interpretations of Eden helps distinguish literary motifs, moral readings, and inherited doctrinal claims.")
for a, target, why in [
    (E,"home","The Eden proposal opens a new route from the wiki's central inquiry into childhood, inherited stories, and responsibility."),
    (E,"topic-origins","The origins collection gains a developmental Eden hypothesis grounded in a specific archaeological and literary investigation."),
    (E,"purpose/index.html","The Eden reading develops the purpose letter's search for an interpretation that changes inherited understanding."),
    (E,"connected-arguments","The childhood proposal connects the wiki's arguments about knowledge, responsibility, sacred inheritance, and repair."),
    (E,"prophecy-patterns-20261105/prophecy-recurring-patterns-and-corrective-word.html","The Eden proposal considers a recurring experience within human lives, providing a developmental comparison for recurring-pattern interpretation."),
    (I,"cognitive-gnosticism","Changing understanding of familiar images connects sacred education with the wiki's account of recognition and cognitive transformation."),
    (I,"religious-development/mythic-literacy-and-political-judgment.html","Both inquiries ask how learning a story can develop into the capacity to interpret symbols and judge authority."),
    (M,"flood-inheritance-and-deep-time","The Mesopotamian Eden comparisons extend the existing inquiry into the preservation and transformation of origin and catastrophe stories."),
    (A,"flood-inheritance-and-deep-time","Both studies distinguish a proposed deep past from the dates of surviving objects, texts, and later interpretations."),
    (M,"sacred-inheritance-and-rival-continuations","The regional comparisons investigate how communities preserve and change inherited sacred material while developing different identities."),
    (O,"religious-development/job-satan-and-moral-agency.html","The Eden reception study connects moral discernment and responsibility with the existing investigation of agency and interpretations of evil."),
    (O,"unsealed/unsealing-the-reader.html","The movement from inherited innocence to changed understanding gives a developmental comparison for the unsealing of the reader."),
    (F,"scripture-power-and-repair","The distribution of labor and provision opens a practical question about authority, obligation, and repair."),
    (E,"research-method","The Eden interpretation is identified as an authorial proposal while the sources and the contributions of AI remain separately inspectable.")
]: connect(a, old(target), why)

# The five previously proposed broader-history and moral-development pages.
for target, why in [
    (old("home"),"Big Religious History provides a continuous route through the wiki's regional studies and arguments about human responsibility."),
    (old("topic-origins"),"The historical guide connects the origins collection to early communal life, regional religious worlds, and the interpretation of inherited stories."),
    (E,"The childhood reading of Eden supplies the opening developmental investigation in Big Religious History."),
    (P,"Personal transformation connects the broad historical narrative to changes within an individual's understanding and conduct."),
    (R,"The Mesopotamian introduction supplies regional and literary context for the larger history's creation, labor, and authority questions."),
    (D,"The Indus study widens the historical route through material evidence, undeciphered inscriptions, and regional contact."),
    (C,"The shared moral-compass proposal develops the contemporary ethical horizon of the historical inquiry."),
    (old("comparative-religion/index.html"),"The existing comparative studies provide developed inquiries into revelation and transformation along the new historical route."),
    (old("comparative-religion/egypt-emanation/index.html"),"The Egyptian collection supplies an established regional branch concerning judgment, transformation, and the ancestry of ideas."),
    (old("religious-development/index.html"),"The religious-development collection connects historical interpretation with agency, responsibility, and the repair of a shared world.")
]: connect(B, target, why)
for target, why in [
    (E,"The two articles compare entry into practical responsibility with a later transformation of how those responsibilities are understood."),
    (O,"The interpretation of knowledge and childhood connects Eden's reception to later experiences of recognition and renewed understanding."),
    (old("unsealed/unsealing-the-reader.html"),"Both studies examine how an inherited world of meaning can be transformed by a change in the reader's recognition."),
    (old("cognitive-gnosticism"),"The personal-apocalypse proposal extends the account of recognition into a life-course comparison with Eden and public responsibility."),
    (old("apocalyptic-repair-theology"),"Personal recognition is connected to conduct, continuing care, and the public work of repair."),
    (C,"The moral-compass proposal asks how individual recognition can be communicated and sustained through shared institutions.")
]: connect(P, target, why)
for target, why in [
    (M,"The regional introduction explains the wider social and literary setting of the specific Adam and Eve comparisons."),
    (old("flood-inheritance-and-deep-time"),"The Mesopotamian regional chapter gives context to the existing close comparison of flood traditions and deep time."),
    (D,"Material exchanges connect the two regional inquiries while their different textual evidence remains explicit."),
    (old("topic-origins"),"Mesopotamian literary contexts extend the origins collection's study of inherited narratives and historical settings.")
]: connect(R, target, why)
connect(D,I,"Animal imagery and unresolved inscriptions offer a comparative case for asking how recognizable images can carry specialized social meanings.")
connect(D,old("comparative-religion/index.html"),"The Indus investigation expands the comparative collection through a regional study beginning with archaeological evidence.")
for target, why in [
    (old("apocalyptic-repair-theology"),"The global moral-compass proposal extends the existing account of repair into cooperation across different religious and philosophical commitments."),
    (old("scripture-power-and-repair"),"Both arguments ask how inherited moral commitments can become standards for evaluating authority and correcting harm."),
    (old("religious-development/mythic-literacy-and-political-judgment.html"),"Education through sacred stories is connected to the capacity to evaluate public authority and sustain responsible leadership."),
    (old("religious-development/index.html"),"The proposal for shared moral work develops the collection's questions about agency, obligation, and repair at a global scale.")
]: connect(C, target, why)

# Six new Christian-origins and ethical-renewal articles.
for target, why in [
    (G,"The greater-works argument supplies historical examples through which the broad history can examine the ethical reception of a teaching."),
    (N,"The canon-and-conscience study develops the historical guide's proposal to evaluate inherited texts and teachings individually."),
    (K,"Kingdom practice connects the broad narrative of responsibility to Gospel passages about action, mercy, and care."),
    (S,"The Son of Man study supplies a focused comparison of scriptural interpretation and the formation of a portrait of Jesus."),
    (H,"The study of distributed memory explains a proposed mechanism through which teaching and biography can develop differently."),
    (T,"The source-criticism study connects the earlier-founder hypothesis to the broad project's investigation of sacred inheritance.")
]: connect(B,target,why)
connect(G,K,"Historical moral practice and close readings of kingdom passages jointly develop the proposal to assess teachings through responsible conduct.")
connect(N,K,"The freedom to evaluate texts individually is applied to the relationship between kingdom practice and resurrection belief.")
connect(G,N,"The greater-works argument gives reasons to value particular teachings while the canon study distinguishes that judgment from blanket textual infallibility.")
for target,why in [
    (C,"Historical acts of care provide cases for the proposal to make moral commitments durable through institutions."),
    (P,"The ethical effects of recognition are examined through documented actions and the proposal that understanding should change conduct."),
    (E,"The childhood-to-responsibility interpretation and the greater-works argument both ask how people become capable of sustaining care for others."),
    (old("apocalyptic-repair-theology"),"The historical case studies make the repair argument concrete through continuing care and moral reform."),
    (old("christ-as-an-inner-model"),"The examples investigate how an internalized account of Jesus can shape practical action and moral judgment.")
]:connect(G,target,why)
for target,why in [
    (C,"Conscience and textual judgment contribute to a shared moral practice that remains open to correction across traditions."),
    (old("research-method"),"The canon inquiry distinguishes authorial judgment, source testimony, historical attribution, and theological commitment."),
    (old("jesus-ethics-20261105/early-resurrection-accounts-and-source-criticism.html"),"The new constructive argument uses the earlier source study's distinctions among early resurrection proclamation and later narrative forms."),
    (old("jesus-ethics-20261105/christianity-after-bodily-resurrection.html"),"The earlier discussion of possible Christian futures is extended through numbered principles for evaluating texts and traditions."),
    (old("jesus-resurrection-empire-20261109/canon-coercion-and-nag-hammadi-survival.html"),"The institutional history of canon boundaries supplies context for present decisions about canonical and noncanonical reading."),
    (old("gnostic-canonical-gospels-telling-the-truth"),"Both studies examine whether canonical membership determines a text's historical or ethical authority.")
]:connect(N,target,why)
for target,why in [
    (P,"The reading of kingdom practice connects personal transformation to concrete conduct and responsibility."),
    (old("apocalyptic-repair-theology"),"The Gospel readings give the repair proposal particular passages concerning mercy, action, and care."),
    (old("jesus-ethics-20261105/christianity-after-bodily-resurrection.html"),"The new close reading develops the earlier proposal for Christian practice amid different understandings of resurrection."),
    (old("jesus-ethics-20261105/would-jesus-oppose-the-resurrection-gospel.html"),"The studies compare the authority of Easter proclamation with Gospel demands concerning conduct and mercy."),
    (old("topic-jesus"),"The Jesus collection gains a focused argument about participation in kingdom practice and differing resurrection commitments.")
]:connect(K,target,why)
for target,why in [
    (T,"Different Son of Man formulations inform the inquiry into how a teacher's later identity and remembered biography were constructed."),
    (C,"The comparison of judgment on authority with responsible conduct opens a route to the collective moral-compass proposal."),
    (old("prophecy-patterns-20261105/prophecy-recurring-patterns-and-corrective-word.html"),"Danielic imagery and Gospel interpretation provide a textual comparison for the existing recurring-pattern prophecy argument."),
    (old("daniel-jubilee-and-the-teachers-time"),"Both studies examine Danielic interpretation while distinguishing scriptural imagery from specific chronological reconstructions."),
    (old("topic-jesus"),"The Jesus collection gains a study of scriptural competence and the debate over the coming Son of Man.")
]:connect(S,target,why)
for target,why in [
    (T,"The proposed mechanics of distributed memory provide a setting for assessing whether a founder's biography could have been chronologically relocated."),
    (old("earlier-teacher-displaced-biography"),"The new memory study develops the existing displaced-biography proposal through concrete ancient accounts of testimony and narrative arrangement."),
    (old("jesus-teacher-of-righteousness-hypothesis"),"The full Teacher identity hypothesis gains a focused examination of its proposed mechanism of historical memory and preservation."),
    (old("manuscripts-movements-and-survival"),"Both studies investigate how communities preserve texts and teachings through disruption and dispersed transmission."),
    (old("tor-thomas-and-gnostic-transmission"),"The account of distributed memory develops the transmission questions connecting the Teacher hypothesis with later interpretive traditions."),
    (old("flood-inheritance-and-deep-time"),"The earlier flood inquiry and the new memory study both distinguish preservation of a story from preservation of its original historical setting.")
]:connect(H,target,why)
for target,why in [
    (old("jesus-teacher-of-righteousness-hypothesis"),"The central same-founder conjecture is extended by a source-by-source assessment of what criticisms could favor it over competing explanations."),
    (old("earlier-teacher-displaced-biography"),"The new assessment clarifies how particular findings about sources could strengthen the proposed relocation of an earlier founder's biography."),
    (old("daniel-jubilee-and-the-teachers-time"),"The criticism study preserves the earlier chronological variants and asks how their textual anchors affect the historical comparison."),
    (old("james-and-contested-succession"),"Paul's references to James and the Lord's brothers connect the identity conjecture to specific questions about kinship, titles, and succession."),
    (N,"The two studies distinguish historical judgments about a founder and sources from ethical judgments about what readers should preserve.")
]:connect(T,target,why)

# The selected source discussion preserves the proposals behind the developed studies.
for target,why in [
    (B,"The attributed source discussion records the proposals that the overview connects across personal development, religious history, and shared moral responsibility."),
    (E,"The source discussion preserves the author's original account of Eden as a transition from protected childhood into practical responsibility."),
    (A,"The source discussion records the regional Gobekli Tepe conjecture, while the developed study examines the archaeological setting and the interpretation separately."),
    (F,"The original garden-to-worker proposal supplies the personal and agricultural comparison developed in the garden-to-field study."),
    (I,"The source discussion preserves the animal-picture analogy and the claim that people might cherish the story because it reflects a transition in their own lives."),
    (M,"The source discussion's proposal for interconnected regional history supplies the question developed through Adam and Eve's Mesopotamian comparisons."),
    (O,"The author's language of innocence, knowledge, and responsibility supplies the developmental question extended into the study of Eden and original sin."),
    (P,"The original proposal explicitly connects a personal Eden transition with a later personal experience of apocalypse and changed understanding."),
    (R,"The source discussion calls for Sumerian, Akkadian, and Babylonian traditions to be considered together within an interconnected religious history."),
    (D,"The proposal to include the Indus world in Big Religious History is preserved in the source discussion and developed through this regional inquiry."),
    (C,"The source discussion records the author's promise of sustaining moral leadership worldwide, which the study develops into an achievable goal of institutional responsibility."),
    (G,"The source discussion preserves the author's affirmative claim that historical Christian care and reform can fulfill Jesus' greater-works promise in an ethical sense."),
    (N,"The original proposal to evaluate canonical and noncanonical texts individually supplies the starting point for the canon-and-conscience argument."),
    (K,"The source discussion records the proposal that kingdom participation can be considered through Jesus' teachings without requiring one literal account of resurrection."),
    (S,"The original proposal about Jesus' scriptural understanding and the coming Son of Man is preserved beside the study's close comparison of the relevant passages."),
    (H,"The source discussion records the proposed effects of conflict and dispersed historical memory, which the developed study examines as a possible transmission mechanism."),
    (T,"The source discussion preserves the author's same-founder Teacher of Righteousness conjecture, while the study develops its historical questions and competing interpretations."),
    (old("research-method"),"The attributed source record makes original user proposals and later editorial development separately inspectable, extending the wiki's research method.")
]:connect(Q,target,why)

known = {"reader:" + slug for slug in reader_pages} | {"static:" + p for p in static_paths}
for pair in relationships.values():
    assert pair["from"] in known, pair["from"]
    assert pair["to"] in known, pair["to"]

register = {"schema": 1, "edition": EDITION, "date": DATE, "relationships": list(relationships.values())}
write_json(HERE / "curated-relationships.json", register)
write_json(WIKI / "connections/static-paths.json", static_paths)
editorial = read_json(WIKI / "connections/editorial-links.json")
editorial["edges"] = [e for e in editorial["edges"] if e.get("edition") != EDITION]
for index, pair in enumerate(register["relationships"]):
    for a,b in [(pair["from"],pair["to"]),(pair["to"],pair["from"])]:
        evidence = [{"path": EDITION + "/curated-relationships.json", "relationshipIndex": index, "endpoint": endpoint} for endpoint in (a,b)]
        editorial["edges"].append({"from": a, "to": b, "type": "Develops the argument", "why": pair["why"], "evidence": evidence, "origin": "Editorial relationship", "edition": EDITION})
write_json(WIKI / "connections/editorial-links.json", editorial)

routes = read_json(WIKI / "discover/routes.json")
route_specs = [
    ("Eden, childhood, and the beginning of responsibility", "Explore the developmental Eden interpretation alongside archaeology, agriculture, sacred education, and Mesopotamian texts.", ["eden-childhood-and-responsibility","gobekli-tepe-and-edens-neolithic-world","from-garden-to-field","animals-images-and-sacred-education","adam-eve-and-mesopotamian-traditions","eden-childhood-knowledge-and-original-sin"]),
    ("Big Religious History and a shared moral world", "Move through interconnected regional inquiries, personal transformation, and the proposal for durable moral leadership.", ["big-religious-history","mesopotamian-religion-and-human-responsibility","indus-world-and-its-neighbors","personal-apocalypse-and-spiritual-transformation","collective-moral-compass"]),
    ("Christianity, conscience, and the earlier-teacher question", "Connect historical moral fruit and textual judgment to kingdom practice, scriptural interpretation, and the Teacher of Righteousness conjecture.", ["greater-works-and-moral-fruit","canon-conscience-and-revising-christianity","kingdom-practice-and-resurrection-belief","jesus-scripture-and-coming-son-of-man","historical-memory-without-central-archive","historical-jesus-criticism-and-teacher-hypothesis"])
]
titles = {title for title,_,_ in route_specs}
routes = [r for r in routes if r["title"] not in titles]
new_routes = [{"title":title,"purpose":purpose,"steps":[[new_pages[s]["title"], EDITION + "/" + new_pages[s]["output"]] for s in slugs]} for title,purpose,slugs in route_specs]
write_json(WIKI / "discover/routes.json", new_routes + routes)

latest = read_json(WIKI / "latest/manifest.json")
hrefs = {"../"+EDITION+"/"+p["output"] for p in cfg["pages"]}
release_pages = sorted(cfg["pages"], key=lambda p: 0 if p.get("kind")=="source" else 1 if p.get("releaseKind")=="Updated" else 2)
latest["entries"] = [{"date":DATE,"kind":p.get("releaseKind","New"),"title":p["title"],"href":"../"+EDITION+"/"+p["output"],"summary":p["summary"],"category":p["group"]} for p in release_pages] + [e for e in latest["entries"] if e["href"] not in hrefs]
write_json(WIKI / "latest/manifest.json", latest)

subprocess.run(["node", str(HERE / "entrypoints.cjs")], check=True)

new_ids = {new(p["slug"]) for p in cfg["pages"]}
existing = sorted({endpoint for pair in register["relationships"] for endpoint in (pair["from"],pair["to"]) if endpoint not in new_ids})
source_records = sum(p.get("kind")=="source" for p in cfg["pages"])
report = {"schema":1,"date":DATE,"newSubstantivePages":len(cfg["pages"])-source_records,"sourceRecords":source_records,"editionPages":len(cfg["pages"]),"followup":{"baseRevision":cfg["followupBaseRevision"],"updatedSubstantivePages":sum(p.get("releaseKind")=="Updated" for p in cfg["pages"]),"newSourceRecords":source_records,"newCuratedReciprocalRelationships":18,"newCuratedDirectionalLinks":36},"existingPagesWithCuratedConnections":len(existing),"curatedReciprocalRelationships":len(relationships),"curatedDirectionalLinks":len(relationships)*2,"existingPages":existing,"readingRoutesAdded":len(new_routes),"sourceArchiveChanges":0}
write_json(HERE/"integration-report.json",report)
print(json.dumps({k:v for k,v in report.items() if k!="existingPages"},indent=2))
