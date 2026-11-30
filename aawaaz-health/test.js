const A = require('./engine.js');
const cases = [
 ['Sunita, aath mahine ki garbhwati hain, do din se sar mein tez dard hai aur pairon mein sujan hai','amber'],
 ['Sunita aath mahine ki garbhwati, BP 150 by 100, sar mein tez dard','red'],
 ['Rekha saat mahine ki pregnant hai, bachcha kam hil raha hai','red'],
 ['Meena chhe mahine, BP 110/70, koi problem nahi','green'],
 ['Pooja paanch mahine ki garbhwati hai, khoon aa raha hai','red'],
 ['Kavita nau mahine, kal raat daura pada','red'],
 ['Anita chaar mahine, BP 120/80, hb 6.5','red'],
 ['Radha saat mahine, BP 145/92','amber'],
 ['Geeta teen mahine ki garbhwati, bukhar 101','amber'],
 ['Seema aath mahine, paani gir raha hai','red'],
 ['Lata chhe mahine, BP 170 by 112','red'],
 ['सुनीता आठ महीने की गर्भवती है, सिर में तेज़ दर्द और पैरों में सूजन','amber'],
 ['Priya saat mahine, BP 118/76, hb 11','green'],
 ['Usha aath mahine, BP 142/94, aankhon ke aage dhundhla dikhta hai','red'],
 ['Nisha paanch mahine, hb 9, BP 110/70','amber'],
];
let ok = 0;
for (const [t, exp] of cases) { const r = A.extract(t), e = A.evaluate(r); const pass = e.level===exp; ok += pass;
  console.log(pass?'PASS':'FAIL', exp.padEnd(5), e.level.padEnd(5), r.name, r.gestation_months, r.bp_systolic&&`${r.bp_systolic}/${r.bp_diastolic}`, r.symptoms.join(','), e.fired.map(f=>f.id).join(','), '|', t); }
console.log(`\n${ok}/${cases.length} phrases flagged correctly`);
