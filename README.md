# Trung Nghia Luu — Portfolio

Personal portfolio of **Trung Nghia Luu**, full-stack developer.

> You see the button. I build the magic behind it.

![Animated preview of the portfolio: the interactive hero, projects, open source, experience, skills and contact sections](assets/preview.gif)

## Highlights

- **Interactive hero.** The avatar's eyes follow the pointer, and pressing it sends a simulated request through the server stack.
- **API security demo.** A browser-only simulation of the checks a request passes before it reaches business logic. It calls no real system.
- **Scroll animations.** Sections reveal themselves as they come into view.
- **Two languages.** English by default, Vietnamese via the language button or `?lang=vi`. The choice is remembered.
- **Accessibility.** Keyboard-operable controls and support for `prefers-reduced-motion`.
- **Responsive.** Layouts for desktop, tablet and mobile.

## Tech stack

Plain HTML, CSS and JavaScript. No framework, no dependencies to install and no build step.

## Getting started

Serve the folder with any static file server, for example:

```bash
python -m http.server 4173
```

Then open <http://localhost:4173>.

Opening `index.html` directly from disk also works, but the eyes and server stack in the hero stay still because the browser blocks loading the SVG that way.

## Project structure

```text
.
├── index.html      # Content in both languages
├── styles.css      # Layout and visual design
├── script.js       # Language switching, API demo, copy email
├── hero.js         # Hero interactions
├── reveal.js       # Scroll animations
└── assets/         # Avatar, icons, share image, logos, preview
```

## Editing content

Element text in `index.html` is English. The Vietnamese version of the same text lives in its `data-vi` attribute (`data-vi-label` for `aria-label`, `data-vi-alt` for `alt`). Update both together.

## Deployment

Upload the whole folder to any static host.

The social preview tags in `index.html` point to `https://nghiaomg.xyz/assets/og.png`. Change that URL if the site is served from another domain.

## Credits

AI tool icons come from [Lobe Icons](https://github.com/lobehub/lobe-icons). Product names and logos belong to their respective owners.

## Contact

- Email: [dev.luutrungnghia@gmail.com](mailto:dev.luutrungnghia@gmail.com)
- GitHub: [@nghiaomg](https://github.com/nghiaomg)
