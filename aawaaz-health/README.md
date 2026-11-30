# Aawaaz Health: a voice-first companion for ASHA workers

An ASHA taps one button and describes a home visit aloud in Hindi or Hinglish. The app turns the speech into a structured record, reads it back, and asks one follow-up if something is missing. It then checks the visit against fixed danger-sign rules (9 antenatal, 3 newborn) and gives a **red, amber or green** result with a spoken reason. A red flag offers one-tap buttons to call the ANM or 108, send a WhatsApp summary, and see the nearest suitable facility.

**🔗 Live demo:** https://aawaaz-health.vercel.app  
**🎥 Demo video:** _YouTube link: add after upload_  
**📄 Pitch deck:** [submission/Aawaaz_Health_Pitch_Deck.pdf](submission/Aawaaz_Health_Pitch_Deck.pdf)

> Prototype. Decision support only, not a diagnosis. Facilities, patients and rules are sample data and need clinician validation before field use.

## Run it with one command (no keys needed)
```bash
docker compose up --build
```
Open **http://localhost:3000**. Log in as any demo user with OTP **1234**. The ANM number is preset to a sample (`+91 99999 99999`); change it in ⚙ Settings.

Without Docker, open `index.html` in Chrome. Voice input needs Chrome or Edge (Android or desktop) and mic permission. Without a mic, use the text box or the demo phrases.

## What works
- Mock OTP login for 3 roles: ASHA (Radha), ANM (Anita), Doctor (Dr. Rao)
- Hindi speech to text and spoken replies via the browser Web Speech API (free, no key)
- Extraction of name, gestation, BP, symptoms and negations from Hinglish or Devanagari, plus a follow-up question when BP is missing
- Spoken read-back and confirmation
- Rule engine: ANC-01 to ANC-09 and NB-01 to NB-03. The flag is always decided by code, never by an AI model
- Result screen with the reason spoken aloud, ANM and 108 call buttons, a WhatsApp summary, and the nearest facility with directions
- Recent visits saved on the phone, with an online/offline badge and a Hindi/English toggle
- Built-in **Test** screen: 15/15 phrases from the design pack give the expected result
- **Works offline:** installable on Android, opens with no signal after the first visit, and visits are kept on the phone
- **Upcoming visits:** next due visits on the home screen, read aloud with one tap
- **Optional AI understanding:** paste your own Gemini key in ⚙ Settings to extract fields from messy speech (for example "BP ek sau pachaas par sau"). The model only fills fields; the danger flag is always decided by the fixed rules. With no key, or if the AI call fails, the app uses the built-in rule-based extractor and shows "key not set"

## Environment
No `.env` is needed. The optional Gemini key is entered by each user in the app and stored only on their phone; see `.env.example`.

## Files
- `index.html`: the whole app (HTML, CSS, JS, rules)
- `sw.js`, `manifest.webmanifest`, `icon.svg`: offline support and the installable app
- `Dockerfile`, `docker-compose.yml`: nginx serving the app on port 3000
- `submission/`: pitch deck PDF and a demo screen recording
