# The Real Relics

*A retro claw machine game*

Yolanda’s lemon. Kim’s returned bunny. One very temperamental claw. Step into the lounge and see how many relics from *The Real Housewives* you can bring home.

## How to play

Line up the claw with a capsule in one of three rows — front, middle or back. The claw drops straight down, so check your depth before you commit. Even a perfect catch can slip away.

| Action | Mouse or touch | Keyboard |
| --- | --- | --- |
| Aim left or right | Drag the joystick sideways | ← / → |
| Move toward the back or front | Drag the joystick up or down | ↑ / ↓ |
| Lower the claw | Press **DROP** | Space |

When a capsule lands in the prize chute, click or tap it to reveal your relic.

## The collection

Discover **54 collectibles**, each with its own image, franchise, rarity and description. Open **My collection** to browse the album, filter by rarity or show only discovered cards. Select a card for the full story.

Duplicates add to your copy count. Only unique finds count toward 54. Progress and sound preferences are saved in the current browser using `localStorage`.

### Rarity odds

Each opened capsule rolls for rarity first, then picks a relic uniformly at random within that rarity.

| Rarity | Chance per capsule |
| --- | ---: |
| Common | 50% |
| Rare | 30% |
| Epic | 15% |
| Legendary | 5% |

## Tech stack

- **React and TypeScript** for the interface and game logic
- **SCSS (Sass)** and CSS animations for styling, claw movement and simulated depth
- **Web Audio API** for the victory fanfare
- **Vite** for local development and production builds, **ESLint** for linting

## Run locally

With Node.js 24 and npm installed, run these commands from the project root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No backend or account is required.

Use `npm run lint` to check the code, `npm run build` to create a production build and `npm run preview` to serve that build locally.

## AI-assisted development

Amanda Andersson created the concept, led the creative direction, curated the content and made the gameplay decisions. The implementation and visual assets were created using AI tools.

## Disclaimer

*The Real Relics* is an unofficial fan-made game. It is not affiliated with or endorsed by Bravo.
