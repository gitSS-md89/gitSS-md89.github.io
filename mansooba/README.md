# Mansooba

Mansooba is a map-first, voice-first trip planner that learns what you like.  The trip inside is Puri, 12 to 14 December 2026, for a 3 km run at the OMC Puri Coastal Marathon on 13 Dec. Chennai (3 to 4 December) stays as a past trip at `chennai.html`, with its diary untouched.

## Install
Open the site in Chrome on a phone or computer, then press **Install** in the header (or Chrome's menu, then "Install app" / "Add to Home screen"). Open it once with signal; after that it opens with no signal too.

## Version 1.0 (14 Dec): full release

The beta label is gone from the title, header, install name and store text. Same app as beta 10.

## New in beta 10 (7 Dec)
- Rebuilt as model, views and controller (see ARCHITECTURE.md), with tests written first.
- Switching between the map and your progress is handled in one place, so quick taps can't pile up or crash it.
- If one part of the app fails, the rest keeps working, and Settings shows a short problem report you can copy.
- Your saved plan is checked when the app opens; a damaged save falls back to the last good copy.
- A strict security policy: only Mansooba's own code can run on the page.

## New in beta 6 (6 Dec)
- Puri race weekend: three days (Sat 12 to Mon 14 Dec), race morning with the start time to confirm, kit pickup, Jagannath temple and Mahaprasad, Blue Flag Beach, Raghurajpur, Konark and Chandrabhaga, trains home.
- A Puri coast map, Odia phrasebook and driver cards, Puri police and hospital in SOS, race and train answers in Help.
- Trip switcher: Puri is the main page; Chennai opens from "Past trip: Chennai". Each trip keeps its own plan, journal and diary.
- Autos in Puri aren't metered, so fares are rough guides to agree first.

## Earlier (3 Dec)
- The map labels only your previous, current and next stops; the rest are small numbered dots. 📍 shows where you are, live.
- ☰ Day opens a top-to-bottom timeline from the left, with a red Now line, travel between stops and Done / Add memory on the current stop.
- 📷 adds a memory in one tap: photo, video, voice note, ticket or file, link, rating, note. Each lands on that place's diary page. You can also share photos from the gallery straight into the installed app.
- ▶ Replay (in ☰ Day) or ▶ Play my journey (in the diary) plays your trip back on the map: the traveller moves stop to stop and each stop shows its photos, videos, voice notes, rating and notes. Pause, skip, seek, change speed, or tap Details. Works offline.
- Voice: "play my journey", "replay my day", "undo", "add my current location as Friends meet", "skip stop three", "add a filter coffee after lunch", "take a photo for my diary".

## What works where
- Everywhere, offline included: map, stop cards, routes and fares, timeline, edit mode, Help/FAQ with read-aloud, SOS numbers, phrasebook, journal and diary (kept on the device only).
- Needs signal: voice typing in Chrome, Google Maps and photo links.
- Only inside Claude: live translation, reading signs with the camera, and free-form voice changes. Simple voice commands like "skip stop 3" work here too.

## Files
`src/` the app, split into model, views and controller · `trips/` what differs per trip · `tests/` the tests · `build.mjs` makes `dist/` (index.html for Puri, chennai.html, sw.js, manifest, icons) · `legacy/` the beta 9 files and build script.

---
An initiative of Samanvay Bhaarat Parivaar · © 2026 samanvaybhaarat.co
