# PrivacyGuard 🛡️
### Know What Websites Do To Your Data

> Built by a 3rd year engineering student to solve a real problem — most people have no idea what happens to their data when they visit a website.

🌐 **Live Demo:** https://beamish-cat-4a3bbd.netlify.app

---

## The Problem

Every time you visit a website:
- You click "Accept All" on cookies without reading
- 34+ trackers fire instantly in the background
- Your data gets sold to companies you've never heard of
- You never know any of it happened

**90% of people click "Accept All" without reading. 5,000+ data broker companies trade your personal info daily. 73% of cookie banners use dark patterns designed to trick you.**

---

## What PrivacyGuard Does

- 🛡️ **AI Privacy Score** — instant 0–100 trust score for any website
- 🍪 **Dark Pattern Detection** — identifies manipulative cookie consent designs
- 📋 **Plain Language Summary** — explains privacy risks anyone can understand
- 🔍 **Tracker Identification** — shows which companies receive your data
- ⚠️ **Breach History Alerts** — real data from HaveIBeenPwned database
- 🌐 **Data Broker Detection** — identifies who is selling your information

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS, JavaScript |
| AI Analysis | Groq API (Llama 3.3) |
| Breach Data | HaveIBeenPwned API |
| Hosting | Netlify |
| Extension | Chrome Extensions API |

---

## How to Run

1. Clone this repo
2. Open `index.html` with Live Server in VS Code
3. Or just visit the live demo above

---

## Chrome Extension

The `privacyguard-extension` folder contains a Chrome extension that monitors trackers in real time.

**To install:**
1. Open Chrome → `chrome://extensions`
2. Enable Developer Mode
3. Click "Load unpacked" → select the folder

---

## Roadmap

- [x] Website with AI scanner
- [x] Real breach data (HaveIBeenPwned)
- [x] Chrome extension
- [ ] Firefox extension
- [ ] Mobile app
- [ ] Chrome Web Store publishing

---

## Built By

**Pavani** — 3rd year Engineering Student  
Building real things that solve real problems.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-blue)](https://linkedin.com)
[![GitHub](https://img.shields.io/github/stars/thepavani/privacyguard-extension?style=social)](https://github.com/thepavani/privacyguard-extension)
