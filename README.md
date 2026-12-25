# Souvik Portfolio — Interactive 3D Jelly-Glass Portfolio

An interactive, scroll-driven developer portfolio built with **React 19**, **Vite 8**, **Tailwind CSS 3**, **GSAP**, and a live **WebGL2 (`GLSL3`) SDF Raymarching** 3D jelly mascot in **Three.js**, paired with cross-browser transparent portrait video (`HEVC-alpha` for Safari/iOS, `VP9 WebM` for Chromium/Firefox).

## Live Deployments

- **Firebase Hosting:** https://souvikportfolio.web.app
- **GitHub Pages:** https://iamsouviki.github.io/souvikportfolio/

---

## Screenshots

### Hero & Role Morph (`#be`)
![Hero Section](./docs/screenshots/hero.png)

### Technical Arsenal Carousel (`#skills`)
![Skills Section](./docs/screenshots/skills.png)

### Projects & Multi-Blob Split (`#projects`)
![Projects Section](./docs/screenshots/projects.png)

### Contact & CTA (`#contact`)
![Contact Section](./docs/screenshots/contact.png)

---

## Features

- **Live WebGL2 SDF Raymarching Mascot ([`src/components/3d/JellyCanvas.jsx`](src/components/3d/JellyCanvas.jsx)):**
  - Real-time `smin` metaball blending, blinking eyes, orbiting droplets, organic wobble, and `elastic.out` click-to-squish physics.
  - Morphs across 6 distinct 3D shapes (Mascot, GenAI Core, Backend Stack, Full-Stack Frame, 4-color Split Team, and Question Mark) synced to scroll & role swaps via GSAP.
  - Tuned for **iOS & macOS Safari** with adaptive raymarch steps (`44` mobile / `64` desktop), capped DPR (`1.15` / `1.5`), and `webglcontextlost` recovery.
- **Tinted Gummy-Glass UI ([`src/index.css`](src/index.css), [`src/components/layout/JellyNav.jsx`](src/components/layout/JellyNav.jsx)):**
  - `.jelly-surface`, `.jelly-pill`, `.jelly-dark`, `.jelly-white`, and `.jelly-icon-orb` classes with double-rim specular highlights, `-webkit-backdrop-filter`, and `cubic-bezier(0.34, 1.56, 0.64, 1)` spring squish on hover/tap.
- **7-Section Portfolio Architecture ([`src/pages/Home.jsx`](src/pages/Home.jsx)):**
  - `#be` Hero with Souvik's portrait, CTAs, `Role focus` morph bar, `Hold still` motion toggle, and `Sound on/off` toggle.
  - `#about` Career narrative & 4 clickable metric cards.
  - `#skills` Domain quick-tabs & interactive skill carousel.
  - `#experience` Full career timeline with sticky period markers.
  - `#projects` 3-step interactive jelly split + shipped project cards.
  - `#credentials` Verified Credly certifications, education, & FAQ accordion.
  - `#contact` Masked email copy (`sou****@gmail.com`), dynamic `mailto:` project builder, & social/resume links.
- **Cross-Browser Transparent Portrait ([`src/components/home/EditorialPortrait.jsx`](src/components/home/EditorialPortrait.jsx)):**
  - Automatically serves HEVC with Alpha (`.mov`, `hvc1`) on Apple WebKit (Safari / iOS), VP9 WebM (`.webm`) on Chrome/Firefox/Edge, with `.webp` fallback.
- **Zero-Asset Web Audio Feedback ([`src/utils/sound.js`](src/utils/sound.js)):**
  - Synthesizes soft jelly pop sounds on interactions when `Sound on` is enabled.

---

## Tech Stack

- **Framework:** React 19 + Vite 8
- **Styling:** Tailwind CSS 3 (`Bagel Fat One` display + `Figtree` body fonts)
- **3D & Motion:** Three.js (`ShaderMaterial` `GLSL3`), GSAP
- **Icons:** `react-icons` (`react-icons/fi`, `react-icons/fa`)
- **Hosting:** Firebase Hosting + GitHub Pages

---

## Quick Start

```bash
git clone https://github.com/iamsouviki/souvikportfolio.git
cd souvikportfolio
npm install
npm run dev
```

### Build & Lint

```bash
npm run build
npm run preview
npm run lint
```

---

## Customization

1. **Core Portfolio Data:** Edit [`src/config/constants.js`](src/config/constants.js) (`PERSONAL_INFO`, `ABOUT_SECTION`, `SKILL_GROUPS`, `PROJECTS`, `EXPERIENCES`, `EDUCATION`, `CERTIFICATIONS`, `SOCIAL_LINKS`).
2. **Themes, Role Presets & FAQ:** Edit [`src/config/jellicoData.js`](src/config/jellicoData.js) (`SECTION_THEMES`, `ROLE_PRESETS`, `WHO_ROLES`, `SPLIT_STEPS`, `FAQ_ITEMS`).
3. **Portrait Media:** Replace files in `public/assets/images/`:
   - `souvik-avatar.mov` — Safari / iOS HEVC-alpha video
   - `souvik-avatar.webm` — Chromium / Firefox VP9-alpha video
   - `souvik-editorial.webp` — Static fallback image
4. **Favicon & Icons:** Replace `public/favicon.png` and `public/icons/Icon-192.png`.

---

## Deployment

- **GitHub Pages:** Automatically deploys `dist/` on push to `master` via [`.github/workflows/gh-pages.yml`](.github/workflows/gh-pages.yml).
- **Firebase Hosting:** Automatically deploys on push/PR to `master` via [`.github/workflows/firebase-hosting-merge.yml`](.github/workflows/firebase-hosting-merge.yml).

---

## License

MIT — feel free to fork and customize for your own portfolio.
