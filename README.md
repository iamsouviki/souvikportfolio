# Souvik Portfolio — 3D Editorial Developer Portfolio

A cinematic, dark-obsidian personal portfolio built with **React**, **Vite**, **Tailwind CSS**, **Framer Motion**, and **Three.js (`@react-three/fiber`)**, featuring transparent VP9 WebM avatar videos with scroll-triggered replay and a WebGL particle backdrop.

## Live Deployments

- **Firebase Hosting:** https://souvikportfolio.web.app
- **GitHub Pages:** https://iamsouviki.github.io/souvikportfolio/

---

## Features

- **Editorial Dark UI:** High-contrast `#09090d` obsidian canvas, `Syne` display + `Instrument Serif` italic typography, and `#e11d48` crimson accents.
- **Transparent HD Video Avatars:** Alpha-keyed `VP9` WebM videos (`yuva420p`) that replay once when scrolled into view (`IntersectionObserver`), with automatic PNG fallback.
- **3D WebGL Starfield:** Lazy-loaded `@react-three/fiber` particle field so initial paint stays fast on mobile devices.
- **Mobile-Optimized Loading:** Code-split Three.js & animation bundles, viewport-gated media loading, and `desktopOnly` guards so mobile browsers never download hidden desktop assets.
- **Single-Config Content:** All profile copy, skills, projects, experience, education, and credentials live in [`src/config/constants.js`](src/config/constants.js).

---

## Tech Stack

- **Framework:** React 19 + Vite 8
- **Styling:** Tailwind CSS 3
- **3D & Motion:** Three.js, `@react-three/fiber`, Framer Motion
- **Icons:** `react-icons`
- **Hosting:** Firebase Hosting + GitHub Pages

---

## Quick Start

```bash
git clone https://github.com/iamsouviki/souvikportfolio.git
cd souvikportfolio
npm install
npm run dev
```

### Build for Production

```bash
npm run build
npm run preview
```

---

## Customization

1. **Profile & Content:** Edit [`src/config/constants.js`](src/config/constants.js) (`PERSONAL_INFO`, `ABOUT_SECTION`, `SKILL_GROUPS`, `PROJECTS`, `EXPERIENCES`, `EDUCATION`, `CERTIFICATIONS`, `SOCIAL_LINKS`).
2. **Avatar Media:** Replace files in `public/assets/images/`:
   - `souvik-avatar.webm` — Hero & background transparent WebM video
   - `souvik-about.webm` — About section transparent WebM video
   - `souvik-editorial.png` — Static transparent PNG fallback
3. **Favicon & Icons:** Replace `public/favicon.png` and `public/icons/Icon-192.png`.

---

## Deployment

- **GitHub Pages:** Automatically deploys `dist/` on push to `master` via [`.github/workflows/gh-pages.yml`](.github/workflows/gh-pages.yml).
- **Firebase Hosting:** Automatically deploys on push/PR to `master` via [`.github/workflows/firebase-hosting-merge.yml`](.github/workflows/firebase-hosting-merge.yml).

---

## License

MIT — feel free to fork and customize for your own portfolio.
