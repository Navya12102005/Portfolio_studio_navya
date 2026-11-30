# Aawaaz Health — voice-first companion for ASHA workers

An ASHA taps one button and describes a home visit in Hindi or Hinglish. The app turns the speech into a structured record, reads it back for confirmation, asks for BP if it is missing, and returns a green, amber or red danger-sign flag. The flag comes from fixed rules in code, never from an AI model. For red flags there are one-tap buttons to call 108 or the ANM, send a WhatsApp summary, and find the nearest suitable facility.

> Prototype. Decision support only, not a diagnosis. Facility data and patients are sample data. Rules are pending clinician validation.

## Run it (no keys, no install)
Open `index.html` in **Chrome** (Android or desktop) and allow the microphone. Or serve the folder:
```bash
npx serve .
```
If the mic is unavailable, use the demo phrases or the text box.

## Core flow
1. Speak: browser Web Speech API (`hi-IN` / `en-IN`).
2. Extract: `engine.js → extract()` turns the transcript into a record (name, months, BP, Hb, temperature, symptoms, negations, missing fields).
3. Follow-up: if BP is missing, the app asks aloud "Kya BP naapa?" and listens for the reading.
4. Read-back: the record is spoken aloud; the ASHA says "Haan" or "Nahi", or taps a button.
5. Rules: `engine.js → RULES` (R1–R7 red, A1–A6 amber), each with an id, a Hindi and English reason, and an action.
6. Result: a coloured banner, spoken advice, 108/ANM call links, a WhatsApp summary, the nearest facility (haversine distance), and an audit trail.
7. Dashboard: flagged patients for the ANM (10 seeded patients plus live visits, stored on the device).

## Test
```bash
node test.js   # 15 Hindi/Hinglish phrases → expected flag (15/15 on developer-written phrases)
```
Replace these with real recorded ASHA phrases before quoting accuracy.

## Swap in an LLM later
`extract()` is a deterministic placeholder that keeps the prototype key-free. It can be replaced with an LLM (Sarvam, Gemini and similar) that returns the same JSON. `evaluate()` must stay rule-based.
