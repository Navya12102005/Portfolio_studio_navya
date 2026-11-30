// Aawaaz Health — extraction (speech -> structured record) + clinical rule engine.
// Extraction is rule-based so the prototype runs with no API keys; swap extract() for an LLM later.
// The FLAG is always decided by RULES below, never by the extractor/LLM.
(function (root) {
  const NUM = {ek:1,do:2,teen:3,char:4,chaar:4,paanch:5,panch:5,chhe:6,chah:6,saat:7,aath:8,nau:9,das:10,
    gyarah:11,barah:12,'एक':1,'दो':2,'तीन':3,'चार':4,'पांच':5,'पाँच':5,'छह':6,'सात':7,'आठ':8,'नौ':9,'दस':10,
    one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
  const DEV = '०१२३४५६७८९';
  const norm = t => (t||'').toLowerCase().replace(/[०-९]/g,d=>DEV.indexOf(d)).replace(/[,.?!।]/g,' ').replace(/\s+/g,' ').trim();
  const numOf = w => /^\d+(\.\d+)?$/.test(w) ? parseFloat(w) : NUM[w];
  const has = (t, arr) => arr.some(k => t.includes(k));

  const SYMPTOMS = {
    severe_headache: ['sar mein tez dard','sar me tez dard','sir mein tez dard','tez sar dard','severe headache','सिर में तेज़ दर्द','सिर में तेज दर्द','sar dard','sir dard','headache','सिरदर्द'],
    swelling: ['sujan','soojan','swelling','सूजन'],
    bleeding: ['khoon','bleeding','blood aa','खून','रक्तस्राव'],
    reduced_fetal_movement: ['bachcha kam hil','bachha kam hil','hilna kam','movement kam','kam hil raha','बच्चा कम हिल','fetal movement','hil nahi raha','हिल नहीं'],
    blurred_vision: ['dhundhla','blurred','धुंधला','aankhon ke aage andhera'],
    fits: ['daura','dauraa','fits','convulsion','दौरा','jhatke'],
    fever: ['bukhar','fever','बुखार'],
    water_leak: ['paani gir','pani gir','water break','पानी गिर'],
    breathless: ['saans phool','saans lene mein','breathless','सांस फूल'],
    abdominal_pain: ['pet mein tez dard','pet me tez dard','abdominal pain','पेट में तेज दर्द','pet dard','पेट दर्द']
  };
  const SYM_LABEL = {severe_headache:'Severe headache',swelling:'Swelling (feet/face)',bleeding:'Bleeding',reduced_fetal_movement:'Reduced fetal movement',
    blurred_vision:'Blurred vision',fits:'Fits / convulsions',fever:'Fever',water_leak:'Water leaking',breathless:'Breathlessness',abdominal_pain:'Abdominal pain'};

  function extract(raw) {
    const t = norm(raw), w = t.split(' ');
    const rec = { name:null, pregnant:null, gestation_months:null, bp_systolic:null, bp_diastolic:null, hb:null, temperature_f:null,
                  symptoms:[], negated:[], transcript: raw, missing:[] };
    // name: first word (common pattern "Sunita, aath mahine ki...") unless it's a filler
    const skip = new Set(['patient','naam','name','mahila','meri','मरीज','नाम','aaj','visit']);
    const nm = w.find(x => !skip.has(x) && !numOf(x) && x.length > 1);
    if (nm) rec.name = nm.charAt(0).toUpperCase() + nm.slice(1);
    rec.pregnant = has(t,['garbh','pregnant','गर्भ','pet se','mahine ki','month']) ? true : null;
    // gestation: "<n> mahine" / "<n> month"
    for (let i=0;i<w.length-1;i++) if (numOf(w[i]) && /^(mahine|mahina|month|months|महीने|महीना|maheene)/.test(w[i+1])) rec.gestation_months = numOf(w[i]);
    // BP: "bp 150 by 100" / "150/100" / "150 upar 100"
    let m = t.match(/(\d{2,3})\s*(?:\/|by|bata|batta|upar|over|पर|बटा)\s*(\d{2,3})/);
    if (m) { rec.bp_systolic=+m[1]; rec.bp_diastolic=+m[2]; }
    m = t.match(/(?:hb|hemoglobin|haemoglobin|हीमोग्लोबिन|khoon ki matra)\D{0,12}(\d{1,2}(?:\.\d)?)/); if (m) rec.hb = +m[1];
    m = t.match(/(?:bukhar|fever|temperature|tapman|बुखार)\D{0,10}(\d{2,3}(?:\.\d)?)/); if (m && +m[1] > 90) rec.temperature_f = +m[1];
    for (const [k, keys] of Object.entries(SYMPTOMS)) {
      const hit = keys.find(kk => t.includes(kk));
      if (!hit) continue;
      const after = t.slice(t.indexOf(hit) + hit.length, t.indexOf(hit) + hit.length + 14);
      if (/^\s*(nahi|nahin|nahīn|नहीं|no)\b/.test(after) || /(koi|no)\s*$/.test(t.slice(Math.max(0,t.indexOf(hit)-6), t.indexOf(hit)))) rec.negated.push(k);
      else rec.symptoms.push(k);
    }
    if (rec.symptoms.includes('severe_headache') && !has(t,['tez','severe','तेज़','तेज'])) { /* mild headache still kept, rule needs tez */ rec.symptoms = rec.symptoms.filter(s=>s!=='severe_headache'); rec.symptoms.push('headache'); }
    if (rec.temperature_f && !rec.symptoms.includes('fever')) rec.symptoms.push('fever');
    if (!rec.name) rec.missing.push('name');
    if (rec.pregnant && !rec.gestation_months) rec.missing.push('gestation_months');
    if (rec.bp_systolic == null) rec.missing.push('bp');
    return rec;
  }

  // Clinician-review-pending antenatal danger-sign rules (based on MoHFW/NHM ANC danger signs). Decision support only.
  const RULES = [
    { id:'R1', level:'red',   test:r=>r.symptoms.includes('fits'), en:'Fits in pregnancy — possible eclampsia.', hi:'गर्भावस्था में दौरा — एक्लेम्पसिया हो सकता है।', act:'Call ambulance (108) now, refer to FRU.' },
    { id:'R2', level:'red',   test:r=>r.symptoms.includes('bleeding') && r.pregnant!==false, en:'Bleeding in pregnancy.', hi:'गर्भावस्था में खून आना।', act:'Refer immediately to FRU / CHC. Call 108.' },
    { id:'R3', level:'red',   test:r=>r.bp_systolic>=160 || r.bp_diastolic>=110, en:'Severe high blood pressure.', hi:'बहुत ज़्यादा बीपी।', act:'Refer same day to PHC/FRU. Inform ANM.' },
    { id:'R4', level:'red',   test:r=>(r.bp_systolic>=140||r.bp_diastolic>=90) && (r.symptoms.includes('severe_headache')||r.symptoms.includes('blurred_vision')), en:'High BP with headache or blurred vision — possible pre-eclampsia.', hi:'बीपी ज़्यादा और सिरदर्द/धुंधला दिखना — प्री-एक्लेम्पसिया का खतरा।', act:'Refer same day. Call ANM.' },
    { id:'R5', level:'red',   test:r=>r.symptoms.includes('reduced_fetal_movement') && (r.gestation_months||0)>=5, en:'Reduced fetal movement.', hi:'बच्चे का हिलना कम।', act:'Refer today to PHC for fetal check.' },
    { id:'R6', level:'red',   test:r=>r.symptoms.includes('water_leak'), en:'Water leaking before labour.', hi:'पानी गिरना।', act:'Refer to facility now.' },
    { id:'R7', level:'red',   test:r=>r.hb!=null && r.hb<7, en:'Severe anaemia (Hb below 7).', hi:'गंभीर खून की कमी (Hb 7 से कम)।', act:'Refer to PHC/FRU this week.' },
    { id:'A1', level:'amber', test:r=>r.bp_systolic>=140 || r.bp_diastolic>=90, en:'High blood pressure.', hi:'बीपी ज़्यादा है।', act:'Recheck BP in 4 hours, inform ANM.' },
    { id:'A2', level:'amber', test:r=>r.symptoms.includes('severe_headache') && r.bp_systolic==null, en:'Severe headache, BP not measured.', hi:'तेज़ सिरदर्द, बीपी नहीं नापा।', act:'Measure BP now.' },
    { id:'A3', level:'amber', test:r=>r.symptoms.includes('swelling') && (r.symptoms.includes('severe_headache')||r.symptoms.includes('headache')), en:'Swelling with headache — watch for pre-eclampsia.', hi:'सूजन और सिरदर्द — प्री-एक्लेम्पसिया पर नज़र रखें।', act:'Measure BP, inform ANM.' },
    { id:'A4', level:'amber', test:r=>r.symptoms.includes('fever'), en:'Fever in pregnancy.', hi:'गर्भावस्था में बुखार।', act:'Visit PHC within 24 hours.' },
    { id:'A5', level:'amber', test:r=>r.hb!=null && r.hb<10, en:'Anaemia (Hb below 10).', hi:'खून की कमी।', act:'IFA tablets, PHC check.' },
    { id:'A6', level:'amber', test:r=>r.symptoms.includes('breathless')||r.symptoms.includes('abdominal_pain')||r.symptoms.includes('blurred_vision'), en:'Concerning symptom reported.', hi:'चिंताजनक लक्षण।', act:'Inform ANM, visit PHC.' }
  ];
  function evaluate(rec) {
    const fired = RULES.filter(r => { try { return r.test(rec); } catch { return false; } });
    const level = fired.some(f=>f.level==='red') ? 'red' : fired.length ? 'amber' : 'green';
    return { level, fired: fired.map(({id,level,en,hi,act})=>({id,level,en,hi,act})), rules_version:'anc-0.1-unvalidated' };
  }
  root.Aawaaz = { extract, evaluate, RULES, SYM_LABEL };
  if (typeof module !== 'undefined') module.exports = root.Aawaaz;
})(typeof window !== 'undefined' ? window : globalThis);
