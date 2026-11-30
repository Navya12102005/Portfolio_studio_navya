// Bol Khata — rule-based Hinglish/Hindi intent parser. No network, no keys.
(function (root) {
  const HI_NUM = {
    'ek':1,'do':2,'teen':3,'char':4,'chaar':4,'paanch':5,'panch':5,'chhe':6,'che':6,'saat':7,'aath':8,'nau':9,'das':10,
    'bees':20,'tees':30,'chalis':40,'pachas':50,'pachaas':50,'saath':60,'sattar':70,'assi':80,'nabbe':90,
    'एक':1,'दो':2,'तीन':3,'चार':4,'पांच':5,'पाँच':5,'छह':6,'सात':7,'आठ':8,'नौ':9,'दस':10,'बीस':20,'तीस':30,'चालीस':40,'पचास':50,'साठ':60,'सत्तर':70,'अस्सी':80,'नब्बे':90,
    'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10,'twenty':20,'fifty':50
  };
  const MULT = {'sau':100,'सौ':100,'hundred':100,'hazaar':1000,'hazar':1000,'हज़ार':1000,'हजार':1000,'thousand':1000,'lakh':100000,'लाख':100000};
  const DEV_DIGITS = '०१२३४५६७८९';

  function normalize(t) {
    t = (t || '').toLowerCase().replace(/[०-९]/g, d => DEV_DIGITS.indexOf(d));
    t = t.replace(/₹\s*/g, ' ').replace(/(\d),(\d)/g, '$1$2').replace(/[?.!,]/g, ' ');
    return t.replace(/\s+/g, ' ').trim();
  }

  function parseAmount(t) {
    const words = t.split(' ');
    let total = 0, cur = 0, found = false;
    for (const w of words) {
      if (/^\d+(\.\d+)?$/.test(w)) { cur += parseFloat(w); found = true; }
      else if (HI_NUM[w] != null) { cur += HI_NUM[w]; found = true; }
      else if (MULT[w] != null && found) { cur = (cur || 1) * MULT[w]; if (MULT[w] >= 1000) { total += cur; cur = 0; } }
    }
    total += cur;
    return found ? total : null;
  }

  const STOP = new Set(['ko','ne','se','ka','ki','ke','ji','bhai','rupaye','rupay','rupees','rs','rupee','udhaar','udhar','diya','diye','liya','liye','de','do','mein','me','to','the','gave','credit','paid','jama','wapas','kiya','kitna','baaki','baki','hai','sab','dikhao','batao','ne','को','ने','से','का','की','के','जी','रुपये','रुपए','उधार','दिया','दिए','लिया','जमा','वापस','कितना','बाकी','है','to','received','from','has','of','for','aur','and']);

  function parseName(t) {
    // name = first token(s) before ko/ne/se/ka (or को/ने/से/का)
    const m = t.match(/^(?:[\d\s]*(?:rupaye|rupay|rupees|रुपये|रुपए|rs)?\s*)?([^\d\s]+(?:\s[^\d\s]+)?)\s+(ko|ne|se|ka|ki|को|ने|से|का|की)\b/);
    let cand = m ? m[1] : null;
    if (cand) {
      const parts = cand.split(' ').filter(w => !STOP.has(w) && HI_NUM[w] == null && MULT[w] == null);
      if (parts.length) return cap(parts[parts.length - 1]);
    }
    const toks = t.split(' ').filter(w => !STOP.has(w) && !/^\d/.test(w) && HI_NUM[w] == null && MULT[w] == null);
    return toks.length ? cap(toks[0]) : null;
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function parse(raw) {
    const t = normalize(raw);
    const has = (...k) => k.some(x => t.includes(x));
    if (!t) return { intent: 'unknown' };
    if (has('undo','galat','cancel','hatao','गलत','हटाओ')) return { intent: 'undo' };
    if (has('sab ka','sabka','total','poora hisaab','सबका','सब का','summary','list')) return { intent: 'summary' };
    if (has('kitna','baaki','baki','balance','कितना','बाकी','how much')) return { intent: 'balance', name: parseName(t) };
    const amount = parseAmount(t);
    const name = parseName(t);
    if (has('jama','wapas','lauta','de diye','de gaya','de gayi','paid','received','जमा','वापस','लौटा','चुका','chuka')) return { intent: 'payment', name, amount };
    if (has('udhaar','udhar','credit','उधार','diya','दिया','gave','le gaya','le gayi','liya')) return { intent: 'credit', name, amount };
    return { intent: 'unknown', name, amount };
  }

  root.BolParser = { parse, parseAmount, normalize };
  if (typeof module !== 'undefined') module.exports = root.BolParser;
})(typeof window !== 'undefined' ? window : globalThis);
