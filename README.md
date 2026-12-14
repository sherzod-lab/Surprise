# Amal Surprise 2.0

A warm, animated surprise website for Amal, built with React + Vite.

## Run on Kali Linux
```bash
cd amal-surprise-2
npm install
npm run dev
```
Open the URL shown by Vite, usually `http://localhost:5173`.

## Build
```bash
npm run build
npm run preview
```

## Music
The music is generated in the browser with the Web Audio API, so no MP3 file is required.
The site attempts to start the melody when it opens. Some browsers block autoplay until the visitor interacts with the page; if that happens, tap the music button at the top. The same single calm melody continues across every scene, and the button pauses or resumes it.

## Personalize
Edit `letter` and the `messages` array in `src/App.jsx`.
The copy is written in Algerian Darja; dialect varies by region, so a native speaker can polish it further if needed.


## Update 2.1
- Added a final interactive star-orbit wish experience.
- Kept one calm generated melody throughout the entire experience; it does not change when moving between scenes.
- Added an automatic playback attempt on entry and a pause/resume control. Browser autoplay restrictions may require one tap to start.
- Responsive layout includes mobile and narrow-screen adjustments.
