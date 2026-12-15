# kalehh — Michael Pratama Nasution

[Visit the portfolio](https://michaelnasution.github.io/kaleh-web-portofolio/) · [Developer guide (Bahasa Indonesia)](app/README.md) · [Content checklist](TODO_CONTENT.md)

I'm Michael, an Information Systems student at Del Institute of Technology. I'm based in Medan, Indonesia. This is my personal site for sharing my work and writing about AI engineering, software architecture, and security.

[![Portfolio homepage with an interactive ID card over a filmstrip of AI illustrations](docs/home.png)](https://michaelnasution.github.io/kaleh-web-portofolio/)

## Exploring the site

The design borrows from printed ID cards, contact sheets, and ink on cream paper. Scroll from Home to the introduction to see the same card lift off the filmstrip and land beside my bio. Click the card or press **Enter** or **Space** to switch the photo between monochrome and color.

- The scroll ruler tracks your position. The About section walks through experience, education, tools, certificates, and connections.
- The Projects section currently has ten filterable placeholder entries. The two featured entries have space for AI case studies. The CV download and article list are pending content.
- In Contact, scrolling reveals a halftone portrait in spreading patches of ink. An animated wordmark closes the page. Copy the email address or use the form to open a draft in your email app.

The site opens in Indonesian and includes an English language switch. With reduced motion enabled, the card changes position without flying and the portrait appears without the reveal animation.

## Built with

| Area | Implementation |
| --- | --- |
| Application | React 18, TypeScript, Vite 6 |
| Motion | Lenis, Anime.js 5, and a custom spring for the ID card |
| Rendering | WebGL with Canvas 2D fallbacks for the portrait and scroll ruler |
| Visual design | Custom CSS, cream paper (`#FDF0D5`), navy ink (`#003049`), blue accents (`#669BBC`) |
| Type and icons | Inter Tight, Plus Jakarta Sans, JetBrains Mono, Caveat, Lucide React |

## Run locally

With Node.js and npm installed, run these commands from the repository root.

```sh
cd app
npm ci
npm run dev
```

The [application guide](app/README.md) covers the source layout, content updates, and production builds. Pushes to `main` trigger the [GitHub Pages workflow](.github/workflows/deploy-pages.yml).

© 2026 Michael Pratama Nasution (kalehh). This repository contains my personal portfolio and assets. It is not a general-purpose template.
