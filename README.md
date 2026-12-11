# Let’s Corp homepage

The homepage opens with the scroll-driven Assembly and resolves into the eight-platform ecosystem. Each of the eight modules has one card with an interactive example. The cards overlap and tilt into view along one continuous track. Desktop vertical scroll advances the story, and touch visitors can swipe across the same sequence. Inquiry delivery is disabled in the preview.

## Run it locally

Install Node.js 22 or newer with npm and use these commands in the project directory.

```sh
npm ci
npm run dev
```

Open [the development preview](http://localhost:3000/).

## Production preview and deployment

```sh
npm run build
npm start
```

Open [the production preview](http://127.0.0.1:3118/). This command serves the static export on loopback. Set `PORT` to select another port.

The build writes the static website to `out/`. On Vercel, use the Next.js preset and keep the project root at the repository root. Set `NEXT_PUBLIC_SITE_URL` to the approved HTTPS origin when the site is ready for search indexing.

## Verification

```sh
npm run lint
npm run typecheck
npx playwright install chromium
npm test
```

The tests expect the production build to exist. To use an installed Chrome browser, set `PLAYWRIGHT_CHANNEL=chrome`. With the production preview running, `npm run capture` writes screenshots, browser measurements and desktop and mobile recordings to `verification/`. Add `-- --stills` or `-- --record` to capture one set.

- [Design reference](DESIGN.md)
- [Animation specification](ANIMATION_SPEC.md)
- [Asset provenance](ASSETS.md)
